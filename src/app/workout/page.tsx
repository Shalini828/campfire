"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { me } from "@/lib/squad";
import {
  recordCheckIn,
  type CheckInKind,
} from "@/lib/checkins";

const exercises = [
  {
    name: "Gentle shoulder rolls",
    tip: "Relax your shoulders and move comfortably.",
  },
  {
    name: "Walk in place",
    tip: "Move at a comfortable pace.",
  },
  {
    name: "Gentle arm stretches",
    tip: "Stretch lightly without forcing the movement.",
  },
];

export default function Workout() {
  const router = useRouter();

  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const exercise = exercises[step];

  async function finish(kind: CheckInKind) {
    setSaving(true);
    setError("");

    try {
      if (me()) {
        const res = await fetch("/api/squad", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action: "done",
          }),
        });

        if (!res.ok) {
          throw new Error("Save failed");
        }
      }

      recordCheckIn(kind);
      router.push("/");
    } catch {
      setError("Could not save your check-in. Try again.");
      setSaving(false);
    }
  }

  function nextActivity() {
    if (step < exercises.length - 1) {
      setStep((previous) => previous + 1);
    } else {
      finish("movement");
    }
  }

  return (
    <main className="space-y-6 pb-6">

      <header>
        <h1 className="text-[28px] font-bold tracking-tight">
          Movement session
        </h1>

        <p className="mt-1 text-sm text-mute">
          Activity {step + 1} of {exercises.length}
        </p>
      </header>

      <div className="h-2 overflow-hidden rounded-full bg-card">
        <div
          className="h-full rounded-full bg-lime transition-all"
          style={{
            width: `${((step + 1) / exercises.length) * 100}%`,
          }}
        />
      </div>

      <section className="rounded-2xl border border-white/10 bg-card p-6">

        <p className="text-xs text-lime">
          Current activity
        </p>

        <h2 className="mt-4 text-2xl font-bold">
          {exercise.name}
        </h2>

        <p className="mt-3 text-sm text-mute">
          {exercise.tip}
        </p>

      </section>

      <p className="text-sm text-mute">
        Take breaks whenever needed. Stop if you feel discomfort.
      </p>

      <button
        className="btn"
        disabled={saving}
        onClick={nextActivity}
      >
        {saving
          ? "Saving..."
          : step < exercises.length - 1
            ? "Next activity →"
            : "Save movement check-in"}
      </button>

      <button
        className="w-full rounded-xl border border-white/10 p-4 text-sm text-mute"
        disabled={saving}
        onClick={() => finish("rest")}
      >
        Record a rest check-in
      </button>

      {error && (
        <p className="text-sm text-red-400">{error}</p>
      )}

    </main>
  );
}