"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function setupCoach() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Non connecté" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, name")
    .eq("user_id", user.id)
    .single();

  if (profile?.role !== "coach") return { error: "Rôle non coach" };

  let { data: coach } = await supabase
    .from("coaches")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!coach) {
    const { data: newCoach, error: coachError } = await supabase
      .from("coaches")
      .insert({ user_id: user.id, name: profile.name || "Coach" })
      .select("id")
      .single();

    if (coachError) return { error: coachError.message };
    coach = newCoach;
  }

  const { data: team } = await supabase
    .from("teams")
    .select("id")
    .eq("coach_id", coach!.id)
    .single();

  if (!team) {
    const { error: teamError } = await supabase
      .from("teams")
      .insert({ coach_id: coach!.id, name: "Mon équipe" });

    if (teamError) return { error: teamError.message };
  }

  revalidatePath("/coach/dashboard");
  revalidatePath("/coach/setup");
  return { success: true };
}
