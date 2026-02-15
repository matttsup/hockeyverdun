"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

type AttendanceStatus = "present" | "absent" | "uncertain";

interface EventWithCoachAttendance {
  id: string;
  event_date: string;
  start_time: string;
  end_time: string;
  type: string;
  opponents?: string | null;
  arena?: string | null;
  jersey_color?: string | null;
  coach_attendance?: { id: string; status: AttendanceStatus } | null;
}

const statusLabels: Record<AttendanceStatus, string> = {
  present: "Présent",
  absent: "Absent",
  uncertain: "Incertain",
};

interface CoachPresenceTableProps {
  events: EventWithCoachAttendance[];
  coachId: string;
}

export function CoachPresenceTable({ events, coachId }: CoachPresenceTableProps) {
  const router = useRouter();
  const [updating, setUpdating] = useState<string | null>(null);

  async function updateAttendance(eventId: string, status: AttendanceStatus) {
    setUpdating(eventId);
    const supabase = createClient();
    const event = events.find((e) => e.id === eventId);
    const coachAtt = event?.coach_attendance;

    if (coachAtt) {
      await supabase
        .from("coach_attendances")
        .update({ status })
        .eq("id", coachAtt.id);
    } else {
      await supabase.from("coach_attendances").insert({
        event_id: eventId,
        coach_id: coachId,
        status,
      });
    }
    setUpdating(null);
    router.refresh();
  }

  if (events.length === 0) return null;

  return (
    <div className="overflow-x-auto rounded-lg bg-white shadow">
      <table className="min-w-full divide-y divide-gray-200">
        <thead>
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
              Événement
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
              Date
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
              Heure
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
              Lieu
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
              Chandail
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
              Ma présence
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {events.map((event) => {
            const label =
              event.type === "match"
                ? `Match${event.opponents ? ` vs ${event.opponents}` : ""}`
                : "Pratique";
            const dateStr = new Date(event.event_date + "T00:00:00").toLocaleDateString(
              "fr-CA",
              { weekday: "short", day: "numeric", month: "short" }
            );
            const timeStr = `${event.start_time?.slice(0, 5) ?? ""} - ${event.end_time?.slice(0, 5) ?? ""}`;
            const status = event.coach_attendance?.status;
            const jerseyLabel =
              event.jersey_color === "light"
                ? "Pâle"
                : event.jersey_color === "dark"
                  ? "Foncé"
                  : "-";

            return (
              <tr key={event.id}>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  {label}
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">{dateStr}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{timeStr}</td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  {event.arena ?? "-"}
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  {event.type === "match" ? jerseyLabel : "-"}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    {(["present", "absent", "uncertain"] as const).map((s) => (
                      <button
                        key={s}
                        onClick={() => updateAttendance(event.id, s)}
                        disabled={updating === event.id}
                        className={`rounded px-3 py-1 text-xs font-medium transition ${
                          status === s
                            ? "bg-hockey-blue text-white"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        } disabled:opacity-50`}
                      >
                        {statusLabels[s]}
                      </button>
                    ))}
                  </div>
                  {!status && (
                    <span className="ml-1 text-xs text-gray-400">Non indiqué</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/coach/events/${event.id}`}
                    className="text-sm text-hockey-blue hover:underline"
                  >
                    Détails
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
