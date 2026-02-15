import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { EventCard } from "@/components/events/EventCard";
import { EditTeamName } from "@/components/forms/EditTeamName";
import { CoachPresenceTable } from "@/components/attendance/CoachPresenceTable";
import { getActiveTeam } from "@/lib/active-team";

export default async function CoachDashboardPage() {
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

  if (!coach) {
    redirect("/coach/setup");
  }

  const { team, teams } = await getActiveTeam(supabase, coach.id);

  if (!team) {
    redirect("/coach/setup");
  }

  const hasMultipleTeams = teams.length > 1;

  const { data: events } = await supabase
    .from("events")
    .select("*, coach_attendances(id, status, coach_id)")
    .eq("team_id", team.id)
    .order("event_date", { ascending: true })
    .order("start_time", { ascending: true })
    .limit(10);

  const today = new Date().toISOString().split("T")[0];
  const upcomingEvents = events?.filter((e) => e.event_date >= today) ?? [];
  const pastEvents = events?.filter((e) => e.event_date < today) ?? [];

  const { count: playersCount } = await supabase
    .from("players")
    .select("*", { count: "exact", head: true })
    .eq("team_id", team.id);

  const upcomingWithCoachAttendance = upcomingEvents.map((e) => {
    const attendances = (e as { coach_attendances?: { id: string; status: string; coach_id: string }[] }).coach_attendances ?? [];
    const mine = attendances.find((a) => a.coach_id === coach.id);
    return {
      ...e,
      coach_attendance: mine ? { id: mine.id, status: mine.status as "present" | "absent" | "uncertain" } : null,
    };
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-hockey-blue">
            Tableau de bord - <EditTeamName teamId={team.id} initialName={team.name} />
          </h1>
          {hasMultipleTeams && (
            <p className="mt-1 text-sm text-gray-500">
              Affichage de l&apos;équipe 1 sur {teams!.length}.{" "}
              <Link href="/coach/teams" className="text-hockey-blue hover:underline">
                Gérer les équipes
              </Link>
            </p>
          )}
        </div>
        <div className="flex gap-3">
          <Link
            href="/coach/teams"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Équipes
          </Link>
          <Link
            href="/coach/players"
            className="rounded-lg border border-hockey-blue px-4 py-2 text-sm font-medium text-hockey-blue transition hover:bg-hockey-blue/5"
          >
            Gérer les joueurs
          </Link>
          <Link
            href="/coach/events/new"
            className="rounded-lg bg-hockey-blue px-4 py-2 text-sm font-medium text-white transition hover:bg-hockey-blue/90"
          >
            Ajouter un événement
          </Link>
        </div>
      </div>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          Ma présence aux prochains événements
        </h2>
        {upcomingWithCoachAttendance.length === 0 ? (
          <p className="rounded-lg bg-white p-6 text-gray-500">
            Aucun événement à venir pour indiquer votre présence.{" "}
            <Link href="/coach/events/new" className="text-hockey-blue hover:underline">
              Ajouter un événement
            </Link>
          </p>
        ) : (
          <CoachPresenceTable
            events={upcomingWithCoachAttendance}
            coachId={coach.id}
          />
        )}
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          Joueurs
        </h2>
        <div className="mb-4 rounded-lg bg-white p-4 shadow">
          <p className="text-sm text-gray-600">
            <span className="font-medium text-gray-900">{playersCount ?? 0}</span>{" "}
            joueur{playersCount !== 1 ? "s" : ""} dans l&apos;équipe
          </p>
          <Link
            href="/coach/players"
            className="mt-2 inline-block text-sm text-hockey-blue hover:underline"
          >
            Gérer les joueurs →
          </Link>
        </div>
      </section>

      {pastEvents.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-semibold text-gray-800">
            Événements passés
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pastEvents.slice(0, 6).map((event) => (
              <EventCard key={event.id} event={event} teamId={team.id} isCoach />
            ))}
          </div>
          <Link
            href="/coach/events"
            className="mt-4 inline-block text-sm text-hockey-blue hover:underline"
          >
            Voir tous les événements
          </Link>
        </section>
      )}
    </div>
  );
}
