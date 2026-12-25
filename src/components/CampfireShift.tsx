"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { me } from "@/lib/squad";
import { recordCheckIn } from "@/lib/checkins";

import {
  recommend,
  recordFeedback,
  suggestions,
  type DayMode,
  type History,
  type Suggestion,
} from "@/lib/recommend";

const modes: { id: DayMode; label: string }[] = [
  { id: "busy", label: "Busy day" },
  { id: "rest", label: "Rest day" },
  { id: "social", label: "Feeling social" },
  { id: "open", label: "Open to ideas" },
];

export default function CampfireShift() {
  const [mode, setMode] = useState<DayMode>("open");
  const [history, setHistory] = useState<History>({});
  const [exclude, setExclude] = useState<Suggestion>();
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    try {
      setHistory(
        JSON.parse(localStorage.getItem("campfirePreferences") || "{}"),
      );
    } catch {}
  }, []);

  const selected = recommend(mode, history, exclude);
  const suggestion = suggestions[selected];

  const preference = history[`${mode}:${selected}`] || {
    liked: 0,
    skipped: 0,
  };

  const preferenceScore =
    (preference.liked + 1) / (preference.liked + preference.skipped + 2);

  const feedbackCount = Object.entries(history)
    .filter(([key]) => key.startsWith(`${mode}:`))
    .reduce((sum, [, value]) => sum + value.liked + value.skipped, 0);

  function feedback(liked: boolean) {
    const updated = recordFeedback(history, mode, selected, liked);

    setHistory(updated);
    localStorage.setItem("campfirePreferences", JSON.stringify(updated));

    if (liked) {
      setStatus("Preference saved.");
    } else {
      setExclude(selected);
      setStatus("Suggestion updated.");
    }
  }

  async function checkIn() {
    setSaving(true);
    setStatus("");

    try {
      if (me()) {
        const res = await fetch("/api/squad", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ action: "done" }),
        });

        if (!res.ok) throw new Error("Could not save.");
      }

      recordCheckIn("rest");
      setStatus("Rest check-in saved.");
    } catch {
      setStatus("Could not save. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-bold">Campfire Shift</h2>

        <p className="mt-1 text-sm text-mute">What fits your day?</p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {modes.map((item) => (
          <button
            key={item.id}
            aria-pressed={mode === item.id}
            onClick={() => {
              setMode(item.id);
              setExclude(undefined);
              setStatus("");
            }}
            className={`rounded-xl border p-3 text-sm transition-colors ${
              mode === item.id
                ? "border-lime/50 bg-lime/10 text-lime"
                : "border-white/10 bg-card text-mute"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-lime/20 bg-[#131c10] p-5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-lime" />

          <span className="text-xs font-medium text-lime">
            Recommended for you
          </span>
        </div>

        <h3 className="mt-4 text-xl font-semibold">{suggestion.title}</h3>

        <p className="mt-2 text-sm text-mute">{suggestion.description}</p>

        {selected === "pause" ? (
          <button onClick={checkIn} disabled={saving} className="btn mt-5">
            {saving ? "Saving..." : "Record rest check-in"}
          </button>
        ) : (
          <Link href={suggestion.href} className="btn mt-5 block text-center">
            Explore suggestion →
          </Link>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            onClick={() => feedback(true)}
            className="rounded-lg border border-white/10 p-3 text-xs"
          >
            Prefer this
          </button>

          <button
            onClick={() => feedback(false)}
            className="rounded-lg border border-white/10 p-3 text-xs"
          >
            Show another
          </button>
        </div>

        {status && (
          <p className="mt-3 text-center text-xs text-lime">{status}</p>
        )}
      </div>

      <p className="text-xs text-mute">
        Suggestions adapt to your feedback. Preferences stay on this device.
      </p>
      <details className="rounded-xl border border-white/10 bg-card p-4">
        <summary className="cursor-pointer text-sm font-semibold">
          Why this recommendation?
        </summary>

        <div className="mt-4 space-y-3 text-sm text-mute">
          <p>
            {feedbackCount === 0
              ? "This suggestion is based on your selected day mode."
              : "This suggestion uses your day mode and previous feedback."}
          </p>

          <div className="flex justify-between">
            <span>Preference score</span>
            <span className="font-semibold text-lime">
              {preferenceScore.toFixed(2)}
            </span>
          </div>

          <div className="flex justify-between">
            <span>Preferred this suggestion</span>
            <span>{preference.liked}</span>
          </div>

          <div className="flex justify-between">
            <span>Total feedback in this mode</span>
            <span>{feedbackCount}</span>
          </div>

          <p className="text-xs">
            This score represents learned preferences, not health or fitness
            performance.
          </p>

          <button
            className="text-xs text-lime"
            onClick={() => {
              if (!window.confirm("Reset learned preferences?")) return;

              localStorage.removeItem("campfirePreferences");
              setHistory({});
              setExclude(undefined);
              setStatus("Preferences reset.");
            }}
          >
            Reset learned preferences
          </button>
        </div>
      </details>
    </section>
  );
}
