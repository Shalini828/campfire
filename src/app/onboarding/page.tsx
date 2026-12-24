"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const questions = {
  goal: ["Feel more active", "Get stronger", "Improve mobility"],
  time: ["5 minutes", "15 minutes", "30 minutes"],
  equipment: ["Nothing", "Dumbbells", "Gym"],
  experience: ["Never exercised", "Tried before"],
};

export default function Onboarding() {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const ready = Object.keys(answers).length === Object.keys(questions).length;

  async function create() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/plan", { method: "POST", body: JSON.stringify(answers) });
      localStorage.setItem("plan", JSON.stringify(await res.json()));
      router.push("/");
    } catch {
      setError("Could not make your plan. Check your internet and try again.");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Let's find your first step</h1>
      {Object.entries(questions).map(([key, options]) => (
        <fieldset key={key}>
          <legend className="mb-2 font-semibold capitalize">{key}</legend>
          <div className="flex flex-wrap gap-2">
            {options.map((o) => (
              <button key={o} aria-pressed={answers[key] === o}
                onClick={() => setAnswers({ ...answers, [key]: o })}
                className={`rounded-xl px-4 py-2 ${answers[key] === o ? "bg-lime text-on-lime" : "bg-card-2"}`}>
                {o}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      {error && <p>{error}</p>}
      <button className="btn disabled:opacity-40" disabled={!ready || loading} onClick={create}>
        {loading ? "Making your planâ€¦" : "Make my plan"}
      </button>
    </div>
  );
}
