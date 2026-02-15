"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

interface CreateTeamFormProps {
  coachId: string;
}

export function CreateTeamForm({ coachId }: CreateTeamFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function createTeam() {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        setError("Session non disponible. Rechargez la page.");
        setLoading(false);
        return;
      }
      const { data: newTeam, error: insertError } = await supabase
        .from("teams")
        .insert({ coach_id: coachId, name: "Nouvelle équipe" })
        .select("id")
        .single();

      setLoading(false);

      if (insertError) {
        setError(insertError.message);
        return;
      }

      router.replace(`/coach/team/${newTeam!.id}/edit`);
    }

    createTeam();
  }, [coachId, router]);

  if (loading) {
    return (
      <div className="rounded-lg bg-white p-8 text-center shadow">
        <p className="text-gray-600">Création de l&apos;équipe...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-hockey-blue">Erreur</h1>
        <p className="text-red-600">{error}</p>
        <Link href="/coach/teams" className="text-hockey-blue hover:underline">
          ← Retour aux équipes
        </Link>
      </div>
    );
  }

  return null;
}
