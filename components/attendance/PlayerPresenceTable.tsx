"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

type AttendanceStatus = "present" | "absent" | "uncertain";

interface EventInfo {
  id: string;
  event_date: string;
  start_time: string;
  end_time: string;
  type: string;
  opponents?: string | null;
  arena?: string | null;
  jersey_color?: string | null;
}

interface PlayerInfo {
  id: string;
  name: string;
}

interface AttendanceInfo {
  player_id: string;
  event_id: string;
  id: string;
  status: AttendanceStatus;
}

const statusLabels: Record<AttendanceStatus, string> = {
  present: "Présent",
  absent: "Absent",
  uncertain: "Incertain",
};

interface PlayerPresenceTableProps {
  events: EventInfo[];
  players: PlayerInfo[];
  attendances: AttendanceInfo[];
  parentId: string;
}

export function PlayerPresenceTable({
  events,
  players,
  attendances,
  parentId,
}: PlayerPresenceTableProps) {
  const router = useRouter();
  const [updating, setUpdating] = useState<string | null>(null);

  const attendanceMap = new Map<string, AttendanceInfo>();
  for (const a of attendances) {
    attendanceMap.set(`${a.event_id}-${a.player_id}`, a);
  }

  async function updateAttendance(
    eventId: string,
    playerId: string,
    status: AttendanceStatus
  ) {
    const key = `${eventId}-${playerId}`;
    setUpdating(key);
    const supabase = createClient();
    const existing = attendanceMap.get(key);

    if (existing) {
      await supabase.from("attendances").update({ status }).eq("id", existing.id);
    } else {
      await supabase.from("attendances").insert({
        event_id: eventId,
        player_id: playerId,
        filled_by: parentId,
        status,
      });
    }
    setUpdating(null);
    router.refresh();
  }

  const rows: { event: EventInfo; player: PlayerInfo }[] = [];
  for (const event of events) {
    for (const player of players) {
      rows.push({ event, player });
    }
  }

  if (rows.length === 0) return null;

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
              Joueur
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
              Présence
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {rows.map(({ event, player }) => {
            const key = `${event.id}-${player.id}`;
            const att = attendanceMap.get(key);
            const status = att?.status;

            const label =
              event.type === "match"
                ? `Match${event.opponents ? ` vs ${event.opponents}` : ""}`
                : "Pratique";
            const dateStr = new Date(
              event.event_date + "T00:00:00"
            ).toLocaleDateString("fr-CA", {
              weekday: "short",
              day: "numeric",
              month: "short",
            });
            const timeStr = `${event.start_time?.slice(0, 5) ?? ""} - ${event.end_time?.slice(0, 5) ?? ""}`;
            const jerseyLabel =
              event.jersey_color === "light"
                ? "Pâle"
                : event.jersey_color === "dark"
                  ? "Foncé"
                  : "-";

            return (
              <tr key={key}>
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
                <td className="px-4 py-3 text-sm text-gray-900">{player.name}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    {(["present", "absent", "uncertain"] as const).map((s) => (
                      <button
                        key={s}
                        onClick={() =>
                          updateAttendance(event.id, player.id, s)
                        }
                        disabled={updating === key}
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
                    <span className="ml-1 text-xs text-gray-400">
                      Non indiqué
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/parent/events/${event.id}`}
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
