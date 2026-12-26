"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Profile = {
  id: string;
  code: string;
  name: string;
  account_handle: string | null;
};

const personalKeys = [
  "plan",
  "lastDone",
  "campfireHistory",
  "campfirePreferences",
  "foodPhoto",
  "foodTitle",
  "foodNote",
  "movementPreferences",
];

function clearPersonalData() {
  personalKeys.forEach((key) => localStorage.removeItem(key));
}

export default function Account() {
  const router = useRouter();

  const [member, setMember] = useState<Profile | null>(null);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/auth");

        if (!res.ok) throw new Error("Account unavailable.");

        const data = await res.json();

        setMember(data.member);

        const requestedMode = new URLSearchParams(window.location.search).get(
          "mode",
        );

        if (requestedMode === "register" || requestedMode === "login") {
          setMode(requestedMode);
        }

        if (data.member) {
          localStorage.setItem("me", JSON.stringify(data.member));

          if (!data.member.account_handle && requestedMode !== "login") {
            setMode("register");
          }
        } else {
          localStorage.removeItem("me");
        }
      } catch {
        setError("Could not load account.");
      } finally {
        setChecking(false);
      }
    }

    load();
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (
      mode === "login" &&
      personalKeys.some((key) => localStorage.getItem(key))
    ) {
      const confirmed = window.confirm(
        "Switching accounts may clear this browser's saved journal, history and preferences. Continue?",
      );

      if (!confirmed) return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: mode,
          username,
          password,
          code,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Authentication failed.");
      }

      if (mode === "login" && member?.id !== data.member.id) {
        clearPersonalData();
      }

      localStorage.setItem("me", JSON.stringify(data.member));

      setMember(data.member);
      setPassword("");

      router.push("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    const confirmed = window.confirm(
      "Sign out and clear this device's saved personal data? Your squad membership will remain.",
    );

    if (!confirmed) return;

    setLoading(true);

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action: "logout" }),
      });

      if (!res.ok) throw new Error("Logout failed.");

      localStorage.removeItem("me");
      clearPersonalData();

      setMember(null);
      setMode("login");
    } catch {
      setError("Could not sign out.");
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <p className="py-10 text-center text-sm text-mute">Loading account...</p>
    );
  }

  return (
    <main className="space-y-6 pb-6">
      <Link href="/" className="text-sm text-mute">
        ← Back to Today
      </Link>

      <div className="flex items-center gap-3">
        <img
          src="/icon-192.png"
          alt="Campfire logo"
          className="h-14 w-14 rounded-xl border border-white/10"
        />

        <h1 className="text-3xl font-bold tracking-tight">
          Campfire<span className="text-lime">.</span>
        </h1>
      </div>

      {member?.account_handle ? (
        <>
          <section className="rounded-2xl border border-white/10 bg-card p-5">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-lime/10 text-xl font-bold text-lime">
                {member.name.charAt(0).toUpperCase()}
              </div>

              <div>
                <h2 className="text-lg font-bold">{member.name}</h2>

                <p className="text-sm text-mute">@{member.account_handle}</p>
              </div>
            </div>
          </section>

          <Link
            href="/squad"
            className="flex justify-between rounded-xl border border-white/10 bg-card p-4 text-sm"
          >
            My squad <span>›</span>
          </Link>

          <Link
            href="/progress"
            className="flex justify-between rounded-xl border border-white/10 bg-card p-4 text-sm"
          >
            My progress <span>›</span>
          </Link>

          <Link
            href="/settings"
            className="flex justify-between rounded-xl border border-white/10 bg-card p-4 text-sm"
          >
            Account settings <span>›</span>
          </Link>

          <button
            onClick={logout}
            disabled={loading}
            className="w-full rounded-xl border border-red-500/20 p-4 text-sm text-red-400"
          >
            {loading ? "Signing out..." : "Sign out"}
          </button>
        </>
      ) : (
        <>
          <header>
            <h2 className="text-2xl font-bold">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h2>

            <p className="mt-2 text-sm text-mute">
              {mode === "login"
                ? "Sign in to reconnect with your squad."
                : "Keep access to your squad across devices."}
            </p>
          </header>

          <div className="flex rounded-xl bg-card p-1">
            {(["login", "register"] as const).map((item) => (
              <button
                key={item}
                onClick={() => {
                  setMode(item);
                  setError("");
                }}
                className={`flex-1 rounded-lg py-3 text-sm font-medium ${
                  mode === item ? "bg-white/10 text-white" : "text-mute"
                }`}
              >
                {item === "login" ? "Sign in" : "Sign up"}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm">Username</label>

              <input
                required
                autoComplete="username"
                maxLength={24}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose a nickname"
                className="w-full rounded-xl border border-white/10 bg-card p-4 text-sm outline-none focus:border-lime"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm">Password</label>

              <div className="flex items-center rounded-xl border border-white/10 bg-card">
                <input
                  required
                  minLength={12}
                  maxLength={128}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 12 characters"
                  className="min-w-0 flex-1 bg-transparent p-4 text-sm outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="px-4 text-xs text-mute"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {mode === "register" && !member && (
              <div>
                <label className="mb-2 block text-sm">
                  Squad invitation (optional)
                </label>

                <input
                  maxLength={12}
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className="w-full rounded-xl border border-white/10 bg-card p-4 text-sm uppercase outline-none"
                  placeholder="Invite code"
                />
              </div>
            )}

            <button
              className="btn disabled:opacity-40"
              disabled={loading}
              type="submit"
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                  ? "Sign in"
                  : "Create account"}
            </button>
          </form>

          <Link href="/" className="block text-center text-sm text-mute">
            Continue as guest →
          </Link>
        </>
      )}

      {error && (
        <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </p>
      )}

      <p className="text-center text-xs text-mute">
        Your personal journal and preferences stay on this device.
      </p>
    </main>
  );
}
