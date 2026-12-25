"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { me, today, type Member } from "@/lib/squad";

export default function Today() {
  const [squad, setSquad] = useState<Member[]>([]);
  const [planTitle, setPlanTitle] = useState("");
  const [date, setDate] = useState("");
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    setDate(
      new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }),
    );

    try {
      const plan = JSON.parse(localStorage.getItem("plan") || "null");
      setPlanTitle(plan?.title || "");
    } catch {}

    async function refresh() {
      const user = me();

      if (!user) {
        setSquad([
          {
            name: "You",
            you: true,
            done: localStorage.getItem("lastDone") === today(),
          },
        ]);
        return;
      }

      try {
        const query = new URLSearchParams({
          code: user.code,
          id: user.id,
        });

        const res = await fetch(`/api/squad?${query}`);

        if (res.ok) {
          setSquad(await res.json());
          setConnected(true);
        } else {
          setConnected(false);
        }
      } catch {
        setConnected(false);
      }
    }

    refresh();

    const timer = setInterval(refresh, 15000);

    return () => clearInterval(timer);
  }, []);

  const done = squad.filter((member) => member.done).length;

  return (
    <main className="space-y-6 pb-6">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs text-mute">{date}</p>

          <h1 className="mt-1 text-[28px] font-bold tracking-tight">
            Campfire<span className="text-lime">.</span>
          </h1>
        </div>

        <Link
          href="/squad"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-card text-sm font-bold"
        >
          CF
        </Link>
      </header>

      <Link
        href="/shift"
        className="flex items-center gap-4 rounded-2xl border border-lime/20 bg-[#131c10] p-4"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime/10 text-lime">
          ✦
        </div>

        <div className="flex-1">
          <p className="text-sm font-semibold">Campfire Shift</p>

          <p className="mt-1 text-xs text-mute">Discover what fits your day</p>
        </div>

        <span className="text-xl text-lime">›</span>
      </Link>

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111711]">
        <div className="flex justify-between p-5 pb-0">
          <span className="text-sm font-semibold">Shared campfire</span>

          <span className="flex items-center gap-2 text-xs text-mute">
            <span
              className={`h-2 w-2 rounded-full ${
                connected ? "bg-lime" : "bg-white/30"
              }`}
            />
            {connected ? "Connected" : "Local"}
          </span>
        </div>

        <div className="relative flex h-44 items-center justify-center">
          <div
            className="absolute h-48 w-48 rounded-full"
            style={{
              background: "radial-gradient(circle, #f9731633, transparent 70%)",
            }}
          />

          <div className="relative h-32 w-32">
            <div
              className="absolute bottom-5 left-10 h-24 w-16 -rotate-12 rounded-[70%_30%_65%_35%]"
              style={{
                background:
                  "linear-gradient(160deg, #ffcf54, #f97316, #c2410c)",
                boxShadow: "0 0 30px #f9731644",
              }}
            />

            <div
              className="absolute bottom-5 left-5 h-16 w-14 rotate-12 rounded-[70%_30%_65%_35%]"
              style={{
                background: "linear-gradient(140deg, #fb923c, #ea580c)",
              }}
            />

            <div
              className="absolute bottom-5 left-12 h-14 w-10 rounded-[70%_30%_60%_40%]"
              style={{
                background: "linear-gradient(140deg, #fff7bd, #facc15)",
              }}
            />

            <div className="absolute bottom-3 left-5 h-3 w-24 rotate-12 rounded-full bg-[#65452d]" />
            <div className="absolute bottom-3 left-5 h-3 w-24 -rotate-12 rounded-full bg-[#a26c43]" />
          </div>
        </div>

        <div className="border-t border-white/10 p-5">
          <p className="text-2xl font-bold tabular-nums">
            {done}
            <span className="text-lg font-medium text-mute">
              {" "}
              / {squad.length}
            </span>
          </p>

          <p className="mt-1 text-xs text-mute">Squad check-ins today</p>
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold">Your squad</h2>

          <Link href="/squad" className="text-xs text-lime">
            View squad →
          </Link>
        </div>

        <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-card">
          {squad.map((member, index) => (
            <div key={index} className="flex items-center gap-3 p-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-xs font-bold">
                {member.name.charAt(0).toUpperCase()}
              </div>

              <span className="flex-1 text-sm font-medium">
                {member.name}
                {member.you ? " (you)" : ""}
              </span>

              <span
                className={`text-xs ${member.done ? "text-lime" : "text-mute"}`}
              >
                {member.done ? "Checked in" : "—"}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Movement plan</h2>

          {planTitle && (
            <Link href="/onboarding" className="text-xs text-lime">
              Edit plan
            </Link>
          )}
        </div>

        <div className="rounded-xl border border-white/10 bg-card p-4">
          <p className="text-sm font-semibold">
            {planTitle || "Your personal preferences"}
          </p>

          <p className="mt-2 text-xs text-mute">
            {planTitle
              ? "Gentle movement suggestions and rest options."
              : "Choose activities that suit your preferences."}
          </p>

          {!planTitle && (
            <Link
              href="/onboarding"
              className="mt-3 inline-block text-sm text-lime"
            >
              Make my plan →
            </Link>
          )}
        </div>

        <Link href="/workout" className="btn block text-center">
          Start session →
        </Link>
      </section>
      <section className="space-y-3">
        <h2 className="text-base font-semibold">Movement studio</h2>

        <Link
          href="/camera"
          className="flex items-center gap-4 rounded-2xl border border-white/10 bg-card p-4"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-lime/10 text-2xl text-lime">
            ◉
          </div>

          <div className="flex-1">
            <p className="text-sm font-semibold">Camera practice</p>

            <p className="mt-1 text-xs text-mute">
              Live on-device motion detection
            </p>
          </div>

          <span className="text-xl text-mute">›</span>
        </Link>
      </section>
    </main>
  );
}
