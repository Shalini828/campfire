"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { me } from "@/lib/squad";

type Cheer = {
  id: string;
  message: string;
  created_at: string;
};

const messages = [
  "Nice work!",
  "Take your time!",
  "We are in this together!",
  "Enjoy your rest!",
];

async function request(
  id: string,
  action: string,
  message?: string
): Promise<Cheer[]> {
  const res = await fetch("/api/cheers", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ id, action, message }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Could not connect.");
  }

  return data.cheers;
}

export default function Cheers() {
  const [id, setId] = useState("");
  const [cheers, setCheers] = useState<Cheer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const user = me();

    if (!user) return;

    setId(user.id);

    async function refresh() {
      try {
        setCheers(await request(user!.id, "list"));
      } catch {
        setError("Could not load cheers.");
      }
    }

    refresh();

    const timer = setInterval(refresh, 15000);

    return () => clearInterval(timer);
  }, []);

  async function send(message: string) {
    setLoading(true);
    setError("");

    try {
      setCheers(await request(id, "send", message));
    } catch {
      setError("Could not send cheer. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-3">

      <h2 className="text-base font-semibold">
        Squad cheers
      </h2>

      <div className="rounded-2xl border border-white/10 bg-card p-4">

        {!id ? (
          <Link href="/squad" className="text-sm text-lime">
            Join a squad to send cheers →
          </Link>
        ) : (
          <>

            <p className="mb-3 text-xs text-mute">
              Send some encouragement to your squad.
            </p>

            <div className="grid grid-cols-2 gap-2">
              {messages.map((message) => (
                <button
                  key={message}
                  disabled={loading}
                  onClick={() => send(message)}
                  className="rounded-lg border border-white/10 p-3 text-xs transition-colors hover:border-lime hover:text-lime disabled:opacity-40"
                >
                  {message}
                </button>
              ))}
            </div>

            <div className="mt-5 space-y-3 border-t border-white/10 pt-4">
              <p className="text-xs font-semibold text-mute">
                Recent cheers
              </p>

              {cheers.length === 0 && (
                <p className="text-sm text-mute">
                  No cheers yet.
                </p>
              )}

              {cheers.slice(0, 4).map((cheer) => (
                <div
                  key={cheer.id}
                  className="rounded-lg bg-white/5 p-3"
                >
                  <p className="text-sm">{cheer.message}</p>

                  <p className="mt-1 text-xs text-mute">
                    {new Date(cheer.created_at).toLocaleTimeString(
                      [],
                      {
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    )}
                  </p>
                </div>
              ))}
            </div>

          </>
        )}

        {error && (
          <p className="mt-3 text-xs text-red-400">
            {error}
          </p>
        )}

      </div>
    </section>
  );
}