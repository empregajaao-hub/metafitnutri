import { deleteDoc, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { firebaseAuth, firestore } from "@/integrations/firebase/client";
import { supabase } from "@/integrations/supabase/client";

export interface AnamnesisData {
  gender: "feminino" | "masculino" | null;
  age: number;
  weight: number;
  height: number;
  goal: "lose" | "maintain" | "gain" | null;
  targetWeight: number;
  activityLevel: string;
  trainingExperience: string;
  equipment: string;
  trainingDays: number;
  sessionMinutes: number;
  healthConditions: string[];
  otherCondition: string;
  injuries: string[];
  otherInjury: string;
  dietRestrictions: string[];
  otherDiet: string;
  dislikedFoods: string;
  sleepHours: string;
  stressLevel: string;
  mealsPerDay: number;
  waterIntake: string;
  referralSource: string;
  referralDetail: string;
}

export const saveAnamnesisDraft = async (data: AnamnesisData & { step: number }) => {
  const user = firebaseAuth.currentUser;
  if (!user) return;
  await setDoc(doc(firestore, "anamnesisDrafts", user.uid), {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

export const completeAnamnesis = async (data: AnamnesisData) => {
  const firebaseUser = firebaseAuth.currentUser;
  const { data: { user: supabaseUser } } = await supabase.auth.getUser();
  if (!firebaseUser && !supabaseUser) throw new Error("Não autenticado");

  if (firebaseUser) {
    await setDoc(doc(firestore, "profiles", firebaseUser.uid), {
      ...data,
      goal: data.goal || "maintain",
      activityLevel: data.activityLevel || "moderate",
      anamnesisCompletedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }, { merge: true });
    await deleteDoc(doc(firestore, "anamnesisDrafts", firebaseUser.uid));
  }

  if (supabaseUser) {
    // Campos básicos continuam a alimentar as páginas existentes.
    const { error: profileError } = await supabase.from("profiles").update({
      Idade: data.age,
      peso: data.weight,
      Altura: data.height,
      Objetivo: data.goal || "maintain",
      "Nivel de Atividade": data.activityLevel || "moderate",
      gender: data.gender,
      peso_meta: data.targetWeight,
    }).eq("id", supabaseUser.id);
    if (profileError) throw profileError;

    // Resposta completa preservada para os geradores de planos.
    const { error: anamnesisError } = await supabase.from("profiles").update({
      anamnesis_data: {
        ...data,
        completedAt: new Date().toISOString(),
      },
      updated_at: new Date().toISOString(),
    }).eq("id", supabaseUser.id);
    if (anamnesisError) throw anamnesisError;
  }

  return firebaseUser ? "firebase" : "supabase";
};
