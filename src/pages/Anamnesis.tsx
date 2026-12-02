import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowLeft, Sparkles, ChevronRight, Check, ShieldAlert } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { completeAnamnesis, saveAnamnesisDraft, type AnamnesisData } from "@/repositories/anamnesisRepository";
import { firebaseAuth } from "@/integrations/firebase/client";

import genderMale from "@/assets/gender-male.png";
import genderFemale from "@/assets/gender-female.png";

type Gender = "feminino" | "masculino" | null;
type Goal = "lose" | "maintain" | "gain" | null;

const TOTAL_STEPS = 12;

const Anamnesis = () => {
  const loadSaved = () => {
    try {
      const saved = localStorage.getItem("metafit_onboarding_progress");
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  };
  const savedData = loadSaved();

  const [step, setStep] = useState(() => Math.min(Math.max(Number(savedData?.step) || 1, 1), TOTAL_STEPS));
  const [direction, setDirection] = useState(1);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const reduceMotion = useReducedMotion();

  const [gender, setGender] = useState<Gender>(savedData?.gender || null);
  const [age, setAge] = useState(savedData?.age || 25);
  const [weight, setWeight] = useState(savedData?.weight || 70);
  const [height, setHeight] = useState(savedData?.height || 170);
  const [goal, setGoal] = useState<Goal>(savedData?.goal || null);
  const [targetWeight, setTargetWeight] = useState(savedData?.targetWeight || 65);
  const [activityLevel, setActivityLevel] = useState(savedData?.activityLevel || "");
  const [trainingExperience, setTrainingExperience] = useState(savedData?.trainingExperience || "");
  const [equipment, setEquipment] = useState(savedData?.equipment || "");
  const [trainingDays, setTrainingDays] = useState<number>(savedData?.trainingDays || 3);
  const [sessionMinutes, setSessionMinutes] = useState<number>(savedData?.sessionMinutes || 45);

  const [healthConditions, setHealthConditions] = useState<string[]>(savedData?.healthConditions || []);
  const [otherCondition, setOtherCondition] = useState(savedData?.otherCondition || "");
  const [injuries, setInjuries] = useState<string[]>(savedData?.injuries || []);
  const [otherInjury, setOtherInjury] = useState(savedData?.otherInjury || "");
  const [dietRestrictions, setDietRestrictions] = useState<string[]>(savedData?.dietRestrictions || []);
  const [otherDiet, setOtherDiet] = useState(savedData?.otherDiet || "");
  const [dislikedFoods, setDislikedFoods] = useState(savedData?.dislikedFoods || "");
  const [sleepHours, setSleepHours] = useState(savedData?.sleepHours || "");
  const [stressLevel, setStressLevel] = useState(savedData?.stressLevel || "");
  const [mealsPerDay, setMealsPerDay] = useState<number>(savedData?.mealsPerDay || 4);
  const [waterIntake, setWaterIntake] = useState(savedData?.waterIntake || "");
  const [referralSource] = useState(savedData?.referralSource || "");
  const [referralDetail] = useState(savedData?.referralDetail || "");

  const buildData = (): AnamnesisData => ({
    gender, age, weight, height, goal, targetWeight, activityLevel,
    trainingExperience, equipment, trainingDays, sessionMinutes,
    healthConditions, otherCondition, injuries, otherInjury,
    dietRestrictions, otherDiet, dislikedFoods,
    sleepHours, stressLevel, mealsPerDay, waterIntake,
    referralSource, referralDetail,
  });

  useEffect(() => {
    const data = buildData();
    const payload = { ...data, step };
    if (firebaseAuth.currentUser) localStorage.removeItem("metafit_onboarding_progress");
    else localStorage.setItem("metafit_onboarding_progress", JSON.stringify(payload));

    const timeout = window.setTimeout(() => {
      saveAnamnesisDraft(payload).catch(() => {
        // Mantém as respostas locais se a nuvem estiver indisponível.
      });
    }, 800);
    return () => window.clearTimeout(timeout);
  }, [step, gender, age, weight, height, goal, targetWeight, activityLevel, trainingExperience,
    equipment, trainingDays, sessionMinutes, healthConditions, otherCondition, injuries,
    otherInjury, dietRestrictions, otherDiet, dislikedFoods, sleepHours, stressLevel,
    mealsPerDay, waterIntake]);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (goal === "lose") setTargetWeight(Math.max(40, weight - 5));
    else if (goal === "gain") setTargetWeight(weight + 5);
    else setTargetWeight(weight);
  }, [goal]);

  const checkAuth = async () => {
    await firebaseAuth.authStateReady();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user && !firebaseAuth.currentUser) { navigate("/auth"); return; }
    if (!user) return;
    const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
    if (profile) {
      if (profile.Idade) setAge(profile.Idade);
      if (profile.peso) setWeight(profile.peso);
      if (profile.Altura) setHeight(profile.Altura);
      if (profile.Objetivo) setGoal(profile.Objetivo as Goal);
      if (profile["Nivel de Atividade"]) setActivityLevel(profile["Nivel de Atividade"]);
      const saved = profile.anamnesis_data as Partial<AnamnesisData> | null;
      if (saved) {
        if (saved.targetWeight) setTargetWeight(saved.targetWeight);
        if (saved.trainingExperience) setTrainingExperience(saved.trainingExperience);
        if (saved.equipment) setEquipment(saved.equipment);
        if (saved.trainingDays) setTrainingDays(saved.trainingDays);
        if (saved.sessionMinutes) setSessionMinutes(saved.sessionMinutes);
        if (saved.healthConditions) setHealthConditions(saved.healthConditions);
        if (saved.injuries) setInjuries(saved.injuries);
        if (saved.dietRestrictions) setDietRestrictions(saved.dietRestrictions);
        if (saved.dislikedFoods) setDislikedFoods(saved.dislikedFoods);
        if (saved.sleepHours) setSleepHours(saved.sleepHours);
        if (saved.stressLevel) setStressLevel(saved.stressLevel);
        if (saved.mealsPerDay) setMealsPerDay(saved.mealsPerDay);
        if (saved.waterIntake) setWaterIntake(saved.waterIntake);
      }
    }
  };

  const goNext = () => { if (step < TOTAL_STEPS) { setDirection(1); setStep(step + 1); } };
  const goBack = () => { if (step > 1) { setDirection(-1); setStep(step - 1); } };

  const toggle = (value: string, list: string[], setList: (next: string[]) => void) =>
    setList(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await completeAnamnesis(buildData());
      localStorage.removeItem("metafit_onboarding_progress");
      toast({ title: "Perfil completo! 🎉", description: "O seu plano personalizado está pronto." });
      navigate("/");
    } catch (error) {
      toast({
        title: "Erro",
        description: error instanceof Error ? error.message : "Não foi possível guardar a anamnese.",
        variant: "destructive",
      });
    } finally { setLoading(false); }
  };

  const isStepValid = () => {
    switch (step) {
      case 1: return !!gender;
      case 2: return age >= 12 && age <= 80;
      case 3: return weight >= 30 && weight <= 250;
      case 4: return height >= 100 && height <= 230;
      case 5: return !!goal;
      case 6: return goal === "maintain" || (targetWeight >= 30 && targetWeight <= 200 && targetWeight !== weight);
      case 7: return !!activityLevel && !!trainingExperience;
      case 8: return true;
      case 9: return true;
      case 10: return !!sleepHours && !!stressLevel && !!waterIntake;
      case 11: return !!equipment && trainingDays >= 1 && sessionMinutes >= 15;
      case 12: return true;
      default: return false;
    }
  };

  const kgDiff = Math.abs(weight - targetWeight);
  const weeksEstimate = goal === "lose" ? Math.ceil(kgDiff / 0.5) : goal === "gain" ? Math.ceil(kgDiff / 0.3) : 0;

  const bmr = gender === "feminino"
    ? 655.1 + (9.563 * weight) + (1.85 * height) - (4.676 * age)
    : 66.47 + (13.75 * weight) + (5.003 * height) - (6.755 * age);
  const multipliers: Record<string, number> = {
    sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very_active: 1.9,
  };
  const tdee = bmr * (multipliers[activityLevel] || 1.55);
  const calories = (() => {
    if (goal === "lose") {
      const deficitPct = Math.min(0.25, 0.15 + (kgDiff * 0.01));
      return Math.round(tdee * (1 - deficitPct));
    }
    if (goal === "gain") {
      const surplusPct = Math.min(0.20, 0.10 + (kgDiff * 0.01));
      return Math.round(tdee * (1 + surplusPct));
    }
    return Math.round(tdee);
  })();

  const protein = Math.round(weight * (goal === "gain" ? 2.0 : 1.6));
  const fat = Math.round((calories * 0.25) / 9);
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));
  const imc = weight / Math.pow(height / 100, 2);
  const imcLabel = imc < 18.5 ? "Abaixo do peso" : imc < 25 ? "Peso saudável" : imc < 30 ? "Excesso de peso" : "Obesidade";
  const waterGoal = Math.min(4000, Math.round((weight * 35) / 100) * 100);
  const targetImc = targetWeight / Math.pow(height / 100, 2);
  const safetyNotes = [
    ...healthConditions,
    otherCondition.trim(),
    ...injuries,
    otherInjury.trim(),
  ].filter(Boolean);

  const slideVariants = {
    enter: (d: number) => ({ x: d > 0 ? 240 : -240, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? -240 : 240, opacity: 0 }),
  };

  const SelectOption = ({ selected, label, desc, onClick, emoji }: { selected: boolean; label: string; desc?: string; onClick: () => void; emoji?: string }) => (
    <motion.button
      type="button"
      aria-pressed={selected}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`w-full flex min-h-[60px] items-center gap-4 rounded-2xl border p-4 text-left transition-colors ${
        selected ? "border-primary/70 bg-primary/12" : "border-white/10 bg-white/[0.04] hover:bg-white/[0.07]"
      }`}
    >
      <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${selected ? "bg-primary" : "border-2 border-white/20"}`}>
        {selected && <Check className="h-3.5 w-3.5 text-white" />}
      </div>
      {emoji && <span className="text-2xl" aria-hidden="true">{emoji}</span>}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-white">{label}</p>
        {desc && <p className="text-xs text-white/45">{desc}</p>}
      </div>
    </motion.button>
  );

  const MultiOption = ({ selected, label, onClick }: { selected: boolean; label: string; onClick: () => void }) => (
    <motion.button
      type="button"
      aria-pressed={selected}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`w-full flex items-center gap-4 rounded-2xl border p-4 text-left transition-colors ${
        selected ? "border-primary/70 bg-primary/15" : "border-white/10 bg-white/[0.04] hover:bg-white/[0.07]"
      }`}
    >
      <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-xl ${selected ? "bg-primary" : "border-2 border-white/20"}`}>
        {selected && <Check className="h-3.5 w-3.5 text-white" />}
      </div>
      <span className="text-sm font-bold text-white">{label}</span>
    </motion.button>
  );

  const StepTitle = ({ title, subtitle }: { title: string; subtitle: string }) => (
    <div className="mb-6">
      <h1 className="mb-1.5 text-[26px] font-extrabold leading-tight tracking-tight text-white">{title}</h1>
      <p className="text-[15px] leading-relaxed text-white/55">{subtitle}</p>
    </div>
  );

  const ValueCard = ({ value, unit, label }: { value: number | string; unit?: string; label?: string }) => (
    <div className="rounded-2xl border border-primary/30 bg-primary/10 px-6 py-5 text-center">
      {label && <p className="mb-1 text-[11px] uppercase tracking-widest text-white/45">{label}</p>}
      <span className="text-4xl font-black text-primary">{value}<span className="ml-1 text-base text-white/50">{unit}</span></span>
    </div>
  );

  return (
    <div className="relative flex h-[100dvh] flex-col overflow-hidden bg-[#0c0e13] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(249,115,22,0.07),transparent_65%)]" />

      {/* Header */}
      <div className="relative z-10 flex shrink-0 items-center gap-4 px-5 pb-3" style={{ paddingTop: "calc(1.25rem + env(safe-area-inset-top))" }}>
        {step > 1 ? (
          <motion.button
            type="button"
            aria-label="Voltar à etapa anterior"
            whileTap={{ scale: 0.92 }}
            onClick={goBack}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </motion.button>
        ) : <div className="h-10 w-10" />}
        <div className="flex-1">
          <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-white/60">
            <span>Etapa {step} de {TOTAL_STEPS}</span>
            <span>{Math.round((step / TOTAL_STEPS) * 100)}%</span>
          </div>
          <div
            role="progressbar"
            aria-label="Progresso da anamnese"
            aria-valuemin={1}
            aria-valuemax={TOTAL_STEPS}
            aria-valuenow={step}
            className="flex gap-1.5"
          >
            {Array.from({ length: TOTAL_STEPS }, (_, i) => (
              <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-500 ${i < step ? "bg-primary" : "bg-white/10"}`} />
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 flex-1 overflow-y-auto px-5 pb-4">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: reduceMotion ? 0 : 0.25, ease: "easeInOut" }}
            className="mx-auto flex min-h-full w-full max-w-lg flex-col"
          >
            {step === 1 && (
              <div className="flex flex-1 flex-col justify-center py-4">
                <StepTitle title="Como se identifica?" subtitle="Usamos isto para calcular o seu metabolismo basal." />
                <div className="flex justify-center gap-4">
                  {([
                    { id: "masculino" as Gender, label: "Masculino", img: genderMale },
                    { id: "feminino" as Gender, label: "Feminino", img: genderFemale },
                  ]).map((g) => (
                    <motion.button
                      key={g.id}
                      type="button"
                      aria-pressed={gender === g.id}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setGender(g.id)}
                      className={`flex w-40 flex-col items-center gap-3 rounded-3xl border-2 p-5 transition-colors ${
                        gender === g.id ? "border-primary bg-primary/15" : "border-white/10 bg-white/[0.04]"
                      }`}
                    >
                      <img src={g.img} alt={g.label} className="h-28 w-28 object-contain" />
                      <span className={`text-sm font-bold ${gender === g.id ? "text-primary" : "text-white"}`}>{g.label}</span>
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="flex flex-1 flex-col justify-center py-4">
                <StepTitle title="Qual é a sua idade?" subtitle="O metabolismo muda com a idade — isto ajusta as calorias." />
                <div className="flex flex-col items-center gap-6">
                  <ValueCard value={age} unit="anos" />
                  <div className="w-full px-2">
                    <Slider value={[age]} onValueChange={(v) => setAge(v[0])} min={12} max={80} step={1}
                      className="[&_[role=slider]]:bg-primary [&_[role=slider]]:border-primary" />
                    <div className="mt-2 flex justify-between text-xs text-white/40"><span>12</span><span>80</span></div>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="flex flex-1 flex-col justify-center py-4">
                <StepTitle title="Qual é o seu peso actual?" subtitle="Seja honesto: o plano é calculado a partir daqui." />
                <div className="flex flex-col items-center gap-6">
                  <ValueCard value={weight} unit="kg" />
                  <div className="w-full px-2">
                    <Slider value={[weight]} onValueChange={(v) => setWeight(v[0])} min={30} max={200} step={1}
                      className="[&_[role=slider]]:bg-primary [&_[role=slider]]:border-primary" />
                    <div className="mt-2 flex justify-between text-xs text-white/40"><span>30 kg</span><span>200 kg</span></div>
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="flex flex-1 flex-col justify-center py-4">
                <StepTitle title="Qual é a sua altura?" subtitle="Necessária para o IMC e para o gasto energético." />
                <div className="flex flex-col items-center gap-6">
                  <ValueCard value={height} unit="cm" />
                  <div className="w-full px-2">
                    <Slider value={[height]} onValueChange={(v) => setHeight(v[0])} min={100} max={230} step={1}
                      className="[&_[role=slider]]:bg-primary [&_[role=slider]]:border-primary" />
                    <div className="mt-2 flex justify-between text-xs text-white/40"><span>100 cm</span><span>230 cm</span></div>
                  </div>
                  <p className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/70">
                    IMC actual: <strong className="text-white">{imc.toFixed(1)}</strong> · {imcLabel}
                  </p>
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="flex flex-1 flex-col justify-center py-4">
                <StepTitle title="Qual é o seu objetivo principal?" subtitle="Isto define calorias, macros e o tipo de treino." />
                <div className="space-y-3">
                  {([
                    { id: "lose" as Goal, label: "Perder gordura", desc: "Défice calórico controlado e mais cardio", emoji: "📉" },
                    { id: "maintain" as Goal, label: "Manter a forma", desc: "Equilíbrio entre treino e alimentação", emoji: "⚖️" },
                    { id: "gain" as Goal, label: "Ganhar massa muscular", desc: "Superávit moderado e força progressiva", emoji: "💪" },
                  ]).map((g) => (
                    <SelectOption key={g.id} selected={goal === g.id} label={g.label} desc={g.desc} emoji={g.emoji} onClick={() => setGoal(g.id)} />
                  ))}
                </div>
              </div>
            )}

            {step === 6 && (
              <div className="flex flex-1 flex-col justify-center py-4">
                <StepTitle
                  title={goal === "lose" ? "Qual é o seu peso-meta?" : goal === "gain" ? "Quanto quer aumentar?" : "Manutenção do peso"}
                  subtitle={goal === "maintain" ? "Vamos focar em recomposição e consistência." : "Escolha uma meta realista para o seu corpo."}
                />
                {goal !== "maintain" ? (
                  <div className="flex flex-col items-center gap-5">
                    <div className="flex items-center gap-6">
                      <div className="text-center">
                        <p className="mb-1 text-xs text-white/40">Actual</p>
                        <p className="text-2xl font-bold text-white/70">{weight} kg</p>
                      </div>
                      <span className="text-2xl text-primary">→</span>
                      <div className="text-center">
                        <p className="mb-1 text-xs text-primary">Meta</p>
                        <p className="text-4xl font-black text-primary">{targetWeight} kg</p>
                      </div>
                    </div>
                    <div className="w-full px-2">
                      <Slider
                        value={[targetWeight]}
                        onValueChange={(v) => setTargetWeight(v[0])}
                        min={goal === "lose" ? Math.max(40, weight - 50) : weight + 1}
                        max={goal === "lose" ? weight - 1 : Math.min(200, weight + 30)}
                        step={1}
                        className="[&_[role=slider]]:bg-primary [&_[role=slider]]:border-primary"
                      />
                    </div>
                    <div className="w-full rounded-2xl border border-primary/25 bg-primary/10 p-4 text-center">
                      <p className="text-sm text-white/85">
                        {kgDiff} kg em aproximadamente <strong className="text-primary">{weeksEstimate} semanas</strong>
                      </p>
                      <p className="mt-1 text-xs text-white/50">
                        {goal === "lose" ? "Ritmo seguro: ~0,5 kg/semana" : "Ritmo seguro: ~0,3 kg/semana"}
                      </p>
                      {targetImc < 18.5 && (
                        <p className="mt-2 text-xs font-semibold text-amber-300">
                          Atenção: esta meta fica abaixo do peso saudável para a sua altura.
                        </p>
                      )}
                      {weeksEstimate > 52 && (
                        <p className="mt-2 text-xs text-white/60">
                          É uma meta de longo prazo — vamos dividi-la em fases.
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-center text-sm text-white/70">
                    Vamos manter o seu peso actual ({weight} kg) e melhorar a composição corporal.
                  </div>
                )}
              </div>
            )}

            {step === 7 && (
              <div className="flex-1 py-4">
                <StepTitle title="Actividade e experiência" subtitle="Ajuda-nos a escolher volume e intensidade." />
                <p className="mb-2 text-sm font-semibold text-white/80">Quantos dias treina por semana?</p>
                <div className="mb-5 space-y-2">
                  {([
                    { id: "sedentary", label: "Sedentário", desc: "Pouco ou nenhum exercício" },
                    { id: "light", label: "Ligeiro", desc: "1–2 dias/semana" },
                    { id: "moderate", label: "Moderado", desc: "3–4 dias/semana" },
                    { id: "active", label: "Activo", desc: "5–6 dias/semana" },
                    { id: "very_active", label: "Muito activo", desc: "Todos os dias ou trabalho físico" },
                  ]).map((a) => (
                    <SelectOption key={a.id} selected={activityLevel === a.id} label={a.label} desc={a.desc} onClick={() => setActivityLevel(a.id)} />
                  ))}
                </div>
                <p className="mb-2 text-sm font-semibold text-white/80">Há quanto tempo treina?</p>
                <div className="grid grid-cols-3 gap-2">
                  {(["Nunca", "Menos de 1 ano", "Mais de 1 ano"]).map((level) => (
                    <button
                      key={level}
                      type="button"
                      aria-pressed={trainingExperience === level}
                      onClick={() => setTrainingExperience(level)}
                      className={`rounded-xl border p-3 text-xs font-bold transition-colors ${
                        trainingExperience === level ? "border-primary bg-primary/15 text-primary" : "border-white/10 bg-white/[0.04] text-white/65"
                      }`}
                    >{level}</button>
                  ))}
                </div>
              </div>
            )}

            {step === 8 && (
              <div className="flex-1 py-4">
                <StepTitle title="Saúde e limitações" subtitle="Opcional, mas fundamental para não lhe darmos exercícios errados." />
                <p className="mb-2 text-sm font-semibold text-white/80">Condições de saúde</p>
                <div className="mb-4 space-y-2">
                  {(["Hipertensão", "Diabetes", "Doença cardíaca", "Asma", "Problemas de tiróide"]).map((c) => (
                    <MultiOption key={c} selected={healthConditions.includes(c)} label={c} onClick={() => toggle(c, healthConditions, setHealthConditions)} />
                  ))}
                  <Input placeholder="Outra condição (opcional)" value={otherCondition}
                    onChange={(e) => setOtherCondition(e.target.value)}
                    className="border-white/15 bg-white/[0.04] text-white placeholder:text-white/35" />
                </div>
                <p className="mb-2 text-sm font-semibold text-white/80">Lesões ou dores</p>
                <div className="space-y-2">
                  {(["Joelhos", "Lombar", "Ombros", "Punhos", "Tornozelos"]).map((injury) => (
                    <MultiOption key={injury} selected={injuries.includes(injury)} label={injury} onClick={() => toggle(injury, injuries, setInjuries)} />
                  ))}
                  <Input placeholder="Outra lesão ou dor (opcional)" value={otherInjury}
                    onChange={(e) => setOtherInjury(e.target.value)}
                    className="border-white/15 bg-white/[0.04] text-white placeholder:text-white/35" />
                </div>
              </div>
            )}

            {step === 9 && (
              <div className="flex-1 py-4">
                <StepTitle title="Alimentação" subtitle="As suas refeições serão geradas com estas restrições." />
                <div className="mb-4 space-y-2">
                  {(["Vegetariano", "Vegano", "Intolerância à lactose", "Sem glúten", "Alergia a frutos secos", "Alergia a marisco"]).map((r) => (
                    <MultiOption key={r} selected={dietRestrictions.includes(r)} label={r} onClick={() => toggle(r, dietRestrictions, setDietRestrictions)} />
                  ))}
                  <Input placeholder="Outra restrição (opcional)" value={otherDiet}
                    onChange={(e) => setOtherDiet(e.target.value)}
                    className="border-white/15 bg-white/[0.04] text-white placeholder:text-white/35" />
                </div>
                <p className="mb-2 text-sm font-semibold text-white/80">Alimentos que não gosta</p>
                <Input placeholder="Ex.: peixe, fígado, quiabo..." value={dislikedFoods}
                  onChange={(e) => setDislikedFoods(e.target.value)}
                  className="border-white/15 bg-white/[0.04] text-white placeholder:text-white/35" />
              </div>
            )}

            {step === 10 && (
              <div className="flex-1 py-4">
                <StepTitle title="Rotina e recuperação" subtitle="Sono, stress e hidratação influenciam o resultado." />
                <p className="mb-2 text-sm font-semibold text-white/80">Horas de sono por noite</p>
                <div className="mb-4 grid grid-cols-2 gap-2">
                  {(["Menos de 5h", "5–7 horas", "7–8 horas", "Mais de 8h"]).map((s) => (
                    <button key={s} type="button" aria-pressed={sleepHours === s} onClick={() => setSleepHours(s)}
                      className={`rounded-xl border p-3 text-xs font-bold transition-colors ${
                        sleepHours === s ? "border-primary bg-primary/15 text-primary" : "border-white/10 bg-white/[0.04] text-white/65"
                      }`}>{s}</button>
                  ))}
                </div>
                <p className="mb-2 text-sm font-semibold text-white/80">Nível de stress</p>
                <div className="mb-4 grid grid-cols-2 gap-2">
                  {(["Baixo", "Moderado", "Alto", "Muito alto"]).map((s) => (
                    <button key={s} type="button" aria-pressed={stressLevel === s} onClick={() => setStressLevel(s)}
                      className={`rounded-xl border p-3 text-xs font-bold transition-colors ${
                        stressLevel === s ? "border-primary bg-primary/15 text-primary" : "border-white/10 bg-white/[0.04] text-white/65"
                      }`}>{s}</button>
                  ))}
                </div>
                <p className="mb-2 text-sm font-semibold text-white/80">Água que bebe por dia</p>
                <div className="mb-4 grid grid-cols-3 gap-2">
                  {(["Menos de 1L", "1–2L", "Mais de 2L"]).map((s) => (
                    <button key={s} type="button" aria-pressed={waterIntake === s} onClick={() => setWaterIntake(s)}
                      className={`rounded-xl border p-3 text-xs font-bold transition-colors ${
                        waterIntake === s ? "border-primary bg-primary/15 text-primary" : "border-white/10 bg-white/[0.04] text-white/65"
                      }`}>{s}</button>
                  ))}
                </div>
                <p className="mb-2 text-sm font-semibold text-white/80">Refeições por dia</p>
                <div className="grid grid-cols-4 gap-2">
                  {[3, 4, 5, 6].map((count) => (
                    <button key={count} type="button" aria-pressed={mealsPerDay === count} onClick={() => setMealsPerDay(count)}
                      className={`rounded-xl border p-3 text-sm font-black transition-colors ${
                        mealsPerDay === count ? "border-primary bg-primary/15 text-primary" : "border-white/10 bg-white/[0.04] text-white/65"
                      }`}>{count}</button>
                  ))}
                </div>
              </div>
            )}

            {step === 11 && (
              <div className="flex-1 py-4">
                <StepTitle title="Como vai treinar?" subtitle="O plano usa apenas exercícios possíveis no seu contexto." />
                <p className="mb-2 text-sm font-semibold text-white/80">Onde treina?</p>
                <div className="mb-5 grid grid-cols-2 gap-2">
                  {([
                    { id: "home", label: "Em casa", desc: "Peso corporal" },
                    { id: "gym", label: "No ginásio", desc: "Com equipamento" },
                  ]).map((place) => (
                    <button key={place.id} type="button" aria-pressed={equipment === place.id} onClick={() => setEquipment(place.id)}
                      className={`rounded-2xl border p-4 text-left transition-colors ${
                        equipment === place.id ? "border-primary bg-primary/15" : "border-white/10 bg-white/[0.04]"
                      }`}>
                      <p className={`text-sm font-bold ${equipment === place.id ? "text-primary" : "text-white"}`}>{place.label}</p>
                      <p className="text-xs text-white/45">{place.desc}</p>
                    </button>
                  ))}
                </div>
                <p className="mb-2 text-sm font-semibold text-white/80">Dias disponíveis por semana</p>
                <div className="mb-5 grid grid-cols-6 gap-1.5">
                  {[1, 2, 3, 4, 5, 6].map((day) => (
                    <button key={day} type="button" aria-pressed={trainingDays === day} onClick={() => setTrainingDays(day)}
                      className={`rounded-xl border p-3 text-sm font-black transition-colors ${
                        trainingDays === day ? "border-primary bg-primary/15 text-primary" : "border-white/10 bg-white/[0.04] text-white/65"
                      }`}>{day}</button>
                  ))}
                </div>
                <p className="mb-2 text-sm font-semibold text-white/80">Tempo por sessão</p>
                <div className="grid grid-cols-4 gap-2">
                  {[20, 30, 45, 60].map((minutes) => (
                    <button key={minutes} type="button" aria-pressed={sessionMinutes === minutes} onClick={() => setSessionMinutes(minutes)}
                      className={`rounded-xl border p-3 text-sm font-black transition-colors ${
                        sessionMinutes === minutes ? "border-primary bg-primary/15 text-primary" : "border-white/10 bg-white/[0.04] text-white/65"
                      }`}>{minutes}m</button>
                  ))}
                </div>
              </div>
            )}

            {step === 12 && (
              <div className="flex-1 py-4">
                <div className="mb-5 text-center">
                  <Sparkles className="mx-auto mb-3 h-10 w-10 text-primary" />
                  <h1 className="mb-1 text-2xl font-black">O seu ponto de partida</h1>
                  <p className="text-sm text-white/55">Valores calculados com os seus dados reais.</p>
                </div>

                <div className="mb-4 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-primary/30 bg-primary/10 p-4 text-center">
                    <p className="mb-1 text-[11px] uppercase tracking-wider text-white/50">Calorias/dia</p>
                    <p className="text-3xl font-black text-primary">{calories}</p>
                    <p className="mt-1 text-[11px] text-white/45">Gasto estimado: {Math.round(tdee)} kcal</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-center">
                    <p className="mb-1 text-[11px] uppercase tracking-wider text-white/50">Água/dia</p>
                    <p className="text-3xl font-black text-white">{(waterGoal / 1000).toFixed(1)}L</p>
                    <p className="mt-1 text-[11px] text-white/45">Meta de hidratação</p>
                  </div>
                </div>

                <div className="mb-4 grid grid-cols-3 gap-2">
                  {([
                    { label: "Proteína", value: `${protein}g` },
                    { label: "Carbs", value: `${carbs}g` },
                    { label: "Gordura", value: `${fat}g` },
                  ]).map((macro) => (
                    <div key={macro.label} className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-center">
                      <p className="text-[10px] uppercase tracking-wider text-white/45">{macro.label}</p>
                      <p className="text-xl font-black text-white">{macro.value}</p>
                    </div>
                  ))}
                </div>

                <div className="mb-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-xs text-white/70">
                  <h2 className="mb-2 text-sm font-bold text-white">Resumo das respostas</h2>
                  <p>Objetivo: <strong>{goal === "lose" ? "Perder gordura" : goal === "gain" ? "Ganhar massa" : "Manter forma"}</strong> · Peso-meta: <strong>{targetWeight} kg</strong></p>
                  <p className="mt-1">Treino: {equipment === "gym" ? "Ginásio" : "Casa"} · {trainingDays} dias/semana · {sessionMinutes} min</p>
                  <p className="mt-1">Refeições: {mealsPerDay}/dia · Sono: {sleepHours} · Stress: {stressLevel}</p>
                  <p className="mt-1">Saúde: {[...healthConditions, otherCondition.trim()].filter(Boolean).join(", ") || "Sem condições indicadas"}</p>
                  <p className="mt-1">Lesões: {[...injuries, otherInjury.trim()].filter(Boolean).join(", ") || "Nenhuma indicada"}</p>
                  <p className="mt-1">Restrições: {[...dietRestrictions, otherDiet.trim(), dislikedFoods.trim()].filter(Boolean).join(", ") || "Nenhuma indicada"}</p>
                </div>

                {safetyNotes.length > 0 && (
                  <div className="mb-4 flex gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4">
                    <ShieldAlert className="h-5 w-5 shrink-0 text-amber-300" />
                    <p className="text-xs leading-relaxed text-amber-100">
                      Registámos as suas condições/lesões. O plano evita movimentos de risco, mas deve validar o treino com um profissional de saúde.
                    </p>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom button */}
      <div className="relative z-10 shrink-0 px-5 pt-2" style={{ paddingBottom: "calc(1.25rem + env(safe-area-inset-bottom))" }}>
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={step === TOTAL_STEPS ? handleSubmit : goNext}
          disabled={!isStepValid() || loading}
          className={`flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl py-4 text-[17px] font-extrabold transition-colors ${
            isStepValid() && !loading
              ? "bg-primary text-white"
              : "cursor-not-allowed bg-white/10 text-white/30"
          }`}
        >
          {loading ? "A guardar..." : step === TOTAL_STEPS ? "Criar o meu plano" : "Continuar"}
          {!loading && step < TOTAL_STEPS && <ChevronRight className="h-5 w-5" />}
        </motion.button>
      </div>
    </div>
  );
};

export default Anamnesis;
