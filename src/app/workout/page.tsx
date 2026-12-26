"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Camera } from "lucide-react";

import type { CheckInKind } from "@/lib/checkins";
import { saveCheckIn } from "@/lib/offline-sync";

import {
  buildMovementPlan,
  validateActivities,
} from "@/lib/movement";

export default function Workout() {
  const router = useRouter();

  const [activities, setActivities] = useState<
    ReturnType<typeof validateActivities>
  >([]);

  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      const plan = JSON.parse(
        localStorage.getItem("plan") || "null"
      );

      const ids = Array.isArray(plan?.exercises)
        ? plan.exercises.map(
            (activity: { id?: unknown }) => activity?.id
          )
        : [];

      const validated = validateActivities(ids);

      setActivities(
        validated.length > 0
          ? validated
          : buildMovementPlan().exercises
      );
    } catch {
      setActivities(buildMovementPlan().exercises);
    }
  }, []);

  // Save locally first, then attempt squad synchronisation
  async function finish(kind: CheckInKind) {
    setSaving(true);
    setError("");
    setNotice("");

    try {
      const result = await saveCheckIn(kind);

      if (result === "pending") {
        setNotice(
          "Check-in saved locally. It will sync when connected."
        );

        return;
      }

      if (!navigator.onLine) {
        setNotice("Check-in saved on this device.");
        return;
      }

      router.push("/");
    } catch {
      setError("Could not save your check-in. Try again.");
    } finally {
      setSaving(false);
    }
  }

  const activity = activities[step];

  if (!activity) {
    return (
      <p className="py-10 text-center text-sm text-mute">
        Preparing movement options...
      </p>
    );
  }

  return (
    <main className="space-y-6 pb-6">

      {/* Header */}

      <header>

        <Link
          href="/"
          className="flex items-center gap-2 text-sm text-mute"
        >
          <ArrowLeft size={17} />
          Today
        </Link>

        <h1 className="mt-5 text-[28px] font-bold tracking-tight">
          Movement session
        </h1>

        <Link
          href="/onboarding"
          className="mt-2 inline-block text-xs text-lime"
        >
          Change my preferences
        </Link>

      </header>

      {/* Activity card */}

      <section className="rounded-2xl border border-white/10 bg-card p-5">

        <div className="flex items-center justify-between">

          <span className="text-xs text-mute">
            Suggested activity
          </span>

          <span className="text-xs text-lime">
            {step + 1} / {activities.length}
          </span>

        </div>

        <h2 className="mt-6 text-2xl font-bold">
          {activity.name}
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-mute">
          {activity.tip}
        </p>

        {activities.length > 1 && (
          <div className="mt-6 flex justify-between border-t border-white/10 pt-4">

            <button
              disabled={step === 0 || saving}
              onClick={() => setStep((previous) => previous - 1)}
              className="flex items-center gap-2 text-sm disabled:opacity-30"
            >
              <ArrowLeft size={16} />
              Previous
            </button>

            <button
              disabled={
                step === activities.length - 1 || saving
              }
              onClick={() => setStep((previous) => previous + 1)}
              className="flex items-center gap-2 text-sm text-lime disabled:opacity-30"
            >
              Next
              <ArrowRight size={16} />
            </button>

          </div>
        )}

      </section>

      {/* Movement studio */}

      <Link
        href="/camera"
        className="flex items-center gap-3 rounded-xl border border-white/10 bg-card p-4"
      >
        <Camera size={21} className="text-lime" />

        <div className="flex-1">
          <p className="text-sm font-semibold">
            Open Movement Studio
          </p>

          <p className="mt-1 text-xs text-mute">
            Optional private camera preview
          </p>
        </div>

        <span>›</span>

      </Link>

      {/* Check-in options */}

      <button
        className="btn disabled:opacity-40"
        disabled={saving}
        onClick={() => finish("movement")}
      >
        {saving ? "Saving..." : "Record movement check-in"}
      </button>

      <button
        className="w-full rounded-xl border border-white/10 p-4 text-sm text-mute disabled:opacity-40"
        disabled={saving}
        onClick={() => finish("rest")}
      >
        Record a rest check-in
      </button>

      <p className="text-xs leading-relaxed text-mute">
        All suggestions are optional. You can skip activities,
        rest or finish whenever you prefer.
      </p>

      {/* Status messages */}

      {notice && (
        <p className="rounded-xl bg-lime/10 p-3 text-sm text-lime">
          {notice}
        </p>
      )}

      {error && (
        <p className="rounded-xl bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </p>
      )}

    </main>
  );
}