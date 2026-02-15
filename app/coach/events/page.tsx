import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { EventCard } from "@/components/events/EventCard";
import { CoachPresenceTable } from "@/components/attendance/CoachPresenceTable";
import { getActiveTeam } from "@/lib/active-team";

export default async function CoachEventsPage() {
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

  const { data: events } = await supabase
    .from("events")
    .select("*, coach_attendances(id, status, coach_id)")
    .eq("team_id", team.id)
    .order("event_date", { ascending: false })
    .order("start_time", { ascending: false });

  const today = new Date().toISOString().split("T")[0];
  const upcoming = events?.filter((e) => e.event_date >= today) ?? [];
  const past = events?.filter((e) => e.event_date < today) ?? [];

  const upcomingWithCoachAttendance = upcoming.map((e) => {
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
        <h1 className="text-2xl font-bold text-hockey-blue">
          Événements - {team.name}
        </h1>
        <Link
          href="/coach/events/new"
          className="rounded-lg bg-hockey-blue px-4 py-2 text-sm font-medium text-white transition hover:bg-hockey-blue/90"
        >
          Ajouter un événement
        </Link>
      </div>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-800">À venir</h2>
        {upcoming.length === 0 ? (
          <p className="rounded-lg bg-white p-6 text-gray-500">
            Aucun événement à venir.
          </p>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {upcoming.map((event) => (
                <EventCard key={event.id} event={event} teamId={team.id} isCoach />
              ))}
            </div>
            <div className="mt-6">
              <h3 className="mb-3 font-medium text-gray-800">
                Ma présence aux événements
              </h3>
              <CoachPresenceTable
                events={upcomingWithCoachAttendance}
                coachId={coach.id}
              />
            </div>
          </>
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
              <EventCard key={event.id} event={event} teamId={team.id} isCoach />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
