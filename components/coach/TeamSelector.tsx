"use client";

import { useRouter } from "next/navigation";
import { setActiveTeam } from "@/app/coach/actions";
import { useTransition } from "react";

interface TeamSelectorProps {
  teams: { id: string; name: string }[];
  activeTeamId: string;
}

export function TeamSelector({ teams, activeTeamId }: TeamSelectorProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  if (teams.length <= 1) return null;

  async function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const teamId = e.target.value;
    if (!teamId) return;
    await setActiveTeam(teamId);
    startTransition(() => router.refresh());
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="team-select" className="text-sm font-medium text-gray-700">
        Équipe:
      </label>
      <select
        id="team-select"
        value={activeTeamId}
        onChange={handleChange}
        disabled={isPending}
        className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-900 focus:border-hockey-blue focus:outline-none focus:ring-1 focus:ring-hockey-blue disabled:opacity-50"
      >
        {teams.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </select>
    </div>
  );
}
