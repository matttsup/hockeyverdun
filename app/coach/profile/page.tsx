import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { CoachProfileForm } from "./CoachProfileForm";

export default async function CoachProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, name")
    .eq("user_id", user.id)
    .single();

  if (!profile || profile.role !== "coach") redirect("/parent/dashboard");

  const { data: coach } = await supabase
    .from("coaches")
    .select("id, name")
    .eq("user_id", user.id)
    .single();

  if (!coach) redirect("/coach/setup");

  return (
    <div className="space-y-6">
      <Link
        href="/coach/dashboard"
        className="inline-block text-sm text-hockey-blue hover:underline"
      >
        ← Retour au tableau de bord
      </Link>
      <h1 className="text-2xl font-bold text-hockey-blue">Mon profil</h1>
      <CoachProfileForm
        coachId={coach.id}
        initialName={coach.name}
        profileName={profile.name}
      />
    </div>
  );
}
