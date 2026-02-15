import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { TeamEditForm } from "./TeamEditForm";

export default async function EditTeamPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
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

  const { data: team } = await supabase
    .from("teams")
    .select("id, name, category, division, season_year, club_name")
    .eq("id", id)
    .eq("coach_id", coach.id)
    .single();

  if (!team) notFound();

  return (
    <div className="mx-auto max-w-md space-y-6 rounded-lg bg-white p-8 shadow">
      <h1 className="text-2xl font-bold text-hockey-blue">
        Gérer l&apos;équipe
      </h1>
      <p className="text-gray-600">
        Modifiez le nom, la catégorie et les autres caractéristiques de votre équipe.
      </p>
      <TeamEditForm
        teamId={team.id}
        initialName={team.name}
        initialCategory={team.category}
        initialDivision={team.division}
        initialSeasonYear={team.season_year}
        initialClubName={team.club_name}
      />
    </div>
  );
}
