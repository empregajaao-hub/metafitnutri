import { supabase } from "@/integrations/supabase/client";

export const getMealImagePath = (value: string) => {
  try {
    const path = value.startsWith("http")
      ? new URL(value).pathname.split("/meal-images/")[1]
      : value;
    return path ? decodeURIComponent(path) : null;
  } catch {
    return null;
  }
};

export const getSignedMealImageUrl = async (value: string | null) => {
  if (!value) return null;

  const path = getMealImagePath(value);
  if (!path) return null;

  const { data, error } = await supabase.storage
    .from("meal-images")
    .createSignedUrl(path, 60 * 60);

  return error ? null : data.signedUrl;
};

export const removeMealImage = async (value: string | null) => {
  if (!value) return { error: null };
  const path = getMealImagePath(value);
  if (!path) return { error: null };
  return supabase.storage.from("meal-images").remove([path]);
};
