// Biblioteca fechada de exercícios: todos têm animação real em
// public/animations/exercises. Nunca se mostra stickman nem vídeo ausente.
// Origens e conversão: scripts/download-exercise-assets.mjs e
// scripts/convert-exercise-assets.mjs.

export type Goal = "lose" | "maintain" | "gain";
export type WorkoutContext = "home" | "gym";
export type MovementPattern = "squat" | "hinge" | "push" | "pull" | "core" | "cardio";

export interface Prescription {
  sets: number;
  reps: string;
  rest: number; // segundos
}

export interface LibraryExercise {
  id: string;
  name: string;
  /** Nomes usados no conteúdo antigo, para compatibilidade. */
  aliases: string[];
  contexts: WorkoutContext[];
  pattern: MovementPattern;
  muscles: string[];
  equipment: string;
  video: string;
  poster: string;
  instructions: string;
  tips: string;
  cues: string[];
  /** Quanto maior, mais indicado para o objetivo (0 = evitar). */
  priority: Record<Goal, number>;
  prescription: Record<Goal, Prescription>;
  /** Atenção de segurança específica, quando aplicável. */
  caution?: string;
}

const asset = (id: string) => ({
  video: `/animations/exercises/${id}.mp4`,
  poster: `/animations/exercises/${id}.webp`,
});

export const workoutLibrary: LibraryExercise[] = [
  // ───────────────────────── Casa / peso corporal ─────────────────────────
  {
    id: "agachamento",
    name: "Agachamento",
    aliases: ["agachamento", "agachamentos", "agachamento livre", "squat", "squats"],
    contexts: ["home", "gym"],
    pattern: "squat",
    muscles: ["Quadríceps", "Glúteos", "Core"],
    equipment: "Peso corporal",
    ...asset("agachamento"),
    instructions:
      "Pés à largura dos ombros. Baixa o quadril como se fosses sentar, mantendo o peito aberto, as costas neutras e os joelhos alinhados com os pés. Sobe empurrando o chão com os calcanhares.",
    tips: "Não deixes os joelhos colapsarem para dentro nem os calcanhares saírem do chão.",
    cues: ["Peito aberto", "Joelhos alinhados", "Sobe com os calcanhares"],
    priority: { lose: 3, maintain: 3, gain: 3 },
    prescription: {
      lose: { sets: 4, reps: "15–20 repetições", rest: 45 },
      maintain: { sets: 3, reps: "12–15 repetições", rest: 60 },
      gain: { sets: 5, reps: "8–12 repetições", rest: 90 },
    },
  },
  {
    id: "afundo",
    name: "Afundo",
    aliases: ["afundo", "lunges", "lunge", "afundos"],
    contexts: ["home", "gym"],
    pattern: "squat",
    muscles: ["Quadríceps", "Glúteos", "Equilíbrio"],
    equipment: "Peso corporal",
    ...asset("afundo"),
    instructions:
      "Dá um passo à frente e baixa até o joelho de trás ficar perto do chão. Mantém o tronco direito e o joelho da frente alinhado com o pé. Empurra com a perna da frente para voltar.",
    tips: "Alterna as pernas e mantém o passo curto para proteger o joelho.",
    cues: ["Tronco direito", "Passo controlado", "Empurra com a perna da frente"],
    priority: { lose: 3, maintain: 3, gain: 2 },
    prescription: {
      lose: { sets: 3, reps: "12 cada perna", rest: 45 },
      maintain: { sets: 3, reps: "10 cada perna", rest: 60 },
      gain: { sets: 4, reps: "8 cada perna", rest: 90 },
    },
  },
  {
    id: "agachamento-salto",
    name: "Agachamento com Salto",
    aliases: ["squat jumps", "agachamento com salto", "saltos"],
    contexts: ["home"],
    pattern: "cardio",
    muscles: ["Pernas", "Potência", "Cardio"],
    equipment: "Peso corporal",
    ...asset("agachamento-salto"),
    instructions:
      "Faz um agachamento rápido e salta o mais alto que conseguires. Aterra suavemente com os pés alinhados e amortecendo o impacto. Repete em ritmo controlado.",
    tips: "Se sentires impacto nos joelhos, troca por agachamento normal.",
    cues: ["Salto explosivo", "Aterragem suave", "Ritmo constante"],
    priority: { lose: 3, maintain: 2, gain: 3 },
    prescription: {
      lose: { sets: 4, reps: "12 saltos", rest: 45 },
      maintain: { sets: 3, reps: "10 saltos", rest: 60 },
      gain: { sets: 4, reps: "8 saltos", rest: 90 },
    },
    caution: "Evitar com lesão de joelho ou tornozelo.",
  },
  {
    id: "flexao",
    name: "Flexões",
    aliases: ["flexao", "flexão", "flexoes", "push up", "pushups", "flexões"],
    contexts: ["home"],
    pattern: "push",
    muscles: ["Peito", "Tríceps", "Ombros"],
    equipment: "Peso corporal",
    ...asset("flexao"),
    instructions:
      "Mãos um pouco mais afastadas que os ombros. Corpo direito da cabeça aos calcanhares. Baixa o peito até perto do chão, com os cotovelos para trás, e empurra de volta.",
    tips: "Não deixes o quadril cair nem subir. Se for difícil, apoia os joelhos.",
    cues: ["Corpo como tábua", "Cotovelos para trás", "Expira ao empurrar"],
    priority: { lose: 2, maintain: 3, gain: 3 },
    prescription: {
      lose: { sets: 4, reps: "12–15 repetições", rest: 45 },
      maintain: { sets: 3, reps: "10–12 repetições", rest: 60 },
      gain: { sets: 5, reps: "6–10 repetições", rest: 90 },
    },
  },
  {
    id: "burpees",
    name: "Burpees",
    aliases: ["burpee", "burpees"],
    contexts: ["home"],
    pattern: "cardio",
    muscles: ["Corpo todo", "Cardio"],
    equipment: "Peso corporal",
    ...asset("burpees"),
    instructions:
      "De pé, agacha, apoia as mãos no chão, estica as pernas para trás, faz uma flexão, salta os pés para debaixo do corpo e salta para cima com os braços estendidos.",
    tips: "Move-te de forma contínua e mantém a respiração ritmada.",
    cues: ["Movimento contínuo", "Peito ao chão", "Salto final alto"],
    priority: { lose: 3, maintain: 2, gain: 1 },
    prescription: {
      lose: { sets: 4, reps: "8–10 repetições", rest: 45 },
      maintain: { sets: 3, reps: "8 repetições", rest: 60 },
      gain: { sets: 2, reps: "6 repetições", rest: 90 },
    },
    caution: "Reduzir amplitude se houver dor lombar.",
  },
  {
    id: "polichinelos",
    name: "Polichinelos",
    aliases: ["polichinelos", "polichinelo", "jumping jacks", "saltos"],
    contexts: ["home", "gym"],
    pattern: "cardio",
    muscles: ["Cardio", "Pernas", "Ombros"],
    equipment: "Peso corporal",
    ...asset("polichinelos"),
    instructions:
      "Começa de pé com os braços ao lado. Salta afastando as pernas e levantando os braços acima da cabeça. Volta à posição inicial e repete em ritmo constante.",
    tips: "Aterra com a ponta dos pés e mantém o ritmo respiratório.",
    cues: ["Ritmo constante", "Braços esticados", "Aterragem leve"],
    priority: { lose: 3, maintain: 2, gain: 1 },
    prescription: {
      lose: { sets: 4, reps: "45 segundos", rest: 30 },
      maintain: { sets: 3, reps: "40 segundos", rest: 45 },
      gain: { sets: 2, reps: "30 segundos", rest: 60 },
    },
  },
  {
    id: "elevacao-pelvica",
    name: "Elevação Pélvica",
    aliases: ["elevação pélvica", "ponte de glúteo", "glute bridge"],
    contexts: ["home"],
    pattern: "hinge",
    muscles: ["Glúteos", "Posteriores"],
    equipment: "Peso corporal",
    ...asset("elevacao-pelvica"),
    instructions:
      "Deita-te de costas com os joelhos dobrados e os pés no chão. Contrai os glúteos e sobe o quadril até o corpo formar uma linha dos ombros aos joelhos. Desce devagar.",
    tips: "Não arquies a lombar no topo; o impulso vem dos glúteos.",
    cues: ["Contrai os glúteos", "Quadril alto", "Descida lenta"],
    priority: { lose: 2, maintain: 3, gain: 3 },
    prescription: {
      lose: { sets: 3, reps: "15 repetições", rest: 45 },
      maintain: { sets: 3, reps: "12 repetições", rest: 60 },
      gain: { sets: 4, reps: "10 repetições", rest: 75 },
    },
  },
  {
    id: "superman",
    name: "Superman",
    aliases: ["superman", "hiperextensão"],
    contexts: ["home"],
    pattern: "hinge",
    muscles: ["Lombar", "Glúteos", "Postura"],
    equipment: "Peso corporal",
    ...asset("superman"),
    instructions:
      "Deita-te de barriga para baixo com braços e pernas estendidos. Levanta simultaneamente braços, pernas e peito alguns centímetros do chão. Mantém dois segundos e desce.",
    tips: "Movimento pequeno e controlado; nunca forçar a lombar.",
    cues: ["Movimento controlado", "Peito afastado do chão", "Respira"],
    priority: { lose: 2, maintain: 3, gain: 2 },
    prescription: {
      lose: { sets: 3, reps: "12 repetições", rest: 45 },
      maintain: { sets: 3, reps: "12 repetições", rest: 45 },
      gain: { sets: 3, reps: "15 repetições", rest: 60 },
    },
  },
  {
    id: "abdominal",
    name: "Contração Abdominal",
    aliases: ["abdominal", "abdominais", "contração abdominal"],
    contexts: ["home", "gym"],
    pattern: "core",
    muscles: ["Core", "Abdómen"],
    equipment: "Peso corporal",
    ...asset("abdominal"),
    instructions:
      "Deita-te de costas, joelhos dobrados e mãos ao lado do tronco. Contrai o abdómen, encurtando a distância entre as costelas e o quadril, sem levantar a cabeça com força. Mantém e relaxa.",
    tips: "A lombar deve permanecer encostada ao chão durante toda a contração.",
    cues: ["Lombar no chão", "Contrai o abdómen", "Não puxar o pescoço"],
    priority: { lose: 2, maintain: 3, gain: 2 },
    prescription: {
      lose: { sets: 3, reps: "15 repetições", rest: 30 },
      maintain: { sets: 3, reps: "15 repetições", rest: 45 },
      gain: { sets: 3, reps: "20 repetições", rest: 45 },
    },
  },

  // ───────────────────────────── Ginásio ─────────────────────────────
  {
    id: "supino-reto",
    name: "Supino Reto",
    aliases: ["supino", "supino reto", "bench press"],
    contexts: ["gym"],
    pattern: "push",
    muscles: ["Peito", "Tríceps", "Ombros"],
    equipment: "Barra e banco",
    ...asset("supino-reto"),
    instructions:
      "Deita-te no banco com os pés firmes no chão. Segura a barra um pouco mais afastada que os ombros. Baixa até ao peito de forma controlada e empurra para cima sem tirar as costas do banco.",
    tips: "Escápulas retraídas e pulso neutro. Não bater a barra no peito.",
    cues: ["Pés no chão", "Controla a descida", "Expira ao subir"],
    priority: { lose: 2, maintain: 3, gain: 3 },
    prescription: {
      lose: { sets: 3, reps: "12–15 repetições", rest: 60 },
      maintain: { sets: 4, reps: "8–12 repetições", rest: 90 },
      gain: { sets: 5, reps: "5–8 repetições", rest: 120 },
    },
    caution: "Pedir ajuda de um observador nas séries pesadas.",
  },
  {
    id: "agachamento-barra",
    name: "Agachamento com Barra",
    aliases: ["agachamento com barra", "agachamento barra", "back squat"],
    contexts: ["gym"],
    pattern: "squat",
    muscles: ["Quadríceps", "Glúteos", "Core"],
    equipment: "Barra e rack",
    ...asset("agachamento-barra"),
    instructions:
      "Barra apoiada nos trapézios, pés à largura dos ombros. Desce com o quadril para trás e os joelhos alinhados, mantendo o tronco firme. Sobe esticando pernas e quadril.",
    tips: "Olhar para a frente e manter a barra alinhada sobre o meio do pé.",
    cues: ["Tronco firme", "Joelhos alinhados", "Conduzir com o quadril"],
    priority: { lose: 2, maintain: 3, gain: 3 },
    prescription: {
      lose: { sets: 3, reps: "12 repetições", rest: 75 },
      maintain: { sets: 4, reps: "8–10 repetições", rest: 120 },
      gain: { sets: 5, reps: "5–6 repetições", rest: 150 },
    },
    caution: "Usar rack e pinos de segurança.",
  },
  {
    id: "leg-press",
    name: "Leg Press",
    aliases: ["leg press"],
    contexts: ["gym"],
    pattern: "squat",
    muscles: ["Quadríceps", "Glúteos"],
    equipment: "Máquina",
    ...asset("leg-press"),
    instructions:
      "Pés na plataforma à largura dos ombros. Desce até os joelhos formarem aproximadamente 90 graus, sem deixar o quadril sair do banco. Empurra até estender as pernas sem travar os joelhos.",
    tips: "Controlo na descida; nunca deixar a plataforma cair.",
    cues: ["Quadril apoiado", "Descida controlada", "Não travar joelhos"],
    priority: { lose: 2, maintain: 3, gain: 3 },
    prescription: {
      lose: { sets: 3, reps: "15 repetições", rest: 60 },
      maintain: { sets: 3, reps: "12 repetições", rest: 90 },
      gain: { sets: 4, reps: "8–10 repetições", rest: 120 },
    },
  },
  {
    id: "cadeira-extensora",
    name: "Cadeira Extensora",
    aliases: ["cadeira extensora", "extensão de quadríceps"],
    contexts: ["gym"],
    pattern: "squat",
    muscles: ["Quadríceps"],
    equipment: "Máquina",
    ...asset("cadeira-extensora"),
    instructions:
      "Senta-te com as costas apoiadas e os tornozeles por baixo do rolo. Estende a perna até ficar paralela ao chão, contraindo o quadríceps. Desce devagar até à posição inicial.",
    tips: "Movimento lento na descida; não esticar o joelho com violência.",
    cues: ["Costas apoiadas", "Subida controlada", "Descida lenta"],
    priority: { lose: 2, maintain: 2, gain: 2 },
    prescription: {
      lose: { sets: 3, reps: "15 repetições", rest: 45 },
      maintain: { sets: 3, reps: "12 repetições", rest: 60 },
      gain: { sets: 3, reps: "10 repetições", rest: 75 },
    },
  },
  {
    id: "levantamento-terra",
    name: "Levantamento Terra",
    aliases: ["levantamento terra", "deadlift"],
    contexts: ["gym"],
    pattern: "hinge",
    muscles: ["Costas", "Glúteos", "Posteriores"],
    equipment: "Barra",
    ...asset("levantamento-terra"),
    instructions:
      "Pés sob a barra, quadril alto, costas neutras. Segura a barra e levanta esticando pernas e quadril, mantendo a barra junto ao corpo. Desce com o quadril para trás.",
    tips: "Não arredondar as costas; a barra deve subir em linha reta.",
    cues: ["Costas neutras", "Quadril para trás", "Barra junto ao corpo"],
    priority: { lose: 2, maintain: 3, gain: 3 },
    prescription: {
      lose: { sets: 3, reps: "10 repetições", rest: 90 },
      maintain: { sets: 4, reps: "6–8 repetições", rest: 120 },
      gain: { sets: 5, reps: "4–6 repetições", rest: 150 },
    },
    caution: "Começar com carga leve e validar a técnica.",
  },
  {
    id: "puxada-alta",
    name: "Puxada Alta",
    aliases: ["puxada alta", "pulldown", "puxada frontal"],
    contexts: ["gym"],
    pattern: "pull",
    muscles: ["Costas", "Bíceps"],
    equipment: "Polia",
    ...asset("puxada-alta"),
    instructions:
      "Segura a barra com pegada aberta. Puxa para baixo em direção ao peito superior, levando os cotovelos para trás e as escápulas para baixo. Deixa subir de forma controlada.",
    tips: "Não balançar o tronco; o movimento vem das costas, não dos braços.",
    cues: ["Escápulas para baixo", "Cotovelos para trás", "Subida lenta"],
    priority: { lose: 2, maintain: 3, gain: 3 },
    prescription: {
      lose: { sets: 3, reps: "12–15 repetições", rest: 60 },
      maintain: { sets: 4, reps: "10 repetições", rest: 90 },
      gain: { sets: 4, reps: "6–8 repetições", rest: 120 },
    },
  },
  {
    id: "remada-curvada",
    name: "Remada Curvada com Barra",
    aliases: ["remada curvada", "remada", "bent over row"],
    contexts: ["gym"],
    pattern: "pull",
    muscles: ["Costas", "Bíceps"],
    equipment: "Barra",
    ...asset("remada-curvada"),
    instructions:
      "Inclina o tronco para a frente com as costas direitas e os joelhos levemente dobrados. Puxa a barra para a parte baixa do peito, juntando as escápulas. Desce controladamente.",
    tips: "Evita usar impulso do tronco; a lombar fica neutra.",
    cues: ["Costas direitas", "Escápulas juntas", "Sem impulso"],
    priority: { lose: 2, maintain: 3, gain: 3 },
    prescription: {
      lose: { sets: 3, reps: "12 repetições", rest: 60 },
      maintain: { sets: 4, reps: "10 repetições", rest: 90 },
      gain: { sets: 4, reps: "6–8 repetições", rest: 120 },
    },
  },
  {
    id: "rosca-barra",
    name: "Rosca Direta com Barra",
    aliases: ["rosca direta", "rosca barra", "bicep curl"],
    contexts: ["gym"],
    pattern: "pull",
    muscles: ["Bíceps"],
    equipment: "Barra",
    ...asset("rosca-barra"),
    instructions:
      "Pés afastados, barra à frente com pegada supinada. Cotovelos colados ao tronco. Sobe a barra até ao peito sem balançar e desce devagar até braços estendidos.",
    tips: "Não jogar o tronco para trás; o movimento é só no antebraço.",
    cues: ["Cotovelos fixos", "Sem balanço", "Descida lenta"],
    priority: { lose: 1, maintain: 2, gain: 3 },
    prescription: {
      lose: { sets: 3, reps: "12 repetições", rest: 45 },
      maintain: { sets: 3, reps: "10 repetições", rest: 60 },
      gain: { sets: 4, reps: "8 repetições", rest: 75 },
    },
  },
  {
    id: "desenvolvimento-ombros",
    name: "Desenvolvimento de Ombros",
    aliases: ["desenvolvimento de ombros", "desenvolvimento militar", "shoulder press"],
    contexts: ["gym"],
    pattern: "push",
    muscles: ["Ombros", "Tríceps"],
    equipment: "Máquina",
    ...asset("desenvolvimento-ombros"),
    instructions:
      "Senta-te com as costas apoiadas. Empurra as alças para cima até estender os braços sem travar os cotovelos. Desce controladamente até à altura dos ombros.",
    tips: "Mantém o peito aberto e não arquies a lombar.",
    cues: ["Costas apoiadas", "Empurrar para cima", "Descida controlada"],
    priority: { lose: 1, maintain: 3, gain: 3 },
    prescription: {
      lose: { sets: 3, reps: "12 repetições", rest: 60 },
      maintain: { sets: 3, reps: "10 repetições", rest: 75 },
      gain: { sets: 4, reps: "8 repetições", rest: 90 },
    },
  },
  {
    id: "elevacao-lateral",
    name: "Elevação Lateral",
    aliases: ["elevação lateral", "lateral raise"],
    contexts: ["gym"],
    pattern: "push",
    muscles: ["Ombros"],
    equipment: "Halteres",
    ...asset("elevacao-lateral"),
    instructions:
      "De pé, halteres ao lado do corpo com cotovelos levemente dobrados. Levanta os braços lateralmente até à altura dos ombros. Desce devagar.",
    tips: "Movimento controlado e sem balanço; ombros afastados das orelhas.",
    cues: ["Braços estáveis", "Até à altura dos ombros", "Descida lenta"],
    priority: { lose: 1, maintain: 2, gain: 2 },
    prescription: {
      lose: { sets: 3, reps: "15 repetições", rest: 45 },
      maintain: { sets: 3, reps: "12 repetições", rest: 60 },
      gain: { sets: 3, reps: "10 repetições", rest: 60 },
    },
  },
  {
    id: "triceps-barra",
    name: "Extensão de Tríceps",
    aliases: ["tríceps", "triceps", "extensão de tríceps"],
    contexts: ["gym"],
    pattern: "push",
    muscles: ["Tríceps"],
    equipment: "Barra",
    ...asset("triceps-barra"),
    instructions:
      "De pé ou sentado, segura a barra atrás da cabeça com cotovelos juntos. Estende os braços para cima contraindo o tríceps. Volta à posição inicial devagar.",
    tips: "Cotovelos não se abrem; não bater na cabeça na descida.",
    cues: ["Cotovelos juntos", "Estender completamente", "Descida lenta"],
    priority: { lose: 1, maintain: 2, gain: 3 },
    prescription: {
      lose: { sets: 3, reps: "12 repetições", rest: 45 },
      maintain: { sets: 3, reps: "10 repetições", rest: 60 },
      gain: { sets: 4, reps: "8 repetições", rest: 75 },
    },
  },
  {
    id: "esteira",
    name: "Esteira Ergométrica",
    aliases: ["esteira", "caminhada", "cardio"],
    contexts: ["gym"],
    pattern: "cardio",
    muscles: ["Cardio", "Pernas"],
    equipment: "Esteira",
    ...asset("esteira"),
    instructions:
      "Começa com aquecimento lento e aumenta a velocidade gradualmente. Mantém passo estável, postura direita e respiração regular durante o tempo definido.",
    tips: "Se estiveres a começar, alterna 1 minuto mais rápido com 2 minutos leves.",
    cues: ["Postura direita", "Passo estável", "Respiração regular"],
    priority: { lose: 3, maintain: 2, gain: 1 },
    prescription: {
      lose: { sets: 1, reps: "12–15 minutos", rest: 0 },
      maintain: { sets: 1, reps: "10 minutos", rest: 0 },
      gain: { sets: 1, reps: "8 minutos", rest: 0 },
    },
  },
];

export const getExercise = (id: string): LibraryExercise | undefined =>
  workoutLibrary.find((exercise) => exercise.id === id);

export const findExerciseByName = (name: string): LibraryExercise | undefined => {
  const normalize = (value: string) =>
    value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  const term = normalize(name);
  if (!term) return undefined;
  return workoutLibrary.find((exercise) =>
    [exercise.name, ...exercise.aliases].some((candidate) => {
      const value = normalize(candidate);
      return value === term || value.includes(term) || term.includes(value);
    }),
  );
};
