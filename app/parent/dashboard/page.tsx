import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { PlayerPresenceTable } from "@/components/attendance/PlayerPresenceTable";
import { PlayerStatsCard } from "@/components/attendance/PlayerStatsCard";

export default async function ParentDashboardPage() {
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

  if (!parent) redirect("/complete-profile");

  const { data: players } = await supabase
    .from("players")
    .select("id, name, team_id")
    .or(`parent_id.eq.${parent.id},parent2_id.eq.${parent.id}`);

  const teamIds = Array.from(new Set(players?.map((p) => p.team_id) ?? []));
  if (teamIds.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-hockey-blue">
          Tableau de bord
        </h1>
        <p className="rounded-lg bg-white p-6 text-gray-500">
          Aucun joueur associé à votre compte. Contactez le coach pour qu&apos;il
          ajoute vos enfants à l&apos;équipe.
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

  const myPlayerIds = players?.map((p) => p.id) ?? [];

  const { data: events } = await supabase
    .from("events")
    .select("*")
    .eq("team_id", team.id)
    .order("event_date", { ascending: true })
    .order("start_time", { ascending: true })
    .limit(10);

  const today = new Date().toISOString().split("T")[0];
  const upcomingEvents = events?.filter((e) => e.event_date >= today) ?? [];

  const { data: attendances } =
    myPlayerIds.length > 0
      ? await supabase
          .from("attendances")
          .select("id, event_id, player_id, status")
          .in("player_id", myPlayerIds)
      : { data: [] };

  const upcomingAttendances =
    attendances?.filter((a) =>
      upcomingEvents.some((e) => e.id === a.event_id)
    ) ?? [];

  const playerStats = (players ?? []).map((p) => {
    const playerAtts = attendances?.filter((a) => a.player_id === p.id) ?? [];
    return {
      playerId: p.id,
      playerName: p.name,
      present: playerAtts.filter((a) => a.status === "present").length,
      absent: playerAtts.filter((a) => a.status === "absent").length,
      uncertain: playerAtts.filter((a) => a.status === "uncertain").length,
    };
  });

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-hockey-blue">
        Tableau de bord - {team.name}
      </h1>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          Présence des joueurs aux prochains événements
        </h2>
        {upcomingEvents.length === 0 ? (
          <p className="rounded-lg bg-white p-6 text-gray-500">
            Aucun événement à venir pour indiquer la présence.
          </p>
        ) : (
          <PlayerPresenceTable
            events={upcomingEvents}
            players={players ?? []}
            attendances={upcomingAttendances}
            parentId={parent.id}
          />
        )}
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          Statistiques de présence
        </h2>
        <PlayerStatsCard stats={playerStats} />
      </section>

      <div className="flex gap-3">
        <Link
          href="/parent/events"
          className="rounded-lg bg-hockey-blue px-4 py-2 text-sm font-medium text-white transition hover:bg-hockey-blue/90"
        >
          Voir tous les événements
        </Link>
        <Link
          href="/parent/results"
          className="rounded-lg border border-hockey-blue px-4 py-2 text-sm font-medium text-hockey-blue transition hover:bg-hockey-blue/5"
        >
          Résultats des matchs
        </Link>
      </div>
    </div>
  );
}
