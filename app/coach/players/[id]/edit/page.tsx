import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { AddParent2Form } from "./AddParent2Form";
import { getActiveTeam } from "@/lib/active-team";

export default async function EditPlayerPage({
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

  const { team } = await getActiveTeam(supabase, coach.id);
  if (!team) return null;

  const { data: player } = await supabase
    .from("players")
    .select(
      "id, name, parent_id, parent2_id, parent:parents(id, name, email), parent2:parents!parent2_id(name, email)"
    )
    .eq("id", id)
    .eq("team_id", team.id)
    .single();

  if (!player) notFound();

  const { data: parents } = await supabase
    .from("parents")
    .select("id, name, email")
    .order("name");

  return (
    <div className="space-y-8">
      <Link
        href="/coach/players"
        className="inline-block text-sm text-hockey-blue hover:underline"
      >
        ← Retour aux joueurs
      </Link>
      <h1 className="text-2xl font-bold text-hockey-blue">
        Modifier {player.name}
      </h1>
      <AddParent2Form
        playerId={player.id}
        playerName={player.name}
        parent={player.parent as { id?: string; name?: string; email?: string }}
        parent2={
          player.parent2 as { name?: string; email?: string } | null
        }
        parents={parents ?? []}
      />
    </div>
  );
}
