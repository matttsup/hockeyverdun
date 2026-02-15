"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface Parent {
  id: string;
  name: string;
  email: string;
}

interface AddParent2FormProps {
  playerId: string;
  playerName: string;
  parent: { id?: string; name?: string; email?: string };
  parent2: { name?: string; email?: string } | null;
  parents: Parent[];
}

export function AddParent2Form({
  playerId,
  playerName,
  parent,
  parent2,
  parents,
}: AddParent2FormProps) {
  const router = useRouter();
  const [useEmail, setUseEmail] = useState(false);
  const [parent2Id, setParent2Id] = useState("");
  const [parent2Email, setParent2Email] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!parent2Id && !parent2Email.trim()) {
      setError("Sélectionnez un parent ou entrez un courriel");
      return;
    }
    if (useEmail && !parent2Email.trim()) {
      setError("Courriel du parent requis");
      return;
    }

    setError(null);
    setLoading(true);

    const supabase = createClient();
    let finalParent2Id: string | null = null;

    if (useEmail) {
      const email = parent2Email.trim().toLowerCase();
      const existing = parents.find((p) => p.email.toLowerCase() === email);
      if (existing) {
        finalParent2Id = existing.id;
      } else {
        const { data: newParent, error: parentError } = await supabase
          .from("parents")
          .insert({ email, name: `Parent (${email})` })
          .select("id")
          .single();
        if (parentError) {
          setError(parentError.message);
          setLoading(false);
          return;
        }
        finalParent2Id = newParent!.id;
      }
    } else {
      finalParent2Id = parent2Id;
    }

    const { error: updateError } = await supabase
      .from("players")
      .update({ parent2_id: finalParent2Id })
      .eq("id", playerId);

    if (updateError) {
      setError(updateError.message);
      setLoading(false);
      return;
    }

    setLoading(false);
    router.push("/coach/players");
    router.refresh();
  }

  async function handleRemove() {
    setLoading(true);
    const supabase = createClient();
    await supabase
      .from("players")
      .update({ parent2_id: null })
      .eq("id", playerId);
    setLoading(false);
    router.push("/coach/players");
    router.refresh();
  }

  return (
    <div className="rounded-lg bg-white p-6 shadow">
      <p className="mb-4 text-sm text-gray-600">
        Parent 1 : {parent?.name ?? "-"} ({parent?.email ?? "-"})
      </p>

      {parent2 ? (
        <div>
          <p className="mb-2 text-sm text-gray-600">
            Parent 2 : {parent2.name ?? "-"} ({parent2.email ?? "-"})
          </p>
          <button
            type="button"
            onClick={handleRemove}
            disabled={loading}
            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            Retirer le 2e parent
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <h3 className="font-medium text-gray-800">Ajouter un 2e parent</h3>
          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="parent2Mode"
                checked={!useEmail}
                onChange={() => setUseEmail(false)}
              />
              Sélectionner un parent inscrit
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="parent2Mode"
                checked={useEmail}
                onChange={() => setUseEmail(true)}
              />
              Entrer le courriel du parent
            </label>
          </div>
          {!useEmail ? (
            <select
              value={parent2Id}
              onChange={(e) => setParent2Id(e.target.value)}
              className="block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
            >
              <option value="">-- Sélectionner --</option>
              {parents
                .filter((p) => !parent.id || p.id !== parent.id)
                .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.email})
                </option>
              ))}
            </select>
          ) : (
            <input
              type="email"
              value={parent2Email}
              onChange={(e) => setParent2Email(e.target.value)}
              placeholder="courriel@exemple.com"
              className="block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
            />
          )}
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-hockey-blue px-4 py-2 text-sm font-medium text-white transition hover:bg-hockey-blue/90 disabled:opacity-50"
          >
            {loading ? "Enregistrement..." : "Ajouter le 2e parent"}
          </button>
        </form>
      )}
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
    </div>
  );
}
