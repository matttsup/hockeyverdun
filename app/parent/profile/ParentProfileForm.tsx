"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface ParentProfileFormProps {
  parentId: string;
  initialName: string;
  initialEmail: string;
  profileName?: string;
}

export function ParentProfileForm({
  parentId,
  initialName,
  initialEmail,
}: ParentProfileFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { error: profileError } = await supabase
      .from("profiles")
      .update({ name })
      .eq("user_id", user.id);

    if (profileError) {
      setError(profileError.message);
      setLoading(false);
      return;
    }

    const { error: parentError } = await supabase
      .from("parents")
      .update({ name, email: email.trim().toLowerCase() })
      .eq("id", parentId);

    if (parentError) {
      setError(parentError.message);
      setLoading(false);
      return;
    }

    setLoading(false);
    setSuccess(true);
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-md space-y-4 rounded-lg bg-white p-6 shadow"
    >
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
          Courriel
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
        />
        <p className="mt-1 text-xs text-gray-500">
          Utilisé pour les invitations et la communication avec le coach.
        </p>
      </div>
      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          Profil enregistré.
        </div>
      )}
      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-hockey-blue px-4 py-2 font-medium text-white transition hover:bg-hockey-blue/90 disabled:opacity-50"
      >
        {loading ? "Enregistrement..." : "Enregistrer"}
      </button>
    </form>
  );
}
