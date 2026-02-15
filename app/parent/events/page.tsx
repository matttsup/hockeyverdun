import { createClient } from "@/lib/supabase/server";
import { EventCard } from "@/components/events/EventCard";

export default async function ParentEventsPage() {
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
    .select("id, team_id")
    .or(`parent_id.eq.${parent.id},parent2_id.eq.${parent.id}`);

  const teamIds = Array.from(new Set(players?.map((p) => p.team_id) ?? []));
  if (teamIds.length === 0) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-hockey-blue">Événements</h1>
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

  const { data: events } = await supabase
    .from("events")
    .select("*")
    .eq("team_id", team.id)
    .order("event_date", { ascending: false })
    .order("start_time", { ascending: false });

  const today = new Date().toISOString().split("T")[0];
  const upcoming = events?.filter((e) => e.event_date >= today) ?? [];
  const past = events?.filter((e) => e.event_date < today) ?? [];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-hockey-blue">
        Événements - {team.name}
      </h1>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-800">À venir</h2>
        {upcoming.length === 0 ? (
          <p className="rounded-lg bg-white p-6 text-gray-500">
            Aucun événement à venir.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                teamId={team.id}
                isCoach={false}
              />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-800">Passés</h2>
        {past.length === 0 ? (
          <p className="rounded-lg bg-white p-6 text-gray-500">
            Aucun événement passé.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {past.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                teamId={team.id}
                isCoach={false}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
