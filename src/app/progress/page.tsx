"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { today } from "@/lib/squad";
import { getCheckIns, type CheckIn } from "@/lib/checkins";

export default function Progress() {
  const [history, setHistory] = useState<CheckIn[]>([]);
  const [showAll, setShowAll] = useState(false);

  const [data, setData] = useState({
    squad: false,
    plan: false,
    meal: false,
  });

  useEffect(() => {
    setHistory(getCheckIns());

    setData({
      squad: Boolean(localStorage.getItem("me")),
      plan: Boolean(localStorage.getItem("plan")),
      meal: Boolean(
        localStorage.getItem("foodPhoto") ||
        localStorage.getItem("foodNote") ||
        localStorage.getItem("foodTitle")
      ),
    });
  }, []);

  const current = history.find(
    (record) => record.date === today()
  );

  const milestones = [
    {
      title: "Movement plan",
      done: data.plan,
      href: "/onboarding",
    },
    {
      title: "Squad membership",
      done: data.squad,
      href: "/squad",
    },
    {
      title: "Meal journal",
      done: data.meal,
      href: "/food",
    },
  ];

  function formatDate(date: string) {
    const value = new Date(`${date}T12:00:00`);

    if (Number.isNaN(value.getTime())) return date;

    return value.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <main className="space-y-6 pb-6">

      <header>
        <h1 className="text-[28px] font-bold tracking-tight">
          Progress
        </h1>

        <p className="mt-1 text-sm text-mute">
          Your personal overview
        </p>
      </header>

      <section className="rounded-2xl border border-white/10 bg-card p-5">

        <p className="text-xs text-mute">
          Today's check-in
        </p>

        <h2 className="mt-3 text-2xl font-semibold">
          {current?.kind === "rest"
            ? "Rest day"
            : current?.kind === "movement"
              ? "Movement session"
              : current
                ? "Checked in"
                : "Nothing recorded"}
        </h2>

        <Link
          href="/shift"
          className="mt-4 inline-block text-sm text-lime"
        >
          Explore today's options →
        </Link>

      </section>

      <section>

        <h2 className="mb-3 text-lg font-semibold">
          Campfire Memories
        </h2>

        <div className="rounded-2xl border border-white/10 bg-card p-4">

          {history.length === 0 ? (
            <p className="py-4 text-sm text-mute">
              Your saved check-ins will appear here.
            </p>
          ) : (
            <div className="space-y-5">

              {history.slice(0, showAll ? history.length : 5)
                .map((record) => (
                  <div
                    key={record.date}
                    className="flex items-center gap-4"
                  >

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime/10 text-lime">
                      {record.kind === "rest" ? "—" : "✓"}
                    </div>

                    <div className="flex-1">

                      <p className="text-sm font-semibold">
                        {record.kind === "rest"
                          ? "Rest check-in"
                          : record.kind === "movement"
                            ? "Movement check-in"
                            : "Check-in"}
                      </p>

                      <p className="mt-1 text-xs text-mute">
                        {formatDate(record.date)}
                      </p>

                    </div>

                  </div>
                ))}

            </div>
          )}

          {history.length > 5 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="mt-5 text-sm text-lime"
            >
              {showAll ? "Show less" : "View more"}
            </button>
          )}

        </div>

        <p className="mt-2 text-xs text-mute">
          Private history · Stored on this device
        </p>

      </section>

      <section>

        <h2 className="mb-3 text-base font-semibold">
          Your milestones
        </h2>

        <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-card">

          {milestones.map((item) => (
            <Link
              href={item.href}
              key={item.title}
              className="flex items-center justify-between p-4"
            >

              <span className="text-sm">
                {item.title}
              </span>

              <span className={
                item.done ? "text-lime" : "text-mute"
              }>
                {item.done ? "✓" : "›"}
              </span>

            </Link>
          ))}

        </div>

      </section>

    </main>
  );
}