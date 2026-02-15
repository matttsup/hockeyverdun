import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/ui/Navbar";
import { getActiveTeam } from "@/lib/active-team";

export default async function CoachLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, name")
    .eq("user_id", user.id)
    .single();

  if (!profile) redirect("/complete-profile");
  if (profile.role !== "coach") redirect("/parent/dashboard");

  const { data: coach } = await supabase
    .from("coaches")
    .select("id")
    .eq("user_id", user.id)
    .single();

  let teams: { id: string; name: string }[] = [];
  let activeTeamId: string | null = null;
  if (coach) {
    const { team, teams: teamList } = await getActiveTeam(supabase, coach.id);
    teams = teamList;
    activeTeamId = team?.id ?? null;
  }

  return (
    <div className="min-h-screen bg-hockey-ice">
      <Navbar
        role="coach"
        userName={profile?.name}
        teams={teams}
        activeTeamId={activeTeamId}
      />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
