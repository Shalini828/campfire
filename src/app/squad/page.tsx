"use client";

import { useEffect, useState } from "react";
import Cheers from "@/components/Cheers";
import { me, today, type Member } from "@/lib/squad";

type Identity = {
  id: string;
  code: string;
};

export default function Squad() {
  const [user, setUser] = useState<Identity | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [mode, setMode] = useState("create");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function refresh(member: Identity) {
    try {
      const query = new URLSearchParams({
        code: member.code,
        id: member.id,
      });

      const res = await fetch(`/api/squad?${query}`);

      if (!res.ok) throw new Error("Could not load squad.");

      setMembers(await res.json());
    } catch {
      setError("Could not load squad. Try refreshing.");
    }
  }

  useEffect(() => {
    const existing = me();

    if (existing) {
      setUser(existing);
      refresh(existing);
    }
  }, []);

  async function join() {
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/squad", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          code: mode === "join" ? code.trim() : "",
          done: localStorage.getItem("lastDone") === today(),
        }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "Could not connect.");
      }

      localStorage.setItem("me", JSON.stringify(data));
      setUser(data);
      await refresh(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function copyCode() {
    if (!user) return;

    try {
      await navigator.clipboard.writeText(user.code);
      setCopied(true);
    } catch {
      setError("Copy the invite code manually.");
    }
  }

  return (
    <main className="space-y-6 pb-6">

      <header>
        <h1 className="text-[28px] font-bold tracking-tight">
          Squad
        </h1>

        <p className="mt-1 text-sm text-mute">
          {user
            ? "Your shared community"
            : "Connect with your friends"}
        </p>
      </header>

      {user ? (
        <>

          <section className="rounded-2xl border border-white/10 bg-card p-5">
            <p className="text-xs text-mute">Squad invite code</p>

            <div className="mt-3 flex items-center justify-between">
              <span className="text-xl font-bold tracking-widest text-lime">
                {user.code}
              </span>

              <button
                onClick={copyCode}
                className="rounded-lg border border-white/10 px-4 py-2 text-sm font-medium"
              >
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <p className="mt-4 text-xs text-mute">
              Share privately with friends you trust.
            </p>
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold">
                Members ({members.length})
              </h2>

              <button
                className="text-xs text-lime"
                onClick={() => refresh(user)}
              >
                Refresh
              </button>
            </div>

            <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-card">

              {members.map((member, index) => (
                <div key={index} className="flex items-center gap-3 p-4">

                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-sm font-semibold">
                    {member.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="flex-1">
                    <p className="text-sm font-semibold">
                      {member.name}
                      {member.you ? " (you)" : ""}
                    </p>

                    <p className="mt-1 text-xs text-mute">
                      Squad member
                    </p>
                  </div>

                  <span className={`text-xs ${
                    member.done ? "text-lime" : "text-mute"
                  }`}>
                    {member.done ? "Checked in" : "No check-in"}
                  </span>

                </div>
              ))}

            </div>
          </section>

        </>
      ) : (
        <>

          <div className="flex gap-1 rounded-xl bg-card p-1">
            {["create", "join"].map((option) => (
              <button
                key={option}
                onClick={() => setMode(option)}
                className={`flex-1 rounded-lg py-3 text-sm font-medium ${
                  mode === option
                    ? "bg-white/10 text-white"
                    : "text-mute"
                }`}
              >
                {option === "create" ? "Create squad" : "Join squad"}
              </button>
            ))}
          </div>

          <div className="space-y-4">

            <div>
              <label className="mb-2 block text-sm font-medium">
                Nickname
              </label>

              <input
                className="w-full rounded-xl border border-white/10 bg-card p-3 text-sm outline-none focus:border-lime"
                placeholder="Enter your nickname"
                maxLength={20}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            {mode === "join" && (
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Invite code
                </label>

                <input
                  className="w-full rounded-xl border border-white/10 bg-card p-3 uppercase outline-none focus:border-lime"
                  placeholder="12-character code"
                  maxLength={12}
                  value={code}
                  onChange={(e) =>
                    setCode(e.target.value.toUpperCase())
                  }
                />
              </div>
            )}

            <button
              className="btn disabled:opacity-40"
              disabled={
                loading ||
                !name.trim() ||
                (mode === "join" && code.trim().length !== 12)
              }
              onClick={join}
            >
              {loading
                ? "Connecting..."
                : mode === "create"
                  ? "Create squad"
                  : "Join squad"}
            </button>

          </div>

        </>
      )}

      {error && (
        <p className="text-sm text-red-400">{error}</p>
      )}


{user && <Cheers />}
    </main>
  );
}