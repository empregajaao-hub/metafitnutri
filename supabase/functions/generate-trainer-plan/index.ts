import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { TRIAL_DAYS } from "../_shared/trial.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { student, trainerName, planType } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY não configurada");
    }

    // Verify authentication
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Autenticação necessária. Por favor, faça login." }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const token = authHeader.replace("Bearer ", "");
    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Sessão inválida. Por favor, faça login novamente." }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Verify user has personal_trainer subscription
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
    const { data: subscription } = await supabaseAdmin
      .from("user_subscriptions")
      .select("plan, is_active, end_date, trial_start_date, created_at")
      .eq("user_id", user.id)
      .single();

    if (!subscription) {
      return new Response(
        JSON.stringify({ error: "Acesso restrito. Esta funcionalidade requer o plano Personal Trainer." }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Verificar se o plano esta ativo e nao expirou
    const now = new Date();
    const trialEnd = subscription.trial_start_date
      ? new Date(new Date(subscription.trial_start_date).getTime() + TRIAL_DAYS * 24 * 60 * 60 * 1000)
      : null;
    const isTrialActive = trialEnd && now < trialEnd;
    const isPaidActive = subscription.is_active && subscription.plan === 'personal_trainer' && subscription.end_date &&
      new Date(subscription.end_date) > now;

    if (!isPaidActive && !isTrialActive) {
      return new Response(
        JSON.stringify({ error: "O teu plano expirou. Subscreve um plano para continuar a usar esta funcionalidade." }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (subscription.plan !== 'personal_trainer') {
      return new Response(
        JSON.stringify({ error: "Acesso restrito. Esta funcionalidade requer o plano Personal Trainer." }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Generating trainer plan for user:", user.id);

    const goalMap: { [key: string]: string } = {
      lose_weight: "perder peso e queimar gordura",
      gain_weight: "ganhar massa muscular",
      maintain: "manter o peso e melhorar condição física",
    };
    const studentGoal = String(student.goal || "");
    const goalText = goalMap[studentGoal] || "melhorar a saúde";

    const activityMap: { [key: string]: string } = {
      sedentary: "sedentário",
      light: "leve (1-2x por semana)",
      moderate: "moderado (3-4x por semana)",
      active: "ativo (5-6x por semana)",
      very_active: "muito ativo (treina diariamente)",
    };
    const studentActivity = String(student.activityLevel || "");
    const activityText = activityMap[studentActivity] || "moderado";

    const systemPrompt = planType === "workout" 
      ? `Tu és um personal trainer especializado em criar planos de treino personalizados. 
         Cria planos práticos e eficazes para o contexto angolano.
         Responde SEMPRE em formato JSON válido.`
      : `Tu és um nutricionista especializado em criar planos alimentares personalizados.
         Prioriza alimentos e receitas angolanas típicas.
         Responde SEMPRE em formato JSON válido.`;

    const userPrompt = planType === "workout"
      ? `Cria um plano de treino semanal para:
         
         DADOS DO ALUNO:
         - Nome: ${student.name}
         - Idade: ${student.age || "Não informado"} anos
         - Peso: ${student.weight || "Não informado"} kg
         - Altura: ${student.height || "Não informado"} cm
         - Objetivo: ${goalText}
         - Nível de atividade: ${activityText}
         
         Personal Trainer: ${trainerName}
         
         Retorna um JSON com esta estrutura:
         {
           "exercises": [
             {
               "name": "nome do exercício",
               "sets": "número de séries",
               "reps": "número de repetições ou duração",
               "notes": "dica de execução"
             }
           ],
           "tips": ["dica 1", "dica 2", "dica 3"],
           "weeklySchedule": "descrição da divisão semanal"
         }
         
         Inclui 6-8 exercícios variados e apropriados para o objetivo.`
      : `Cria um plano alimentar diário para:
         
         DADOS DO ALUNO:
         - Nome: ${student.name}
         - Idade: ${student.age || "Não informado"} anos
         - Peso: ${student.weight || "Não informado"} kg
         - Altura: ${student.height || "Não informado"} cm
         - Objetivo: ${goalText}
         - Nível de atividade: ${activityText}
         
         Personal Trainer: ${trainerName}
         
         IMPORTANTE: Usa alimentos e receitas 100% angolanas como funje, mufete, calulu, funge, kissaca, banana pão, muamba, etc.
         
         Retorna um JSON com esta estrutura:
         {
           "meals": [
             {
               "name": "Pequeno-almoço",
               "time": "07:00",
               "foods": ["alimento 1", "alimento 2"],
               "calories": 400
             }
           ],
           "hydration": "recomendação de hidratação",
           "notes": "observações gerais",
           "dailyCalories": 2000
         }
         
         Inclui 5-6 refeições ao longo do dia.`;

    console.log(`Generating ${planType} plan for ${student.name}`);

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3.8-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI Gateway error:", response.status, errorText);
      throw new Error(`Erro ao gerar plano: ${response.status}`);
    }

    const aiData = await response.json();
    const content = aiData.choices?.[0]?.message?.content || "";
    
    console.log("AI Response:", content);

    const normalizeExerciseName = (name: string) => {
      const n = (name || "").trim();
      const lower = n.toLowerCase();

      // Traduções comuns (evitar nomes 100% em inglês)
      const map: Array<[RegExp, string]> = [
        [/\blunges\b/i, "Afundos"],
        [/\bsquats?\b/i, "Agachamentos"],
        [/\bpush[- ]?ups?\b/i, "Flexões"],
        [/\bplank\b/i, "Prancha"],
        [/\bburpees?\b/i, "Burpees"],
        [/\bdeadlift\b/i, "Levantamento Terra"],
        [/\bbench press\b/i, "Supino"],
        [/\brow\b/i, "Remada"],
        [/\bshoulder press\b/i, "Desenvolvimento de Ombros"],
      ];

      for (const [re, pt] of map) {
        if (re.test(lower)) return pt;
      }
      return n;
    };

    // Extract JSON from response
    let plan;
    try {
      // Try to find JSON in the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        plan = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found in response");
      }
    } catch (parseError) {
      console.error("JSON parse error:", parseError);
      // Return a default structure
      plan = planType === "workout" 
        ? {
            exercises: [
              { name: "Agachamentos", sets: "3", reps: "12", notes: "Mantém as costas rectas" },
              { name: "Flexões", sets: "3", reps: "10", notes: "Corpo alinhado" },
              { name: "Prancha", sets: "3", reps: "30 segundos", notes: "Contrai o abdómen" },
              { name: "Afundos", sets: "3", reps: "10 cada perna", notes: "Joelho não passa do pé" },
              { name: "Burpees", sets: "3", reps: "8", notes: "Movimento explosivo" },
            ],
            tips: [
              "Aquece sempre 5-10 minutos antes",
              "Hidrata-te durante o treino",
              "Descansa 60-90 segundos entre séries",
            ],
          }
        : {
            meals: [
              { name: "Pequeno-almoço", time: "07:00", foods: ["Pão com manteiga", "Chá ou café", "Banana"], calories: 350 },
              { name: "Lanche", time: "10:00", foods: ["Fruta da época"], calories: 100 },
              { name: "Almoço", time: "13:00", foods: ["Funje com mufete", "Salada verde"], calories: 550 },
              { name: "Lanche", time: "16:00", foods: ["Iogurte natural"], calories: 150 },
              { name: "Jantar", time: "19:00", foods: ["Calulu de peixe", "Arroz"], calories: 500 },
            ],
            hydration: "Bebe pelo menos 2 litros de água por dia",
            notes: "Evita alimentos processados e bebidas açucaradas",
          };
    }

    // Normalizar nomes de exercícios quando for plano de treino
    if (planType === "workout" && plan?.exercises && Array.isArray(plan.exercises)) {
      plan.exercises = plan.exercises.map((ex: any) => ({
        ...ex,
        name: normalizeExerciseName(String(ex?.name || "")),
      }));
    }

    return new Response(JSON.stringify({ plan }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Erro desconhecido" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
