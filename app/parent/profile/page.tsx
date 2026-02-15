import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ParentProfileForm } from "./ParentProfileForm";

export default async function ParentProfilePage() {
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

  if (!profile || profile.role !== "parent") redirect("/coach/dashboard");

  const { data: parent } = await supabase
    .from("parents")
    .select("id, name, email")
    .eq("user_id", user.id)
    .single();

  if (!parent) redirect("/parent/dashboard");

  return (
    <div className="space-y-6">
      <Link
        href="/parent/dashboard"
        className="inline-block text-sm text-hockey-blue hover:underline"
      >
        ← Retour au tableau de bord
      </Link>
      <h1 className="text-2xl font-bold text-hockey-blue">Mon profil</h1>
      <ParentProfileForm
        parentId={parent.id}
        initialName={parent.name}
        initialEmail={parent.email}
        profileName={profile.name}
      />
    </div>
  );
}
