"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { me, today } from "@/lib/squad";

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

  async function finish() {
    setSaving(true);
    setError("");

    try {
      const user = me();

      if (user) {
        const res = await fetch("/api/squad", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action: "done",
            id: user.id,
          }),
        });

        if (!res.ok) throw new Error("Save failed");
      }

      localStorage.setItem("lastDone", today());
      router.push("/");
    } catch {
      setError("Could not save your check-in. Try again.");
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 text-center">
      <p className="text-mute">
        Activity {step + 1} of {exercises.length}
      </p>

      <div className="h-2 overflow-hidden rounded-full bg-card">
        <div
          className="h-full rounded-full bg-lime transition-all"
          style={{
            width: `${((step + 1) / exercises.length) * 100}%`,
          }}
        />
      </div>

      <div className="rounded-3xl bg-card p-10">
        <div className="text-6xl">🌿</div>

        <h1 className="mt-5 text-3xl font-extrabold">
          {exercise.name}
        </h1>

        <p className="mt-4 text-mute">{exercise.tip}</p>
      </div>

      <p className="text-sm text-mute">
        Take breaks whenever you need. Stop if you feel discomfort.
      </p>

      <button
        className="btn"
        disabled={saving}
        onClick={() =>
          step < exercises.length - 1
            ? setStep(step + 1)
            : finish()
        }
      >
        {step < exercises.length - 1
          ? "Next activity"
          : saving
            ? "Saving..."
            : "🔥 Add my log to the fire"}
      </button>

      <button
        className="w-full text-mute"
        disabled={saving}
        onClick={finish}
      >
        Finish or take a rest day
      </button>

      {error && <p className="text-red-400">{error}</p>}
    </div>
  );
}