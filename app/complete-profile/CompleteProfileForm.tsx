"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function CompleteProfileForm({ userEmail }: { userEmail: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [role, setRole] = useState<"coach" | "parent">("parent");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { error: profileError } = await supabase.from("profiles").insert({
      user_id: user.id,
      role,
      name,
    });

    if (profileError) {
      setError(profileError.message);
      setLoading(false);
      return;
    }

    if (role === "coach") {
      const { data: coach, error: coachError } = await supabase
        .from("coaches")
        .insert({ user_id: user.id, name })
        .select("id")
        .single();

      if (coachError) {
        setError(coachError.message);
        setLoading(false);
        return;
      }

      await supabase.from("teams").insert({
        coach_id: coach!.id,
        name: "Mon équipe",
      });
    } else {
      const { error: parentError } = await supabase
        .from("parents")
        .insert({ user_id: user.id, name, email: userEmail });

      if (parentError) {
        setError(parentError.message);
        setLoading(false);
        return;
      }
    }

    setLoading(false);
    router.push(role === "coach" ? "/coach/dashboard" : "/parent/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Nom complet
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Je suis
        </label>
        <div className="mt-2 flex gap-4">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="role"
              value="parent"
              checked={role === "parent"}
              onChange={() => setRole("parent")}
            />
            Parent
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="role"
              value="coach"
              checked={role === "coach"}
              onChange={() => setRole("coach")}
            />
            Coach
          </label>
        </div>
      </div>
      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-hockey-blue px-4 py-2 font-medium text-white transition hover:bg-hockey-blue/90 disabled:opacity-50"
      >
        {loading ? "Enregistrement..." : "Continuer"}
      </button>
    </form>
  );
}
