"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface DeleteEventButtonProps {
  eventId: string;
  eventLabel: string;
  variant?: "button" | "link";
}

export function DeleteEventButton({
  eventId,
  eventLabel,
  variant = "button",
}: DeleteEventButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (
      !confirm(
        `Êtes-vous sûr de vouloir supprimer cet événement ?\n\n${eventLabel}`
      )
    )
      return;

    setLoading(true);
    const supabase = createClient();

    await supabase.from("coach_attendances").delete().eq("event_id", eventId);
    await supabase.from("attendances").delete().eq("event_id", eventId);
    await supabase.from("events").delete().eq("id", eventId);

    setLoading(false);
    router.push("/coach/events");
    router.refresh();
  }

  if (variant === "link") {
    return (
      <button
        onClick={handleDelete}
        disabled={loading}
        className="text-sm text-red-600 hover:underline disabled:opacity-50"
      >
        {loading ? "Suppression..." : "Supprimer"}
      </button>
    );
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="rounded-lg border border-red-600 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
    >
      {loading ? "Suppression..." : "Supprimer"}
    </button>
  );
}
