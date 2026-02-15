"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface Parent {
  id: string;
  name: string;
  email: string;
}

interface AddPlayerFormProps {
  teamId: string;
  parents: Parent[];
}

export function AddPlayerForm({ teamId, parents }: AddPlayerFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [jerseyNumber, setJerseyNumber] = useState("");
  const [parentId, setParentId] = useState("");
  const [parentEmail, setParentEmail] = useState("");
  const [useEmail, setUseEmail] = useState(false);
  const [parent2Id, setParent2Id] = useState("");
  const [parent2Email, setParent2Email] = useState("");
  const [useEmail2, setUseEmail2] = useState(false);
  const [hasParent2, setHasParent2] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function resolveParentId(
    supabaseClient: ReturnType<typeof createClient>,
    useEmailMode: boolean,
    selectedId: string,
    email: string | null
  ): Promise<string | null> {
    if (!useEmailMode && selectedId) return selectedId;
    if (useEmailMode && email) {
      const existing = parents.find(
        (p) => p.email.toLowerCase() === email.toLowerCase()
      );
      if (existing) return existing.id;
      const { data: newParent, error: parentError } = await supabaseClient
        .from("parents")
        .insert({
          email: email.toLowerCase(),
          name: `Parent (${email})`,
        })
        .select("id")
        .single();
      if (parentError) throw new Error(parentError.message);
      return newParent!.id;
    }
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name) {
      setError("Nom du joueur requis");
      return;
    }
    const email = useEmail ? parentEmail.trim() : null;
    const selectedParentId = !useEmail ? parentId : null;

    if (!useEmail && !selectedParentId) {
      setError("Sélectionnez un parent ou entrez un courriel");
      return;
    }
    if (useEmail && !email) {
      setError("Courriel du parent requis");
      return;
    }
    if (hasParent2) {
      const email2 = useEmail2 ? parent2Email.trim() : null;
      const selected2 = !useEmail2 ? parent2Id : null;
      if (!selected2 && !email2) {
        setError("Sélectionnez un parent ou entrez un courriel pour le 2e parent");
        return;
      }
    }

    setError(null);
    setLoading(true);

    const supabase = createClient();
    try {
      let finalParentId = await resolveParentId(
        supabase,
        useEmail,
        selectedParentId ?? "",
        email
      );
      if (!finalParentId) {
        setError("Erreur lors de la résolution du parent");
        setLoading(false);
        return;
      }

      let finalParent2Id: string | null = null;
      if (hasParent2) {
        const email2 = useEmail2 ? parent2Email.trim() : null;
        const selected2 = !useEmail2 ? parent2Id : null;
        finalParent2Id = await resolveParentId(
          supabase,
          useEmail2,
          selected2 ?? "",
          email2
        );
        if (finalParent2Id && finalParent2Id === finalParentId) {
          setError("Les deux parents doivent être différents");
          setLoading(false);
          return;
        }
      }

      const payload: Record<string, unknown> = {
        team_id: teamId,
        parent_id: finalParentId,
        name,
        jersey_number: jerseyNumber ? parseInt(jerseyNumber, 10) : null,
      };
      if (finalParent2Id) payload.parent2_id = finalParent2Id;

      const { error: insertError } = await supabase
        .from("players")
        .insert(payload);

      if (insertError) {
        setError(insertError.message);
        setLoading(false);
        return;
      }

      setName("");
      setJerseyNumber("");
      setParentId("");
      setParentEmail("");
      setParent2Id("");
      setParent2Email("");
      setHasParent2(false);
    } finally {
      setLoading(false);
    }
    router.refresh();
  }

  return (
    <div className="rounded-lg bg-white p-6 shadow">
      <h2 className="mb-4 text-lg font-semibold text-gray-800">
        Ajouter un joueur
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-wrap gap-4">
          <div className="min-w-[200px] flex-1">
            <label className="block text-sm font-medium text-gray-700">
              Nom du joueur
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
            />
          </div>
          <div className="w-24">
            <label className="block text-sm font-medium text-gray-700">
              Numéro
            </label>
            <input
              type="number"
              min={0}
              max={99}
              value={jerseyNumber}
              onChange={(e) => setJerseyNumber(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Parent
          </label>
          <div className="mt-2 flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="parentMode"
                checked={!useEmail}
                onChange={() => setUseEmail(false)}
              />
              Sélectionner un parent inscrit
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="parentMode"
                checked={useEmail}
                onChange={() => setUseEmail(true)}
              />
              Entrer le courriel du parent
            </label>
          </div>

          {!useEmail ? (
            <select
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              className="mt-2 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
            >
              <option value="">-- Sélectionner --</option>
              {parents.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.email})
                </option>
              ))}
            </select>
          ) : (
            <input
              type="email"
              value={parentEmail}
              onChange={(e) => setParentEmail(e.target.value)}
              placeholder="courriel@exemple.com"
              className="mt-2 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
            />
          )}
          {useEmail && (
            <p className="mt-1 text-xs text-gray-500">
              Le parent pourra s&apos;inscrire plus tard avec ce courriel pour
              gérer les présences.
            </p>
          )}
        </div>

        <div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={hasParent2}
              onChange={(e) => setHasParent2(e.target.checked)}
            />
            <span className="text-sm font-medium text-gray-700">
              Ajouter un 2e parent (courriel)
            </span>
          </label>
          {hasParent2 && (
            <div className="mt-2 flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="parent2Mode"
                  checked={!useEmail2}
                  onChange={() => setUseEmail2(false)}
                />
                Sélectionner un parent inscrit
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="parent2Mode"
                  checked={useEmail2}
                  onChange={() => setUseEmail2(true)}
                />
                Entrer le courriel du parent
              </label>
            </div>
          )}
          {hasParent2 &&
            (!useEmail2 ? (
              <select
                value={parent2Id}
                onChange={(e) => setParent2Id(e.target.value)}
                className="mt-2 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
              >
                <option value="">-- Sélectionner --</option>
                {parents
                  .filter((p) => !parentId || p.id !== parentId)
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
                className="mt-2 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
              />
            ))}
        </div>

        <div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-hockey-blue px-4 py-2 text-sm font-medium text-white transition hover:bg-hockey-blue/90 disabled:opacity-50"
          >
            {loading ? "Ajout..." : "Ajouter"}
          </button>
        </div>
      </form>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
    </div>
  );
}
