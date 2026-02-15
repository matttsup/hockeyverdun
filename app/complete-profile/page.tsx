import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { CompleteProfileForm } from "./CompleteProfileForm";

export default async function CompleteProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("user_id", user.id)
    .single();

  if (profile) {
    if (profile.role === "coach") redirect("/coach/dashboard");
    redirect("/parent/dashboard");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6 rounded-lg bg-white p-8 shadow">
        <img
          src="https://ahmverdun.com/assets/images/hockey/logo.png"
          alt="AHM Verdun"
          className="mx-auto h-16 w-16 object-contain"
        />
        <h1 className="text-2xl font-bold text-hockey-blue">
          Compléter votre profil
        </h1>
        <p className="text-gray-600">
          Votre compte n&apos;est pas encore configuré. Indiquez votre nom et
          votre rôle.
        </p>
        <CompleteProfileForm userEmail={user.email ?? ""} />
      </div>
    </main>
  );
}
