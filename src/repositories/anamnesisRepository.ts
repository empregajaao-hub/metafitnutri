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
  healthConditions: string[];
  otherCondition: string;
  dietRestrictions: string[];
  otherDiet: string;
  sleepHours: string;
  stressLevel: string;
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
      gender: data.gender,
      age: data.age,
      weight: data.weight,
      height: data.height,
      goal: data.goal || "maintain",
      targetWeight: data.targetWeight,
      activityLevel: data.activityLevel || "moderate",
      healthConditions: data.healthConditions,
      otherCondition: data.otherCondition.trim(),
      dietRestrictions: data.dietRestrictions,
      otherDiet: data.otherDiet.trim(),
      sleepHours: data.sleepHours,
      stressLevel: data.stressLevel,
      referralSource: data.referralSource,
      referralDetail: data.referralDetail.trim(),
      anamnesisCompletedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }, { merge: true });
    await deleteDoc(doc(firestore, "anamnesisDrafts", firebaseUser.uid));
  }

  if (supabaseUser) {
    const { error } = await supabase.from("profiles").update({
      Idade: data.age,
      peso: data.weight,
      Altura: data.height,
      Objetivo: data.goal || "maintain",
      "Nivel de Atividade": data.activityLevel || "moderate",
      gender: data.gender,
    }).eq("id", supabaseUser.id);
    if (error) throw error;
  }

  return firebaseUser ? "firebase" : "supabase";
};
