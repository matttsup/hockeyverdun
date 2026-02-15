interface PlayerStats {
  playerId: string;
  playerName: string;
  present: number;
  absent: number;
  uncertain: number;
}

interface PlayerStatsCardProps {
  stats: PlayerStats[];
}

export function PlayerStatsCard({ stats }: PlayerStatsCardProps) {
  if (stats.length === 0) return null;

  return (
    <div className="rounded-lg bg-white p-4 shadow">
      <h3 className="mb-4 font-semibold text-gray-800">
        Statistiques de présence
      </h3>
      <div className="space-y-4">
        {stats.map((s) => {
          const total = s.present + s.absent + s.uncertain;
          return (
            <div
              key={s.playerId}
              className="rounded-lg border border-gray-100 bg-gray-50/50 p-4"
            >
              <p className="mb-2 font-medium text-gray-900">{s.playerName}</p>
              <div className="flex flex-wrap gap-4 text-sm">
                <span className="text-green-600">
                  <span className="font-semibold">{s.present}</span> présences
                </span>
                <span className="text-red-600">
                  <span className="font-semibold">{s.absent}</span> absences
                </span>
                <span className="text-amber-600">
                  <span className="font-semibold">{s.uncertain}</span> incertains
                </span>
                {total > 0 && (
                  <span className="text-gray-500">
                    ({total} événement{total !== 1 ? "s" : ""} renseignés)
                  </span>
                )}
              </div>
              {total === 0 && (
                <p className="mt-1 text-xs text-gray-400">
                  Aucune présence enregistrée
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
