import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { AttendanceTable } from "@/components/attendance/AttendanceTable";
import { DeleteEventButton } from "@/components/events/DeleteEventButton";
import { getActiveTeam } from "@/lib/active-team";

export default async function CoachEventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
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

  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .eq("team_id", team.id)
    .single();

  if (!event) notFound();

  const { data: players } = await supabase
    .from("players")
    .select("id, name, jersey_number, parent_id")
    .eq("team_id", team.id)
    .order("name");

  const { data: attendances } = await supabase
    .from("attendances")
    .select("*, player:players(id, name)")
    .eq("event_id", id);

  const { data: coachAttendance } = await supabase
    .from("coach_attendances")
    .select("id, status")
    .eq("event_id", id)
    .eq("coach_id", coach.id)
    .maybeSingle();

  return (
    <div className="space-y-8">
      <Link
        href="/coach/events"
        className="inline-block text-sm text-hockey-blue hover:underline"
      >
        ← Retour aux événements
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-hockey-blue">
          {event.type === "match" ? "Match" : "Pratique"}{" "}
          {event.opponents && `vs ${event.opponents}`}
        </h1>
        <div className="flex gap-2">
          <Link
            href={`/coach/events/${id}/edit`}
            className="rounded-lg border border-hockey-blue px-4 py-2 text-sm font-medium text-hockey-blue transition hover:bg-hockey-blue/5"
          >
            Modifier
          </Link>
          <DeleteEventButton
            eventId={id}
            eventLabel={`${event.type === "match" ? "Match" : "Pratique"} ${
              event.opponents ? `vs ${event.opponents}` : ""
            } - ${event.event_date}`}
          />
        </div>
      </div>

      <section className="rounded-lg bg-white p-6 shadow">
        <h2 className="mb-6 text-lg font-semibold text-gray-800">
          Présences
        </h2>
        <AttendanceTable
          event={event}
          players={players ?? []}
          attendances={attendances ?? []}
          coachAttendance={coachAttendance}
          coachId={coach.id}
          isCoach={true}
        />
      </section>
    </div>
  );
}
