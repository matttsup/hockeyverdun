import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function CoachTeamsPage() {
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

  if (!coach) {
    redirect("/coach/setup");
  }

  const { data: teams } = await supabase
    .from("teams")
    .select("id, name, category, division, season_year, club_name")
    .eq("coach_id", coach.id)
    .order("created_at", { ascending: true });

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-hockey-blue">
          Mes équipes
        </h1>
        <Link
          href="/coach/teams/new"
          className="rounded-lg bg-hockey-blue px-4 py-2 text-sm font-medium text-white transition hover:bg-hockey-blue/90"
        >
          Créer une équipe
        </Link>
      </div>

      {!teams?.length ? (
        <div className="rounded-lg bg-white p-8 text-center shadow">
          <p className="text-gray-600">
            Vous n&apos;avez pas encore d&apos;équipe.
          </p>
          <Link
            href="/coach/teams/new"
            className="mt-4 inline-block text-hockey-blue hover:underline"
          >
            Créer votre première équipe →
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => (
            <Link
              key={team.id}
              href={`/coach/team/${team.id}/edit`}
              className="block rounded-lg border border-gray-200 bg-white p-6 shadow transition hover:border-hockey-blue hover:shadow-md"
            >
              <h3 className="font-semibold text-gray-900">{team.name}</h3>
              <div className="mt-2 space-y-1 text-sm text-gray-600">
                {team.category && (
                  <p>
                    <span className="font-medium">Catégorie:</span> {team.category}
                  </p>
                )}
                {team.division && (
                  <p>
                    <span className="font-medium">Division:</span> {team.division}
                  </p>
                )}
                {team.season_year && (
                  <p>
                    <span className="font-medium">Saison:</span> {team.season_year}
                  </p>
                )}
                {team.club_name && (
                  <p>
                    <span className="font-medium">Club:</span> {team.club_name}
                  </p>
                )}
              </div>
              <span className="mt-4 inline-block text-sm text-hockey-blue hover:underline">
                Modifier →
              </span>
            </Link>
          ))}
        </div>
      )}

      <Link
        href="/coach/dashboard"
        className="inline-block text-sm text-gray-600 hover:text-hockey-blue hover:underline"
      >
        ← Retour au tableau de bord
      </Link>
    </div>
  );
}
