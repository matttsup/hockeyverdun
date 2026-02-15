import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { CreateTeamForm } from "@/components/coach/CreateTeamForm";

export default async function NewTeamPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: coach } = await supabase
    .from("coaches")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!coach) redirect("/coach/setup");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-hockey-blue">
        Créer une équipe
      </h1>
      <CreateTeamForm coachId={coach.id} />
    </div>
  );
}
