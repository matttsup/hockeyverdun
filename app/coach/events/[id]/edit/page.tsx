import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { EventForm } from "@/components/forms/EventForm";
import { DeleteEventButton } from "@/components/events/DeleteEventButton";
import { getActiveTeam } from "@/lib/active-team";

export default async function EditEventPage({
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

  return (
    <div className="max-w-2xl">
      <Link
        href={`/coach/events/${id}`}
        className="mb-4 inline-block text-sm text-hockey-blue hover:underline"
      >
        ← Retour à l&apos;événement
      </Link>
      <h1 className="mb-6 text-2xl font-bold text-hockey-blue">
        Modifier l&apos;événement
      </h1>
      <EventForm teamId={team.id} event={event} />
      <div className="mt-8 border-t border-gray-200 pt-6">
        <p className="mb-2 text-sm text-gray-600">
          Pour supprimer définitivement cet événement :
        </p>
        <DeleteEventButton
          eventId={id}
          eventLabel={`${event.type === "match" ? "Match" : "Pratique"} ${
            event.opponents ? `vs ${event.opponents}` : ""
          } - ${event.event_date}`}
          variant="link"
        />
      </div>
    </div>
  );
}
