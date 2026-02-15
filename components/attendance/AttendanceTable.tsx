"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

type AttendanceStatus = "present" | "absent" | "uncertain";

interface Player {
  id: string;
  name: string;
  jersey_number?: number | null;
  parent_id: string;
  parent2_id?: string | null;
}

interface Attendance {
  id: string;
  player_id: string;
  status: AttendanceStatus;
  filled_by: string;
  player?: { id: string; name: string };
}

interface CoachAttendance {
  id: string;
  status: AttendanceStatus;
}

interface Event {
  id: string;
  event_date: string;
  type: string;
}

interface AttendanceTableProps {
  event: Event;
  players: Player[];
  attendances: Attendance[];
  coachAttendance?: CoachAttendance | null;
  coachId?: string;
  isCoach?: boolean;
  parentId?: string;
  myPlayerIds?: string[];
}

const statusLabels: Record<AttendanceStatus, string> = {
  present: "Présent",
  absent: "Absent",
  uncertain: "Incertain",
};

export function AttendanceTable({
  event,
  players,
  attendances,
  coachAttendance,
  coachId,
  isCoach,
  parentId,
  myPlayerIds = [],
}: AttendanceTableProps) {
  const router = useRouter();
  const [updating, setUpdating] = useState<string | null>(null);

  const attendanceMap = new Map(
    attendances.map((a) => [a.player_id, a])
  );

  const canEdit = (player: Player) => {
    if (isCoach) return false;
    return !!parentId && myPlayerIds.includes(player.id);
  };

  async function updateAttendance(
    playerId: string | "coach",
    status: AttendanceStatus
  ) {
    if (playerId === "coach" && coachId) {
      setUpdating("coach");
      const supabase = createClient();
      if (coachAttendance) {
        await supabase
          .from("coach_attendances")
          .update({ status })
          .eq("id", coachAttendance.id);
      } else {
        await supabase.from("coach_attendances").insert({
          event_id: event.id,
          coach_id: coachId,
          status,
        });
      }
      setUpdating(null);
      router.refresh();
      return;
    }

    if (!parentId && !isCoach) return;
    setUpdating(playerId);

    const supabase = createClient();
    const existing = attendanceMap.get(playerId);

    if (existing) {
      await supabase
        .from("attendances")
        .update({ status })
        .eq("id", existing.id);
    } else {
      await supabase.from("attendances").insert({
        event_id: event.id,
        player_id: playerId,
        filled_by: parentId!,
        status,
      });
    }

    setUpdating(null);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {isCoach && coachId && (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
                  Coach
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
                  Présence
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="divide-y divide-gray-100">
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  Moi
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    {(["present", "absent", "uncertain"] as const).map((s) => (
                      <button
                        key={s}
                        onClick={() => updateAttendance("coach", s)}
                        disabled={updating === "coach"}
                        className={`rounded px-3 py-1 text-xs font-medium transition ${
                          coachAttendance?.status === s
                            ? "bg-hockey-blue text-white"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        } disabled:opacity-50`}
                      >
                        {statusLabels[s]}
                      </button>
                    ))}
                  </div>
                  {!coachAttendance?.status && (
                    <span className="ml-1 text-xs text-gray-400">Non indiqué</span>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      <div>
        <h3 className="mb-3 font-semibold text-gray-800">
          Présence des joueurs
        </h3>
        <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Joueur
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Numéro
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Présence
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {players.map((player) => {
              const att = attendanceMap.get(player.id);
              const editable = canEdit(player);

              return (
                <tr key={player.id}>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">
                    {player.name}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {player.jersey_number ?? "-"}
                  </td>
                  <td className="px-4 py-3">
                    {editable ? (
                      <div className="flex flex-wrap gap-2">
                        {(["present", "absent", "uncertain"] as const).map(
                          (s) => (
                            <button
                              key={s}
                              onClick={() =>
                                updateAttendance(player.id, s)
                              }
                              disabled={updating === player.id}
                              className={`rounded px-3 py-1 text-xs font-medium transition ${
                                att?.status === s
                                  ? "bg-hockey-blue text-white"
                                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                              }`}
                            >
                              {statusLabels[s]}
                            </button>
                          )
                        )}
                      </div>
                    ) : (
                      <span className="text-sm text-gray-600">
                        {att ? statusLabels[att.status] : "Non indiqué"}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}
