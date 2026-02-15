import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { AttendanceTable } from "@/components/attendance/AttendanceTable";

export default async function ParentEventDetailPage({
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

  const { data: parent } = await supabase
    .from("parents")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!parent) return null;

  const { data: myPlayers } = await supabase
    .from("players")
    .select("id, team_id")
    .or(`parent_id.eq.${parent.id},parent2_id.eq.${parent.id}`);

  const myPlayerIds = myPlayers?.map((p) => p.id) ?? [];
  const teamIds = Array.from(new Set(myPlayers?.map((p) => p.team_id) ?? []));

  if (teamIds.length === 0) notFound();

  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .in("team_id", teamIds)
    .single();

  if (!event) notFound();

  const { data: team } = await supabase
    .from("teams")
    .select("id")
    .eq("id", event.team_id)
    .single();

  if (!team) notFound();

  const { data: players } = await supabase
    .from("players")
    .select("id, name, jersey_number, parent_id")
    .eq("team_id", team.id)
    .order("name");

  const { data: attendances } = await supabase
    .from("attendances")
    .select("*, player:players(id, name)")
    .eq("event_id", id);

  return (
    <div className="space-y-8">
      <Link
        href="/parent/events"
        className="inline-block text-sm text-hockey-blue hover:underline"
      >
        ← Retour aux événements
      </Link>

      <h1 className="text-2xl font-bold text-hockey-blue">
        {event.type === "match" ? "Match" : "Pratique"}{" "}
        {event.opponents && `vs ${event.opponents}`}
      </h1>

      <div className="rounded-lg bg-white p-4 shadow">
        <p className="text-sm text-gray-600">
          {new Date(event.event_date + "T00:00:00").toLocaleDateString("fr-CA", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}{" "}
          - {event.start_time?.slice(0, 5)} à {event.end_time?.slice(0, 5)}
        </p>
        <p className="text-sm text-gray-600">{event.arena}</p>
        {event.type === "match" && event.jersey_color && (
          <p className="text-sm text-gray-600">
            Chandail {event.jersey_color === "light" ? "pâle" : "foncé"}
          </p>
        )}
      </div>

      <AttendanceTable
        event={event}
        players={players ?? []}
        attendances={attendances ?? []}
        parentId={parent.id}
        myPlayerIds={myPlayerIds}
      />
    </div>
  );
}
