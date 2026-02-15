"use client";

import Link from "next/link";
import { DeleteEventButton } from "./DeleteEventButton";

interface EventCardProps {
  event: {
    id: string;
    event_date: string;
    start_time: string;
    end_time: string;
    arena: string;
    type: string;
    opponents?: string | null;
    jersey_color?: string | null;
    home_score?: number | null;
    away_score?: number | null;
  };
  teamId: string;
  isCoach?: boolean;
}

export function EventCard({ event, teamId, isCoach }: EventCardProps) {
  const basePath = isCoach ? "/coach" : "/parent";
  const date = new Date(event.event_date + "T00:00:00");
  const dateStr = date.toLocaleDateString("fr-CA", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const timeStr = `${event.start_time.slice(0, 5)} - ${event.end_time.slice(0, 5)}`;
  const isMatch = event.type === "match";
  const isPast =
    new Date(event.event_date + "T" + event.end_time) < new Date();
  const eventLabel = `${event.type === "match" ? "Match" : "Pratique"} ${
    event.opponents ? `vs ${event.opponents}` : ""
  } - ${event.event_date}`;

  return (
    <div className="flex flex-col rounded-lg bg-white p-4 shadow transition hover:shadow-md">
      <Link
        href={`${basePath}/events/${event.id}`}
        className="block flex-1"
      >
      <div className="flex items-start justify-between">
        <div>
          <span
            className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${
              isMatch ? "bg-hockey-red/20 text-hockey-red" : "bg-gray-100 text-gray-700"
            }`}
          >
            {isMatch ? "Match" : "Pratique"}
          </span>
          {isMatch && event.opponents && (
            <p className="mt-1 text-sm font-medium text-gray-800">
              vs {event.opponents}
            </p>
          )}
        </div>
        {isMatch && isPast && event.home_score != null && event.away_score != null && (
          <span className="text-lg font-bold text-hockey-blue">
            {event.home_score} - {event.away_score}
          </span>
        )}
      </div>
      <p className="mt-2 text-sm text-gray-600">{dateStr}</p>
      <p className="text-sm text-gray-600">{timeStr}</p>
      <p className="mt-1 text-sm text-gray-500">{event.arena}</p>
      {isMatch && event.jersey_color && (
        <p className="mt-1 text-xs text-gray-500">
          Chandail {event.jersey_color === "light" ? "pâle" : "foncé"}
        </p>
      )}
      </Link>
      {isCoach && (
        <div className="mt-3 flex gap-2 border-t border-gray-100 pt-3">
          <Link
            href={`/coach/events/${event.id}/edit`}
            onClick={(e) => e.stopPropagation()}
            className="text-sm text-hockey-blue hover:underline"
          >
            Modifier
          </Link>
          <DeleteEventButton
            eventId={event.id}
            eventLabel={eventLabel}
            variant="link"
          />
        </div>
      )}
    </div>
  );
}
