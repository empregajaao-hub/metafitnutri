import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const jsonResponse = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return jsonResponse({ error: "method_not_allowed" }, 405);

  try {
    const proxypayToken = Deno.env.get("PROXYPAY_API_TOKEN");
    if (!proxypayToken) return jsonResponse({ error: "proxypay_not_configured" }, 500);

    const notification = await req.json();
    const transactionId = notification?.id;
    if (typeof transactionId !== "string" || !transactionId) {
      return jsonResponse({ error: "transaction_id_required" }, 400);
    }

    // Never trust the callback payload. Fetch the source of truth from ProxyPay.
    const providerResponse = await fetch(
      `https://api.proxypay.co.ao/opg/v1/transactions/${encodeURIComponent(transactionId)}`,
      { headers: { "Authorization": `Bearer ${proxypayToken}` } },
    );
    if (!providerResponse.ok) {
      console.error("Unable to verify ProxyPay transaction:", providerResponse.status);
      return jsonResponse({ error: "transaction_verification_failed" }, 502);
    }

    const transaction = await providerResponse.json();
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: payment, error: paymentError } = await supabaseAdmin
      .from("Pagamentos")
      .select("id, user_id, plano, Valor, estado")
      .eq("provider", "proxypay")
      .eq("payment_id", transactionId)
      .maybeSingle();

    if (paymentError) throw paymentError;
    if (!payment) return jsonResponse({ error: "payment_not_found" }, 404);
    if (payment.estado === "approved") {
      return jsonResponse({ ok: true, event: "already_processed" });
    }
    if (payment.estado !== "pending") {
      return jsonResponse({ ok: true, ignored: true });
    }

    const customFields = transaction?.custom_fields;
    const months = Number(customFields?.months);
    if (
      customFields?.user_id !== payment.user_id ||
      customFields?.plan_id !== payment.plano ||
      !Number.isInteger(months) || months < 1 || months > 12 ||
      Number(transaction.amount) !== Number(payment.Valor)
    ) {
      console.error("ProxyPay transaction mismatch", { transactionId });
      return jsonResponse({ error: "transaction_mismatch" }, 409);
    }

    if (transaction.status === "completed") {
      const { error } = await supabaseAdmin.rpc("activate_proxypay_payment", {
        _transaction_id: transactionId,
        _months: months,
      });
      if (error) throw error;

      return jsonResponse({ ok: true, event: "approved" });
    }

    if (transaction.status === "expired" || transaction.status === "rejected") {
      const { error } = await supabaseAdmin
        .from("Pagamentos")
        .update({ estado: "rejected", updated_at: new Date().toISOString() })
        .eq("id", payment.id)
        .eq("estado", "pending");
      if (error) throw error;
      return jsonResponse({ ok: true, event: "rejected" });
    }

    return jsonResponse({ ok: true, ignored: true, status: transaction.status });
  } catch (error) {
    console.error("Error processing ProxyPay webhook:", error);
    return jsonResponse({ error: "server_error" }, 500);
  }
});
