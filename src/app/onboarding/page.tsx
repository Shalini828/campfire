"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";

const questions = [
  {
    key: "goal",
    title: "What fits your day?",
    options: [
      {
        label: "General movement",
        description: "Explore comfortable movement options.",
      },
      {
        label: "Mobility",
        description: "Discover gentle mobility activities.",
      },
      {
        label: "Relax and reset",
        description: "Choose calm, unhurried movement.",
      },
    ],
  },
  {
    key: "setting",
    title: "How would you like to move?",
    options: [
      {
        label: "Seated",
        description: "Choose activities from a seated position.",
      },
      {
        label: "Standing",
        description: "Explore standing movement options.",
      },
      {
        label: "Either",
        description: "Keep your options flexible.",
      },
    ],
  },
  {
    key: "variety",
    title: "How many options would you like?",
    options: [
      {
        label: "One activity",
        description: "Keep things simple.",
      },
      {
        label: "A few options",
        description: "Explore a small selection of activities.",
      },
    ],
  },
];

export default function Onboarding() {
  const router = useRouter();

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      setAnswers(
        JSON.parse(
          localStorage.getItem("movementPreferences") || "{}"
        )
      );
    } catch {}
  }, []);

  const question = questions[step];
  const selected = answers[question.key];

  async function next() {
    if (!selected) return;

    if (step < questions.length - 1) {
      setStep(step + 1);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(answers),
      });

      if (!res.ok) {
        throw new Error("Could not create your plan.");
      }

      const plan = await res.json();

      localStorage.setItem("plan", JSON.stringify(plan));

      localStorage.setItem(
        "movementPreferences",
        JSON.stringify(answers)
      );

      router.push("/");
    } catch {
      setError("Could not save your plan. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="space-y-7 pb-6">

      <header>

        <button
          onClick={() =>
            step === 0
              ? router.push("/")
              : setStep(step - 1)
          }
          className="flex items-center gap-2 text-sm text-mute"
        >
          <ArrowLeft size={17} />
          Back
        </button>

        <div className="mb-2 mt-6 flex justify-between text-xs text-mute">
          <span>Movement preferences</span>
          <span>{step + 1} of {questions.length}</span>
        </div>

        <div className="h-1.5 overflow-hidden rounded-full bg-card">

          <div
            className="h-full rounded-full bg-lime transition-all duration-300"
            style={{
              width: `${((step + 1) / questions.length) * 100}%`,
            }}
          />

        </div>

      </header>

      <h1 className="text-[30px] font-bold leading-tight tracking-tight">
        {question.title}
      </h1>

      <div className="space-y-3">

        {question.options.map((option) => {
          const active = selected === option.label;

          return (
            <button
              key={option.label}
              aria-pressed={active}
              onClick={() =>
                setAnswers({
                  ...answers,
                  [question.key]: option.label,
                })
              }
              className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-5 text-left transition-colors ${
                active
                  ? "border-lime/70 bg-lime/10"
                  : "border-white/10 bg-card"
              }`}
            >

              <div>
                <h2 className="text-sm font-semibold">
                  {option.label}
                </h2>

                <p className="mt-2 text-xs text-mute">
                  {option.description}
                </p>
              </div>

              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                  active
                    ? "border-lime bg-lime text-black"
                    : "border-white/20"
                }`}
              >
                {active && <Check size={15} />}
              </div>

            </button>
          );
        })}

      </div>

      <button
        className="btn disabled:opacity-40"
        disabled={!selected || loading}
        onClick={next}
      >
        {loading
          ? "Creating..."
          : step === questions.length - 1
            ? "Create my plan"
            : "Continue →"}
      </button>

      {error && <p className="text-sm text-red-400">{error}</p>}

    </main>
  );
}