"use client";

import { useRouter } from "next/navigation";

export default function Welcome() {
  const router = useRouter();

  function go(path: string) {
    localStorage.setItem("campfireWelcomeSeen", "true");
    router.replace(path);
  }

  return (
    <main className="flex min-h-[80vh] flex-col justify-between gap-8 pb-6">

      <div className="flex items-center gap-3">
        <img
          src="/icon-192.png"
          alt="Campfire"
          className="h-10 w-10 rounded-xl"
        />

        <span className="text-xl font-bold">
          Campfire<span className="text-lime">.</span>
        </span>
      </div>

      <section>

        <div className="mb-8 flex h-52 items-center justify-center rounded-3xl border border-white/10 bg-[#111711]">

          <img
            src="/icon-512.png"
            alt="Campfire brand symbol"
            className="h-40 w-40 rounded-3xl"
          />

        </div>

        <h1 className="text-[38px] font-bold leading-tight tracking-tight">
          Find your pace.
          <span className="block text-lime">
            Keep your circle.
          </span>
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-mute">
          Discover flexible movement suggestions, connect
          with friends and build a wellness routine that
          fits your day.
        </p>

      </section>

      <section className="space-y-3">

        <button
          className="btn"
          onClick={() => go("/account?mode=register")}
        >
          Create account →
        </button>

        <button
          className="w-full rounded-xl border border-white/10 p-4 text-sm font-semibold"
          onClick={() => go("/account?mode=login")}
        >
          Sign in
        </button>

        <button
          className="w-full py-3 text-sm text-mute"
          onClick={() => go("/")}
        >
          Explore as guest
        </button>

        <p className="text-center text-xs text-mute">
          No email required. Your personal journal stays on your device.
        </p>

      </section>

    </main>
  );
}