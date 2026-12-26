"use client";

import { useEffect, useState } from "react";
import {
  Copy,
  Link2,
  RefreshCw,
  ChevronDown,
} from "lucide-react";

import { me, today, type Member } from "@/lib/squad";
import Cheers from "@/components/Cheers";

type Identity = {
  id: string;
  code: string;
};

export default function Squad() {
  const [user, setUser] = useState<Identity | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [mode, setMode] = useState<"create" | "join">("create");

  const [manage, setManage] = useState(false);
  const [switchMode, setSwitchMode] = useState<
    "create" | "join"
  >("join");

  const [switchCode, setSwitchCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  async function refresh() {
    try {
      const res = await fetch("/api/squad", {
        cache: "no-store",
      });

      if (!res.ok) throw new Error("Could not load squad.");

      setMembers(await res.json());
    } catch {
      setError("Could not load squad.");
    }
  }

  useEffect(() => {
    async function initialise() {
      try {
        let existing = me();

        const res = await fetch("/api/auth", {
          cache: "no-store",
        });

        if (res.ok) {
          const data = await res.json();

          existing = data.member;

          if (existing) {
            localStorage.setItem(
              "me",
              JSON.stringify(existing)
            );
          } else {
            localStorage.removeItem("me");
          }
        }

        const invite = new URLSearchParams(
          window.location.search
        ).get("invite")?.toUpperCase();

        if (existing) {
          setUser(existing);
          await refresh();

          if (
            invite &&
            /^[A-F0-9]{12}$/.test(invite) &&
            invite !== existing.code
          ) {
            setManage(true);
            setSwitchCode(invite);
          }
        } else if (
          invite &&
          /^[A-F0-9]{12}$/.test(invite)
        ) {
          setMode("join");
          setCode(invite);
        }
      } catch {
        setError("Could not load membership.");
      } finally {
        setChecking(false);
      }
    }

    initialise();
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
          name,
          code: mode === "join" ? code : "",
          done: localStorage.getItem("lastDone") === today(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Could not join.");
      }

      localStorage.setItem("me", JSON.stringify(data));
      setUser(data);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function changeSquad() {
    if (!window.confirm(
      "Leave your current squad and switch? Your previous cheers will stay in that squad."
    )) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/squad", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "switch",
          mode: switchMode,
          code: switchCode,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Could not switch.");
      }

      localStorage.setItem("me", JSON.stringify(data));

      setUser(data);
      setMembers([]);
      setManage(false);
      setSwitchCode("");

      await refresh();

      setNotice("Squad updated.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function copyInvite(asLink: boolean) {
    if (!user) return;

    try {
      const value = asLink
        ? `${window.location.origin}/squad?invite=${user.code}`
        : user.code;

      await navigator.clipboard.writeText(value);

      setNotice(asLink ? "Invite link copied." : "Code copied.");
    } catch {
      setError("Could not copy. Copy the code manually.");
    }
  }

  if (checking) {
    return (
      <p className="py-10 text-center text-sm text-mute">
        Loading squad...
      </p>
    );
  }

  return (
    <main className="space-y-6 pb-6">

      <header>
        <h1 className="text-[28px] font-bold tracking-tight">
          Squad
        </h1>

        <p className="mt-1 text-sm text-mute">
          Your shared community
        </p>
      </header>

      {user ? (
        <>

          <section className="rounded-2xl border border-white/10 bg-card p-5">

            <p className="text-xs text-mute">
              Private invitation code
            </p>

            <p className="mt-3 break-all font-mono text-xl font-bold tracking-widest text-lime">
              {user.code}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2">

              <button
                onClick={() => copyInvite(false)}
                className="flex items-center justify-center gap-2 rounded-lg border border-white/10 p-3 text-xs"
              >
                <Copy size={15} />
                Copy code
              </button>

              <button
                onClick={() => copyInvite(true)}
                className="flex items-center justify-center gap-2 rounded-lg bg-lime/10 p-3 text-xs text-lime"
              >
                <Link2 size={16} />
                Copy invite link
              </button>

            </div>

            <p className="mt-3 text-xs text-mute">
              Share privately with trusted friends.
            </p>

          </section>

          <section>

            <div className="mb-3 flex items-center justify-between">

              <h2 className="text-base font-semibold">
                Members ({members.length})
              </h2>

              <button
                aria-label="Refresh members"
                onClick={refresh}
                className="text-lime"
              >
                <RefreshCw size={17} />
              </button>

            </div>

            <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-card">

              {members.map((member, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-4"
                >

                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-sm font-semibold">
                    {member.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="flex-1 text-sm font-medium">
                    {member.name}
                    {member.you ? " (you)" : ""}
                  </div>

                  <span className={`text-xs ${
                    member.done ? "text-lime" : "text-mute"
                  }`}>
                    {member.done ? "Checked in" : "—"}
                  </span>

                </div>
              ))}

            </div>

          </section>

          <Cheers key={user.code} />

          <section className="rounded-xl border border-white/10 bg-card p-4">

            <button
              onClick={() => setManage(!manage)}
              className="flex w-full items-center justify-between text-sm font-semibold"
            >
              Manage squad

              <ChevronDown
                size={18}
                className={manage ? "rotate-180" : ""}
              />
            </button>

            {manage && (
              <div className="mt-4 space-y-3">

                <div className="grid grid-cols-2 gap-2">

                  {(["join", "create"] as const).map((option) => (
                    <button
                      key={option}
                      onClick={() => setSwitchMode(option)}
                      className={`rounded-lg border p-3 text-xs ${
                        switchMode === option
                          ? "border-lime text-lime"
                          : "border-white/10 text-mute"
                      }`}
                    >
                      {option === "join"
                        ? "Join another"
                        : "Create new"}
                    </button>
                  ))}

                </div>

                {switchMode === "join" && (
                  <input
                    value={switchCode}
                    maxLength={12}
                    onChange={(e) =>
                      setSwitchCode(e.target.value.toUpperCase())
                    }
                    placeholder="Invite code"
                    className="w-full rounded-lg border border-white/10 bg-black/20 p-3 text-sm uppercase"
                  />
                )}

                <button
                  className="btn disabled:opacity-40"
                  disabled={
                    loading ||
                    (switchMode === "join" &&
                      switchCode.length !== 12)
                  }
                  onClick={changeSquad}
                >
                  {loading ? "Updating..." : "Switch squad"}
                </button>

              </div>
            )}

          </section>

        </>
      ) : (
        <>

          <div className="grid grid-cols-2 gap-2 rounded-xl bg-card p-1">

            {(["create", "join"] as const).map((option) => (
              <button
                key={option}
                onClick={() => setMode(option)}
                className={`rounded-lg py-3 text-sm ${
                  mode === option
                    ? "bg-white/10"
                    : "text-mute"
                }`}
              >
                {option === "create" ? "Create" : "Join"}
              </button>
            ))}

          </div>

          <input
            value={name}
            maxLength={20}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your nickname"
            className="w-full rounded-xl border border-white/10 bg-card p-4 text-sm"
          />

          {mode === "join" && (
            <input
              value={code}
              maxLength={12}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Invitation code"
              className="w-full rounded-xl border border-white/10 bg-card p-4 text-sm uppercase"
            />
          )}

          <button
            className="btn disabled:opacity-40"
            onClick={join}
            disabled={
              loading ||
              !name.trim() ||
              (mode === "join" && code.length !== 12)
            }
          >
            {loading
              ? "Connecting..."
              : mode === "create"
                ? "Create squad"
                : "Join squad"}
          </button>

        </>
      )}

      {notice && <p className="text-sm text-lime">{notice}</p>}
      {error && <p className="text-sm text-red-400">{error}</p>}

    </main>
  );
}