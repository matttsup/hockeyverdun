import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { EventCard } from "@/components/events/EventCard";
import { getActiveTeam } from "@/lib/active-team";

export default async function CoachResultsPage() {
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

  const { data: matches } = await supabase
    .from("events")
    .select("*")
    .eq("team_id", team.id)
    .eq("type", "match")
    .lt("event_date", new Date().toISOString().split("T")[0])
    .order("event_date", { ascending: false });

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-hockey-blue">
        Résultats des matchs - {team.name}
      </h1>

      {!matches?.length ? (
        <p className="rounded-lg bg-white p-6 text-gray-500">
          Aucun match passé. Les résultats peuvent être édités depuis la page
          de chaque match.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((match) => (
            <EventCard key={match.id} event={match} teamId={team.id} isCoach />
          ))}
        </div>
      )}

      <p className="text-sm text-gray-600">
        Pour modifier un résultat, cliquez sur le match puis sur &quot;Modifier&quot;.
      </p>
    </div>
  );
}
