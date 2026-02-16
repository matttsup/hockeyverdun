import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { AddPlayerForm } from "@/components/forms/AddPlayerForm";
import { DeletePlayerButton } from "@/components/attendance/DeletePlayerButton";
import { getActiveTeam } from "@/lib/active-team";

export default async function CoachPlayersPage() {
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

  const { data: playersRaw } = await supabase
    .from("players")
    .select("id, name, jersey_number, parent_id")
    .eq("team_id", team.id)
    .order("name");

  const players = playersRaw ?? [];
  // IDs uniques des parents (Array.from pour compatibilité build TypeScript/Vercel)
  const parentIds = Array.from(new Set(players.map((p) => p.parent_id).filter(Boolean)));
  let parentsMap = new Map<string, { id: string; name: string; email: string; user_id?: string | null }>();
  if (parentIds.length > 0) {
    const { data: parentsData } = await supabase
      .from("parents")
      .select("id, name, email, user_id")
      .in("id", parentIds);
    parentsMap = new Map((parentsData ?? []).map((p) => [p.id, p]));
  }

  const playersWithParents = players.map((p) => ({
    ...p,
    parent: parentsMap.get(p.parent_id) ?? null,
    parent2: null as { name?: string; email?: string; user_id?: string } | null,
  }));

  const { data: parents } = await supabase
    .from("parents")
    .select("id, name, email")
    .order("name");

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-hockey-blue">
          Joueurs - {team.name}
        </h1>
        <Link
          href="/coach/dashboard"
          className="rounded-lg border border-hockey-blue px-4 py-2 text-sm font-medium text-hockey-blue transition hover:bg-hockey-blue/5"
        >
          Retour au tableau de bord
        </Link>
      </div>

      <AddPlayerForm teamId={team.id} parents={parents ?? []} />

      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          Liste des joueurs ({playersWithParents.length})
        </h2>
        {!playersWithParents.length ? (
          <p className="rounded-lg bg-white p-6 text-gray-500">
            Aucun joueur. Utilisez le formulaire ci-dessus pour ajouter un joueur
            (avec courriel du parent ou parent déjà inscrit).
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg bg-white shadow">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
                    Nom
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
                    Numéro
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
                    Parents / Courriels
                  </th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {playersWithParents.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {p.name}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {p.jersey_number ?? "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      <div className="space-y-1">
                        <div>
                          {p.parent?.name ?? "-"}
                          {!p.parent?.user_id && (
                            <span className="ml-1 text-xs text-amber-600">
                              (invité)
                            </span>
                          )}
                          <span className="text-gray-500">
                            {" "}
                            ({p.parent?.email ?? "-"})
                          </span>
                        </div>
                        {p.parent2 && (
                          <div className="text-gray-600">
                            {p.parent2?.name ?? "-"}
                            {!p.parent2?.user_id && (
                              <span className="ml-1 text-xs text-amber-600">
                                (invité)
                              </span>
                            )}
                            <span className="text-gray-500">
                              {" "}
                              ({p.parent2?.email ?? "-"})
                            </span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/coach/players/${p.id}/edit`}
                          className="text-sm text-hockey-blue hover:underline"
                        >
                          {p.parent2 ? "Modifier" : "+ 2e parent"}
                        </Link>
                        <DeletePlayerButton playerId={p.id} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
