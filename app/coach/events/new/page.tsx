import { EventForm } from "@/components/forms/EventForm";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { getActiveTeam } from "@/lib/active-team";

export default async function NewEventPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: coach } = await supabase
    .from("coaches")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!coach) return null;

  const { team } = await getActiveTeam(supabase, coach.id);

  if (!team) return null;

  return (
    <div className="max-w-2xl">
      <Link
        href="/coach/events"
        className="mb-4 inline-block text-sm text-hockey-blue hover:underline"
      >
        ← Retour aux événements
      </Link>
      <h1 className="mb-6 text-2xl font-bold text-hockey-blue">
        Nouvel événement
      </h1>
      <EventForm teamId={team.id} />
    </div>
  );
}
