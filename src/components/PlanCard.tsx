"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

type Plan = { title: string; source: string; exercises: { name: string; amount: string; tip: string }[] };

export default function PlanCard() {
  const [plan, setPlan] = useState<Plan | null>(null);

  useEffect(() => {
    try {
      setPlan(JSON.parse(localStorage.getItem("plan") || "null"));
    } catch {}
  }, []);

  if (!plan) return <Link href="/onboarding" className="btn block text-center">Make my plan</Link>;

  return (
    <section className="space-y-2">
      <h2 className="text-xl font-bold">{plan.title}</h2>
      <p className="text-sm text-mute">{plan.source === "ai" ? "Made by AI for you" : "Basic starter plan"}</p>
      {plan.exercises.map((e) => (
        <div key={e.name} className="rounded-xl bg-card p-4">
          <div className="flex justify-between gap-3"><b>{e.name}</b><span className="text-lime">{e.amount}</span></div>
          <p className="text-sm text-mute">{e.tip}</p>
        </div>
      ))}
      <Link href="/onboarding" className="block py-2 text-center text-mute">Change my answers</Link>
    </section>
  );
}