"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

interface TeamEditFormProps {
  teamId: string;
  initialName: string;
  initialCategory?: string | null;
  initialDivision?: string | null;
  initialSeasonYear?: string | null;
  initialClubName?: string | null;
}

const CATEGORIES = [
  "U7", "U8", "U9", "U10", "U11", "U12", "U13", "U14", "U15", "U16", "U18",
  "Bantam", "Midget", "Junior", "Senior", "Autre",
];

export function TeamEditForm({
  teamId,
  initialName,
  initialCategory = "",
  initialDivision = "",
  initialSeasonYear = "",
  initialClubName = "",
}: TeamEditFormProps) {
  const [name, setName] = useState(initialName);
  const [category, setCategory] = useState(initialCategory ?? "");
  const [division, setDivision] = useState(initialDivision ?? "");
  const [seasonYear, setSeasonYear] = useState(initialSeasonYear ?? "");
  const [clubName, setClubName] = useState(initialClubName ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error: updateError } = await supabase
      .from("teams")
      .update({
        name,
        category: category || null,
        division: division || null,
        season_year: seasonYear || null,
        club_name: clubName || null,
      })
      .eq("id", teamId);

    if (updateError) {
      setError(updateError.message);
      setLoading(false);
      return;
    }

    setLoading(false);
    window.location.href = "/coach/teams";
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Nom de l&apos;équipe
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="Ex: Moustiques U12"
          className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Catégorie
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
        >
          <option value="">-- Sélectionner --</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Division
        </label>
        <input
          type="text"
          value={division}
          onChange={(e) => setDivision(e.target.value)}
          placeholder="Ex: BB, B, C"
          className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Saison
        </label>
        <input
          type="text"
          value={seasonYear}
          onChange={(e) => setSeasonYear(e.target.value)}
          placeholder="Ex: 2024-2025"
          className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Nom du club
        </label>
        <input
          type="text"
          value={clubName}
          onChange={(e) => setClubName(e.target.value)}
          placeholder="Ex: Association de hockey local"
          className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
        />
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-hockey-blue px-4 py-2 font-medium text-white transition hover:bg-hockey-blue/90 disabled:opacity-50"
      >
        {loading ? "Enregistrement..." : "Enregistrer"}
      </button>
      <p className="text-center text-sm text-gray-500">
        <Link href="/coach/teams" className="text-hockey-blue hover:underline">
          ← Retour aux équipes
        </Link>
      </p>
    </form>
  );
}
