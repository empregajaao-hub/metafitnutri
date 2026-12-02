import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getAuthenticatedUser } from "../_shared/auth.ts";
import { getExpectedAmount } from "../_shared/plans.ts";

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
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const proxypayToken = Deno.env.get("PROXYPAY_API_TOKEN");
    const proxypayPosId = Deno.env.get("PROXYPAY_POS_ID");

    if (!proxypayToken || !proxypayPosId) {
      return jsonResponse({ error: "proxypay_not_configured" }, 500);
    }

    const user = await getAuthenticatedUser(req);
    if (!user) return jsonResponse({ error: "unauthorized" }, 401);

    const { mobile, planId, months } = await req.json();
    const amount = getExpectedAmount(planId, months);
    if (amount === null || typeof mobile !== "string") {
      return jsonResponse({ error: "invalid_mobile_plan_or_months" }, 400);
    }

    const cleanMobile = mobile.replace(/\s+/g, "").replace("+244", "");
    if (!/^9\d{8}$/.test(cleanMobile)) {
      return jsonResponse({ error: "invalid_mobile" }, 400);
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
    const { data: pendingPayment, error: pendingError } = await supabaseAdmin
      .from("Pagamentos")
      .insert({
        user_id: user.id,
        plano: planId,
        Valor: amount,
        estado: "pending",
        "Forma de Pag": "MCX",
        provider: "proxypay",
      })
      .select("id")
      .single();

    if (pendingError || !pendingPayment) {
      console.error("Error creating pending ProxyPay payment:", pendingError);
      return jsonResponse({ error: "payment_initialization_failed" }, 500);
    }

    const response = await fetch("https://api.proxypay.co.ao/opg/v1/transactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${proxypayToken}`,
        "Idempotency-Key": pendingPayment.id,
      },
      body: JSON.stringify({
        type: "payment",
        pos_id: Number(proxypayPosId),
        mobile: cleanMobile,
        amount: amount.toString(),
        callback_url: `${supabaseUrl}/functions/v1/proxypay-webhook`,
        custom_fields: {
          user_id: user.id,
          plan_id: planId,
          months: Number(months),
        },
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error("ProxyPay rejected transaction:", response.status, errorData.slice(0, 500));
      await supabaseAdmin.from("Pagamentos").update({ estado: "rejected" }).eq("id", pendingPayment.id);
      return jsonResponse({ error: "proxypay_request_failed" }, 502);
    }

    const proxypayData = await response.json();
    if (!proxypayData?.id || typeof proxypayData.id !== "string") {
      await supabaseAdmin.from("Pagamentos").update({ estado: "rejected" }).eq("id", pendingPayment.id);
      return jsonResponse({ error: "invalid_proxypay_response" }, 502);
    }

    const { error: linkError } = await supabaseAdmin
      .from("Pagamentos")
      .update({ payment_id: proxypayData.id, provider: "proxypay" })
      .eq("id", pendingPayment.id);

    if (linkError) {
      console.error("Error linking ProxyPay transaction:", linkError);
      return jsonResponse({ error: "payment_link_failed" }, 500);
    }

    return jsonResponse({ id: proxypayData.id });
  } catch (error) {
    console.error("Error in create-proxypay-transaction:", error);
    return jsonResponse({ error: "server_error" }, 500);
  }
});
