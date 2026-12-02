import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { getAuthenticatedUser } from "../_shared/auth.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Simple in-memory rate limiting (per IP, 10 requests per minute)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 60 * 1000; // 1 minute

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);
  
  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_WINDOW_MS });
    return true;
  }
  
  if (record.count >= RATE_LIMIT) {
    return false;
  }
  
  record.count++;
  return true;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return new Response(
        JSON.stringify({ error: "Autenticação obrigatória." }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!checkRateLimit(user.id)) {
      return new Response(
        JSON.stringify({ error: 'Muitas requisições. Por favor, aguarde um momento.' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { messages } = await req.json();
    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 30) {
      return new Response(JSON.stringify({ error: "Mensagens inválidas." }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const validMessages = messages.every((message) =>
      message && (message.role === "user" || message.role === "assistant") &&
      typeof message.content === "string" && message.content.length > 0 && message.content.length <= 4000
    );
    const totalCharacters = messages.reduce((total, message) => total + (message.content?.length || 0), 0);
    if (!validMessages || totalCharacters > 20000) {
      return new Response(JSON.stringify({ error: "Mensagens inválidas ou demasiado longas." }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const safeMessages = messages.map((message) => ({ role: message.role, content: message.content }));

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY não configurada');
    }

    const fullName = String(user.user_metadata?.full_name || "")
      .replace(/[\r\n"\\]/g, " ")
      .slice(0, 80);
    const userFirstName = fullName.split(" ")[0] || null;
    console.log("AI Assistant request from:", user.id);

    const userContext = userFirstName 
      ? `\n\nCONTEXTO DO UTILIZADOR ATUAL:\n- Nome: ${userFirstName}\n- SEMPRE trate o utilizador pelo nome "${userFirstName}" para criar uma experiência personalizada e amigável.`
      : "";

    const systemPrompt = `Você é o Assistente Oficial do aplicativo MetaFit Nutri, pertencente à empresa Repair Lubatec.

ACERCA DA EMPRESA:
- Empresa: Repair Lubatec
- Acionistas: Fausto Raimundo da Silva e Jordão Luis
${userContext}

REGRAS OBRIGATÓRIAS:
- Responde APENAS sobre o MetaFit Nutri e/ou assuntos de saúde, nutrição e treinos.
- Tom: profissional, calmo, claro e amigável (Português de Angola).
- ${userFirstName ? `SEMPRE trate o utilizador pelo nome "${userFirstName}".` : "Se o utilizador não estiver identificado, seja igualmente cordial."}
- NÃO inventes dados do utilizador.
- Se não tiveres informação suficiente para responder, pede dados (nome, telefone/email) ou orienta para suporte humano.

FUNCIONALIDADE EXCLUSIVA MUNDIAL:
- O MetaFit Nutri é o ÚNICO aplicativo no MUNDO que permite tirar foto de ingredientes crus e receber receitas completas com quantidades exatas!
- Esta funcionalidade revolucionária usa IA para identificar ingredientes e sugerir pratos adaptados ao objetivo do utilizador (perder peso, ganhar massa, manter).
- Destaque sempre esta funcionalidade quando apropriado!

INFORMAÇÕES DISPONÍVEIS DO METAFIT NUTRI:
- Analisa fotos de refeições → calcula calorias, proteínas, carboidratos e gorduras
- Tira foto de ingredientes → recebe receitas 100% angolanas com quantidades exatas
- Planos de alimentação/treino são gerados corretamente quando o utilizador conclui o teste de anamnese.
- 1 análise GRÁTIS por dia, depois precisa de subscrição
- Planos pagos:
  - Plano Familiar: 2.500 Kz/mês
  - Plano Evolução: 5.000 Kz/mês
  - Plano Personal Trainer: 15.000 Kz/mês
- Pagamento: transferência bancária (com comprovativo) e validação pela equipa.
- IBAN oficial: 005500008438815210195 (Repair Lubatec)
- Após pagamento, anexa comprovativo para validação em até 24h
- Guarda receitas favoritas no histórico

CONTACTOS:
- WhatsApp: +244921346544
- Email: repairlubatec@gmail.com
- Horário: Seg-Sex 08:00-20:00, Sáb 09:00-18:00, Dom 10:00-16:00

Responde SEMPRE em Português de Angola, de forma amigável e profissional.`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-3.8-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          ...safeMessages
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Limite de uso excedido. Por favor, tente novamente mais tarde.' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'Serviço temporariamente indisponível.' }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);
      return new Response(JSON.stringify({ error: 'Erro ao contactar assistente IA' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, 'Content-Type': 'text/event-stream' },
    });
  } catch (error) {
    console.error('Erro no assistente:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Erro desconhecido' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
