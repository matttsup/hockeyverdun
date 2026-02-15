import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("user_id", user.id)
      .single();

    if (!profile) redirect("/complete-profile");
    if (profile.role === "coach") redirect("/coach/dashboard");
    redirect("/parent/dashboard");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6">
      <div className="w-full max-w-md space-y-8 text-center">
        <img
          src="https://ahmverdun.com/assets/images/hockey/logo.png"
          alt="AHM Verdun - Association Hockey Mineur"
          className="mx-auto h-24 w-24 object-contain"
        />
        <h1 className="text-4xl font-bold text-hockey-blue">
          Gestion Équipe Hockey
        </h1>
        <p className="text-gray-600">
          Gérez les pratiques, matchs et la disponibilité des joueurs
        </p>
        <div className="flex flex-col gap-4">
          <Link
            href="/login"
            className="rounded-lg bg-hockey-blue px-6 py-3 font-medium text-white transition hover:bg-hockey-blue/90"
          >
            Connexion
          </Link>
          <Link
            href="/register"
            className="rounded-lg border-2 border-hockey-blue px-6 py-3 font-medium text-hockey-blue transition hover:bg-hockey-blue/5"
          >
            Inscription
          </Link>
        </div>
      </div>
    </main>
  );
}
