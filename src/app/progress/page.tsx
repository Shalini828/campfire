"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { today } from "@/lib/squad";

export default function Progress() {
  const [data, setData] = useState({
    lastCheckIn: "",
    squad: false,
    plan: false,
    meal: false,
  });

  useEffect(() => {
    setData({
      lastCheckIn: localStorage.getItem("lastDone") || "",
      squad: Boolean(localStorage.getItem("me")),
      plan: Boolean(localStorage.getItem("plan")),
      meal: Boolean(localStorage.getItem("foodPhoto")),
    });
  }, []);

  const checkedIn = data.lastCheckIn === today();

  const items = [
    {
      title: "Movement plan",
      description: data.plan ? "Plan created" : "Set your preferences",
      href: "/onboarding",
      done: data.plan,
    },
    {
      title: "Squad membership",
      description: data.squad ? "Squad connected" : "Find your squad",
      href: "/squad",
      done: data.squad,
    },
    {
      title: "Meal journal",
      description: data.meal ? "Photo saved" : "Save a recipe",
      href: "/food",
      done: data.meal,
    },
  ];

  return (
    <main className="space-y-6 pb-6">

      <header>
        <h1 className="text-[28px] font-bold tracking-tight">
          Progress
        </h1>
        <p className="mt-1 text-sm text-mute">
          Your activity overview
        </p>
      </header>

      <section className="rounded-2xl border border-white/10 bg-card p-5">
        <div className="flex items-center justify-between">
          <span className="text-sm text-mute">
            Today's status
          </span>

          <span
            className={`rounded-full px-3 py-1 text-xs ${
              checkedIn
                ? "bg-lime/10 text-lime"
                : "bg-white/5 text-mute"
            }`}
          >
            {checkedIn ? "Checked in" : "No check-in"}
          </span>
        </div>

        <div className="mt-6">
          <p className="text-xs text-mute">
            Last check-in
          </p>

          <p className="mt-1 text-xl font-semibold">
            {data.lastCheckIn || "Not recorded yet"}
          </p>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-base font-semibold">
          Your journey
        </h2>

        <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-card">
          {items.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="flex items-center gap-4 p-4"
            >
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                  item.done
                    ? "bg-lime/10 text-lime"
                    : "bg-white/5 text-mute"
                }`}
              >
                {item.done ? "✓" : "—"}
              </div>

              <div className="flex-1">
                <p className="text-sm font-semibold">
                  {item.title}
                </p>

                <p className="mt-1 text-xs text-mute">
                  {item.description}
                </p>
              </div>

              <span className="text-xl text-mute">›</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-white/10 p-4">
        <h2 className="text-sm font-semibold">
          Activity history
        </h2>

        <p className="mt-2 text-sm text-mute">
          {data.lastCheckIn
            ? `Check-in recorded on ${data.lastCheckIn}.`
            : "No activity recorded yet."}
        </p>

        <Link
          href="/"
          className="mt-4 inline-block text-sm font-semibold text-lime"
        >
          View Today →
        </Link>
      </section>

    </main>
  );
}