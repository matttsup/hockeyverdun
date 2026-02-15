import { createClient } from "@/lib/supabase/server";
import { EventCard } from "@/components/events/EventCard";

export default async function ParentResultsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: parent } = await supabase
    .from("parents")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!parent) return null;

  const { data: players } = await supabase
    .from("players")
    .select("team_id")
    .or(`parent_id.eq.${parent.id},parent2_id.eq.${parent.id}`);

  const teamIds = Array.from(new Set(players?.map((p) => p.team_id) ?? []));
  if (teamIds.length === 0) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-hockey-blue">
          Résultats des matchs
        </h1>
        <p className="mt-4 rounded-lg bg-white p-6 text-gray-500">
          Aucun joueur associé à votre compte.
        </p>
      </div>
    );
  }

  const { data: team } = await supabase
    .from("teams")
    .select("id, name")
    .eq("id", teamIds[0])
    .single();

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
          Aucun match passé.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((match) => (
            <EventCard
              key={match.id}
              event={match}
              teamId={team.id}
              isCoach={false}
            />
          ))}
        </div>
      )}
    </div>
  );
}
