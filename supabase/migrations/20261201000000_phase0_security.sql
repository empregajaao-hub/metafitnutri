-- Phase 0 security containment: payments, affiliates, notifications and private meal images.

-- Only the backend/service role may register clicks and generate commissions.
REVOKE EXECUTE ON FUNCTION public.register_affiliate_click(TEXT, TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.register_affiliate_click(TEXT, TEXT, TEXT, TEXT) TO service_role;

REVOKE EXECUTE ON FUNCTION public.generate_commission_for_payment(UUID, TEXT, TEXT, NUMERIC) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.generate_commission_for_payment(UUID, TEXT, TEXT, NUMERIC) TO service_role;

CREATE OR REPLACE FUNCTION public.generate_commission_for_payment(
  _user_id UUID, _payment_id TEXT, _plan TEXT, _amount NUMERIC
) RETURNS UUID
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _ref RECORD; _aff RECORD; _comm_id UUID; _commission NUMERIC;
BEGIN
  -- A commission requires the exact approved payment reported by the provider.
  IF NOT EXISTS (
    SELECT 1 FROM public."Pagamentos"
    WHERE payment_id = _payment_id
      AND user_id = _user_id
      AND estado = 'approved'
      AND "Valor" = _amount
  ) THEN
    RAISE EXCEPTION 'Approved payment not found or amount mismatch';
  END IF;

  SELECT * INTO _ref FROM public.referrals WHERE referred_user_id = _user_id LIMIT 1;
  IF _ref IS NULL THEN RETURN NULL; END IF;
  SELECT * INTO _aff FROM public.affiliates WHERE id = _ref.affiliate_id AND status = 'active';
  IF _aff IS NULL THEN RETURN NULL; END IF;
  IF EXISTS (SELECT 1 FROM public.commissions WHERE payment_id = _payment_id) THEN
    RETURN NULL;
  END IF;

  _commission := ROUND((_amount * _aff.commission_percent / 100)::numeric, 2);
  INSERT INTO public.commissions (affiliate_id, referral_id, payment_id, plan, sale_amount, commission_amount, percent_applied, status, approved_at)
    VALUES (_aff.id, _ref.id, _payment_id, _plan, _amount, _commission, _aff.commission_percent, 'approved', now())
    RETURNING id INTO _comm_id;
  UPDATE public.referrals SET status = 'subscribed', subscribed_at = now() WHERE id = _ref.id;
  UPDATE public.affiliates
    SET total_earned = total_earned + _commission,
        total_conversions = total_conversions + 1
    WHERE id = _aff.id;
  RETURN _comm_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.generate_commission_for_payment(UUID, TEXT, TEXT, NUMERIC) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.generate_commission_for_payment(UUID, TEXT, TEXT, NUMERIC) TO service_role;

-- Signed-up users may attribute only their own referral.
CREATE OR REPLACE FUNCTION public.attribute_referral(_user_id UUID, _code TEXT)
RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _aff_id UUID; _ref_id UUID;
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> _user_id THEN
    RAISE EXCEPTION 'Cannot attribute a referral for another user';
  END IF;

  SELECT id INTO _aff_id FROM public.affiliates WHERE code = _code AND status = 'active';
  IF _aff_id IS NULL THEN RETURN NULL; END IF;
  IF EXISTS (SELECT 1 FROM public.affiliates WHERE id = _aff_id AND user_id = _user_id) THEN
    RETURN NULL;
  END IF;

  INSERT INTO public.referrals (affiliate_id, referred_user_id, status, signed_up_at)
    VALUES (_aff_id, _user_id, 'signed_up', now())
    ON CONFLICT (referred_user_id) DO NOTHING
    RETURNING id INTO _ref_id;
  RETURN _ref_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.attribute_referral(UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.attribute_referral(UUID, TEXT) TO authenticated;

-- Users can append only their own UUID to read_by. All other fields remain unchanged.
CREATE OR REPLACE FUNCTION public.protect_notification_update()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_user = 'service_role' OR public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;

  IF NEW.id IS DISTINCT FROM OLD.id
    OR NEW.title IS DISTINCT FROM OLD.title
    OR NEW.message IS DISTINCT FROM OLD.message
    OR NEW.target_audience IS DISTINCT FROM OLD.target_audience
    OR NEW.sent_by IS DISTINCT FROM OLD.sent_by
    OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Only notification read state can be changed';
  END IF;

  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT array_agg(DISTINCT value) INTO NEW.read_by
  FROM unnest(COALESCE(OLD.read_by, ARRAY[]::UUID[]) || auth.uid()) AS items(value);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_notification_update ON public.notifications;
CREATE TRIGGER protect_notification_update
BEFORE UPDATE ON public.notifications
FOR EACH ROW EXECUTE FUNCTION public.protect_notification_update();

-- Meal images are private. Store the object path and use short-lived signed URLs.
UPDATE storage.buckets SET public = false WHERE id = 'meal-images';
DROP POLICY IF EXISTS "Public can view meal images" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload meal images" ON storage.objects;
DROP POLICY IF EXISTS "Users can view own meal images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own meal images" ON storage.objects;

CREATE POLICY "Users can upload own meal images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'meal-images'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can view own meal images"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'meal-images'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can delete own meal images"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'meal-images'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Atomically approve a verified ProxyPay transaction and activate its subscription.
CREATE OR REPLACE FUNCTION public.activate_proxypay_payment(
  _transaction_id TEXT,
  _months INTEGER
) RETURNS UUID
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _payment RECORD;
BEGIN
  IF _months < 1 OR _months > 12 THEN
    RAISE EXCEPTION 'Invalid subscription duration';
  END IF;

  SELECT * INTO _payment
  FROM public."Pagamentos"
  WHERE provider = 'proxypay' AND payment_id = _transaction_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'ProxyPay payment not found';
  END IF;

  IF _payment.estado = 'approved' THEN
    RETURN _payment.user_id;
  END IF;
  IF _payment.estado <> 'pending' THEN
    RAISE EXCEPTION 'ProxyPay payment is not pending';
  END IF;

  UPDATE public."Pagamentos"
  SET estado = 'approved', updated_at = now()
  WHERE id = _payment.id;

  UPDATE public.user_subscriptions
  SET plan = _payment.plano,
      start_date = now(),
      end_date = now() + make_interval(months => _months),
      is_active = true,
      status = 'active',
      payment_id = _transaction_id,
      updated_at = now()
  WHERE user_id = _payment.user_id;

  IF NOT FOUND THEN
    INSERT INTO public.user_subscriptions (
      user_id, plan, start_date, end_date, is_active, status, payment_id, updated_at
    ) VALUES (
      _payment.user_id, _payment.plano, now(), now() + make_interval(months => _months),
      true, 'active', _transaction_id, now()
    );
  END IF;

  RETURN _payment.user_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.activate_proxypay_payment(TEXT, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.activate_proxypay_payment(TEXT, INTEGER) TO service_role;
