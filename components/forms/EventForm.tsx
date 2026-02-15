"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { z } from "zod";

const eventSchema = z.object({
  event_date: z.string().min(1, "Date requise"),
  start_time: z.string().min(1, "Heure de début requise"),
  end_time: z.string().min(1, "Heure de fin requise"),
  arena: z.string().min(1, "Aréna requise"),
  type: z.enum(["practice", "match"]),
  opponents: z.string().optional(),
  jersey_color: z.enum(["light", "dark"]).optional(),
  home_score: z.coerce.number().optional(),
  away_score: z.coerce.number().optional(),
});

type EventFormData = z.infer<typeof eventSchema>;

interface EventFormProps {
  teamId: string;
  event?: {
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
}

export function EventForm({ teamId, event }: EventFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<EventFormData>({
    event_date: event?.event_date ?? "",
    start_time: event?.start_time?.slice(0, 5) ?? "",
    end_time: event?.end_time?.slice(0, 5) ?? "",
    arena: event?.arena ?? "",
    type: (event?.type as "practice" | "match") ?? "practice",
    opponents: event?.opponents ?? "",
    jersey_color: (event?.jersey_color as "light" | "dark") ?? undefined,
    home_score: event?.home_score ?? undefined,
    away_score: event?.away_score ?? undefined,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const result = eventSchema.safeParse(formData);
    if (!result.success) {
      setError(result.error.errors[0]?.message ?? "Données invalides");
      setLoading(false);
      return;
    }

    const data = result.data;
    const supabase = createClient();

    const payload = {
      team_id: teamId,
      event_date: data.event_date,
      start_time: data.start_time + ":00",
      end_time: data.end_time + ":00",
      arena: data.arena,
      type: data.type,
      opponents: data.type === "match" ? data.opponents || null : null,
      jersey_color: data.type === "match" ? data.jersey_color || null : null,
      home_score: data.type === "match" ? data.home_score ?? null : null,
      away_score: data.type === "match" ? data.away_score ?? null : null,
    };

    if (event) {
      const { error: updateError } = await supabase
        .from("events")
        .update(payload)
        .eq("id", event.id);

      if (updateError) {
        setError(updateError.message);
        setLoading(false);
        return;
      }
    } else {
      const { error: insertError } = await supabase
        .from("events")
        .insert(payload);

      if (insertError) {
        setError(insertError.message);
        setLoading(false);
        return;
      }
    }

    setLoading(false);
    router.push("/coach/events");
    router.refresh();
  }

  const isMatch = formData.type === "match";
  const isPast =
    formData.event_date &&
    new Date(formData.event_date + "T" + (formData.end_time || "23:59")) <
      new Date();

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-lg bg-white p-6 shadow">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Date
            </label>
            <input
              type="date"
              value={formData.event_date}
              onChange={(e) =>
                setFormData((p) => ({ ...p, event_date: e.target.value }))
              }
              required
              className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Type
            </label>
            <select
              value={formData.type}
              onChange={(e) =>
                setFormData((p) => ({
                  ...p,
                  type: e.target.value as "practice" | "match",
                }))
              }
              className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
            >
              <option value="practice">Pratique</option>
              <option value="match">Match</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Heure début
            </label>
            <input
              type="time"
              value={formData.start_time}
              onChange={(e) =>
                setFormData((p) => ({ ...p, start_time: e.target.value }))
              }
              required
              className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Heure fin
            </label>
            <input
              type="time"
              value={formData.end_time}
              onChange={(e) =>
                setFormData((p) => ({ ...p, end_time: e.target.value }))
              }
              required
              className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">
              Aréna
            </label>
            <input
              type="text"
              value={formData.arena}
              onChange={(e) =>
                setFormData((p) => ({ ...p, arena: e.target.value }))
              }
              required
              placeholder="Ex: Aréna municipal"
              className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
            />
          </div>
          {isMatch && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Adversaires
                </label>
                <input
                  type="text"
                  value={formData.opponents ?? ""}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, opponents: e.target.value }))
                  }
                  placeholder="Ex: Les Aigles"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Couleur chandail
                </label>
                <select
                  value={formData.jersey_color ?? ""}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      jersey_color: e.target.value as "light" | "dark",
                    }))
                  }
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
                >
                  <option value="">-- Sélectionner --</option>
                  <option value="light">Pâle</option>
                  <option value="dark">Foncé</option>
                </select>
              </div>
              {isPast && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Score (notre équipe)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formData.home_score ?? ""}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          home_score: e.target.value
                            ? parseInt(e.target.value, 10)
                            : undefined,
                        }))
                      }
                      className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Score (adversaires)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formData.away_score ?? ""}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          away_score: e.target.value
                            ? parseInt(e.target.value, 10)
                            : undefined,
                        }))
                      }
                      className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
                    />
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-hockey-blue px-6 py-2 font-medium text-white transition hover:bg-hockey-blue/90 disabled:opacity-50"
        >
          {loading ? "Enregistrement..." : event ? "Modifier" : "Créer"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-lg border border-gray-300 px-6 py-2 font-medium text-gray-700 transition hover:bg-gray-50"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
