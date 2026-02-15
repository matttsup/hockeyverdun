import { cookies } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";

const ACTIVE_TEAM_COOKIE = "active_team_id";

export async function getActiveTeamId(
  cookieStore: Awaited<ReturnType<typeof cookies>>,
  teamIds: string[]
): Promise<string | null> {
  if (teamIds.length === 0) return null;
  const cookie = cookieStore.get(ACTIVE_TEAM_COOKIE)?.value;
  if (cookie && teamIds.includes(cookie)) return cookie;
  return teamIds[0];
}

export async function getActiveTeam(
  supabase: SupabaseClient,
  coachId: string
): Promise<{
  team: { id: string; name: string } | null;
  teams: { id: string; name: string }[];
}> {
  const { data: teams } = await supabase
    .from("teams")
    .select("id, name")
    .eq("coach_id", coachId)
    .order("created_at", { ascending: true });

  const teamList = teams ?? [];
  if (teamList.length === 0) {
    return { team: null, teams: [] };
  }

  const cookieStore = await cookies();
  const activeId = await getActiveTeamId(
    cookieStore,
    teamList.map((t) => t.id)
  );
  const team = activeId
    ? teamList.find((t) => t.id === activeId) ?? teamList[0]
    : teamList[0];

  return { team, teams: teamList };
}
