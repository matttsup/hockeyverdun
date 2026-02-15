import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { SetupCoachForm } from "./SetupCoachForm";

export default async function SetupCoachPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("user_id", user.id)
    .single();

  if (profile?.role !== "coach") redirect("/parent/dashboard");

  const { data: coach } = await supabase
    .from("coaches")
    .select("id")
    .eq("user_id", user.id)
    .single();

  const { data: teams } = await supabase
    .from("teams")
    .select("id")
    .eq("coach_id", coach?.id ?? "")
    .limit(1);

  if (coach && teams && teams.length > 0) redirect("/coach/dashboard");

  return (
    <div className="mx-auto max-w-md space-y-6 rounded-lg bg-white p-8 shadow">
      <h1 className="text-2xl font-bold text-hockey-blue">
        Configuration du coach
      </h1>
      <p className="text-gray-600">
        {coach
          ? "Vous n&apos;avez pas encore d&apos;équipe. Cliquez ci-dessous pour en créer une."
          : "Votre profil coach n&apos;est pas encore configuré. Cliquez sur le bouton ci-dessous pour créer votre équipe."}
      </p>
      <SetupCoachForm />
    </div>
  );
}
