"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { UserRound, Sparkles, Camera } from "lucide-react";

import { me, today, type Member } from "@/lib/squad";
import CampfireVisual from "@/components/CampfireVisual";

export default function Today() {
  const router = useRouter();

  const [squad, setSquad] = useState<Member[]>([]);
  const [planTitle, setPlanTitle] = useState("");
  const [date, setDate] = useState("");
  const [ready, setReady] = useState(false);

  const [status, setStatus] = useState<
    "connecting" | "connected" | "local" | "offline"
  >("connecting");

  // Initialise the dashboard
  useEffect(() => {
    let cancelled = false;

    async function initialise() {
      setDate(
        new Date().toLocaleDateString("en-IN", {
          weekday: "long",
          day: "numeric",
          month: "long",
          timeZone: "Asia/Kolkata",
        })
      );

      try {
        const plan = JSON.parse(
          localStorage.getItem("plan") || "null"
        );

        setPlanTitle(plan?.title || "");
      } catch {}

      let existing = false;

      try {
        existing = Boolean(me());

        const res = await fetch("/api/auth", {
          cache: "no-store",
        });

        if (res.ok) {
          const data = await res.json();

          existing = Boolean(data.member);

          if (data.member) {
            localStorage.setItem(
              "me",
              JSON.stringify(data.member)
            );
          } else {
            localStorage.removeItem("me");
          }
        }
      } catch {}

      if (cancelled) return;

      const seen = localStorage.getItem(
        "campfireWelcomeSeen"
      );

      if (existing) {
        localStorage.setItem(
          "campfireWelcomeSeen",
          "true"
        );
      } else if (!seen) {
        router.replace("/welcome");
        return;
      }

      setReady(true);
    }

    initialise();

    return () => {
      cancelled = true;
    };
  }, [router]);

  // Synchronise squad data
  useEffect(() => {
    if (!ready) return;

    let cancelled = false;

    function showLocal() {
      setSquad([
        {
          name: "You",
          you: true,
          done: localStorage.getItem("lastDone") === today(),
        },
      ]);

      setStatus("local");
    }

    async function refresh() {
      try {
        if (!me()) {
          if (!cancelled) showLocal();
          return;
        }

        const res = await fetch("/api/squad", {
          cache: "no-store",
        });

        if (cancelled) return;

        if (res.status === 401) {
          localStorage.removeItem("me");
          showLocal();
          return;
        }

        if (!res.ok) throw new Error("Connection failed");

        const members = await res.json();

        if (!cancelled) {
          setSquad(members);
          setStatus("connected");
        }
      } catch {
        if (!cancelled) setStatus("offline");
      }
    }

    refresh();

    const timer = setInterval(refresh, 15000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [ready]);

  const done = squad.filter((member) => member.done).length;

  const statusLabel = {
    connecting: "Connecting...",
    connected: "Connected",
    local: "Local",
    offline: "Offline",
  }[status];

  if (!ready) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <img
            src="/icon-192.png"
            alt="Campfire"
            className="mx-auto h-20 w-20 rounded-2xl"
          />

          <p className="mt-4 text-sm text-mute">
            Loading Campfire...
          </p>
        </div>
      </div>
    );
  }

  return (
    <main className="space-y-6 pb-6">

      {/* Header */}

      <header className="flex items-center justify-between">

        <div>
          <p className="text-xs text-mute">{date}</p>

          <h1 className="mt-1 text-[28px] font-bold tracking-tight">
            Campfire<span className="text-lime">.</span>
          </h1>
        </div>

        <Link
          href="/account"
          aria-label="Profile"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-card"
        >
          <UserRound size={20} strokeWidth={1.8} />
        </Link>

      </header>

      {/* Adaptive recommendations shortcut */}

      <Link
        href="/shift"
        className="flex items-center gap-4 rounded-2xl border border-lime/20 bg-[#131c10] p-4 transition-colors hover:border-lime/50"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime/10 text-lime">
          <Sparkles size={21} />
        </div>

        <div className="flex-1">
          <p className="text-sm font-semibold">
            Campfire Shift
          </p>

          <p className="mt-1 text-xs text-mute">
            Discover what fits your day
          </p>
        </div>

        <span className="text-xl text-lime">›</span>
      </Link>

      {/* Shared animated campfire */}

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111711]">

        <div className="flex items-center justify-between p-5 pb-0">

          <span className="text-sm font-semibold">
            Shared campfire
          </span>

          <span className="flex items-center gap-2 text-xs text-mute">

            <span
              className={`h-2 w-2 rounded-full ${
                status === "connected"
                  ? "bg-lime"
                  : "bg-white/30"
              }`}
            />

            {statusLabel}

          </span>

        </div>

        <CampfireVisual active={done > 0} />

        <div className="border-t border-white/10 p-5">

          <p className="text-2xl font-bold tabular-nums">
            {squad.length ? done : "—"}

            <span className="text-lg font-medium text-mute">
              {squad.length ? ` / ${squad.length}` : ""}
            </span>
          </p>

          <p className="mt-1 text-xs text-mute">
            Squad check-ins today
          </p>

        </div>

      </section>

      {/* Squad overview */}

      <section>

        <div className="mb-3 flex items-center justify-between">

          <h2 className="text-base font-semibold">
            Your squad
          </h2>

          <Link
            href="/squad"
            className="text-xs text-lime"
          >
            View squad →
          </Link>

        </div>

        <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-card">

          {squad.length === 0 && (
            <p className="p-4 text-sm text-mute">
              {status === "offline"
                ? "Squad unavailable. Check your connection."
                : "Loading squad..."}
            </p>
          )}

          {squad.map((member, index) => (
            <div
              key={index}
              className="flex items-center gap-3 p-3"
            >

              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-xs font-bold">
                {member.name.charAt(0).toUpperCase()}
              </div>

              <span className="flex-1 text-sm font-medium">
                {member.name}

                {member.you && member.name !== "You"
                  ? " (you)"
                  : ""}
              </span>

              <span
                className={`text-xs ${
                  member.done ? "text-lime" : "text-mute"
                }`}
              >
                {member.done ? "Checked in" : "—"}
              </span>

            </div>
          ))}

        </div>

      </section>

      {/* Personal movement plan */}

      <section className="space-y-3">

        <div className="flex items-center justify-between">

          <h2 className="text-base font-semibold">
            Movement plan
          </h2>

          {planTitle && (
            <Link
              href="/onboarding"
              className="text-xs text-lime"
            >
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

        <Link
          href="/workout"
          className="btn block text-center"
        >
          Start session →
        </Link>

      </section>

      {/* Movement studio shortcut */}

      <section className="space-y-3">

        <h2 className="text-base font-semibold">
          Movement studio
        </h2>

        <Link
          href="/camera"
          className="flex items-center gap-4 rounded-2xl border border-white/10 bg-card p-4"
        >

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-lime/10 text-lime">
            <Camera size={23} strokeWidth={1.8} />
          </div>

          <div className="flex-1">

            <p className="text-sm font-semibold">
              Camera practice
            </p>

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