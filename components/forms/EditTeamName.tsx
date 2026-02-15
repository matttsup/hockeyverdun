"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface EditTeamNameProps {
  teamId: string;
  initialName: string;
}

export function EditTeamName({ teamId, initialName }: EditTeamNameProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    setLoading(true);
    const supabase = createClient();
    await supabase.from("teams").update({ name }).eq("id", teamId);
    setLoading(false);
    setEditing(false);
    router.refresh();
  }

  if (editing) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-1 text-lg font-bold focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue"
        />
        <button
          onClick={handleSave}
          disabled={loading}
          className="rounded-lg bg-hockey-blue px-3 py-1 text-sm text-white hover:bg-hockey-blue/90 disabled:opacity-50"
        >
          OK
        </button>
        <button
          onClick={() => {
            setName(initialName);
            setEditing(false);
          }}
          className="rounded-lg border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50"
        >
          Annuler
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setEditing(true)}
      className="text-left text-lg font-bold text-hockey-blue hover:underline"
      title="Cliquer pour modifier"
    >
      {initialName}
    </button>
  );
}
