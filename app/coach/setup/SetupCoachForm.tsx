"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function SetupCoachForm() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    setError(null);

    try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Non connecté");
      setLoading(false);
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, name")
      .eq("user_id", user.id)
      .single();

    if (profile?.role !== "coach") {
      setError("Rôle non coach");
      setLoading(false);
      return;
    }

    let { data: coach } = await supabase
      .from("coaches")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (!coach) {
      const { data: newCoach, error: coachError } = await supabase
        .from("coaches")
        .insert({ user_id: user.id, name: profile.name || "Coach" })
        .select("id")
        .single();

      if (coachError) {
        setError(coachError.message);
        setLoading(false);
        return;
      }
      coach = newCoach;
    }

    const { data: existingTeam } = await supabase
      .from("teams")
      .select("id")
      .eq("coach_id", coach!.id)
      .single();

    if (!existingTeam) {
      const { data: newTeam, error: teamError } = await supabase
        .from("teams")
        .insert({ coach_id: coach!.id, name: "Mon équipe" })
        .select("id")
        .single();

      if (teamError) {
        setError(teamError.message);
        setLoading(false);
        return;
      }

      setLoading(false);
      window.location.href = `/coach/team/${newTeam!.id}/edit`;
      return;
    }

    setLoading(false);
    window.location.href = "/coach/dashboard";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="w-full rounded-lg bg-hockey-blue px-4 py-2 font-medium text-white transition hover:bg-hockey-blue/90 disabled:opacity-50"
      >
        {loading ? "Configuration..." : "Créer mon équipe"}
      </button>
      <p className="text-center text-sm text-gray-500">
        Si le bouton ne fonctionne pas,{" "}
        <a href="/coach/dashboard" className="text-hockey-blue hover:underline">
          essayez d&apos;accéder directement au tableau de bord
        </a>
      </p>
    </div>
  );
}
