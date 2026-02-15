"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6">
      <div className="max-w-md space-y-6 rounded-lg bg-white p-8 shadow">
        <h1 className="text-2xl font-bold text-red-600">Erreur</h1>
        <p className="text-gray-600">Une erreur inattendue s&apos;est produite.</p>
        {process.env.NODE_ENV === "development" && (
          <details className="rounded bg-gray-50 p-4 text-sm">
            <summary className="cursor-pointer font-medium text-gray-700">
              Détails techniques
            </summary>
            <pre className="mt-2 overflow-auto text-xs text-gray-600">
              {error.message}
            </pre>
          </details>
        )}
        <div className="flex gap-3">
          <button
            onClick={reset}
            className="rounded-lg bg-hockey-blue px-4 py-2 text-sm font-medium text-white hover:bg-hockey-blue/90"
          >
            Réessayer
          </button>
          <Link
            href="/"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Accueil
          </Link>
        </div>
      </div>
    </div>
  );
}
