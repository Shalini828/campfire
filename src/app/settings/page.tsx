"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  Download,
  Trash2,
} from "lucide-react";

import { getRecipes } from "@/lib/recipes";

const personalKeys = [
  "plan",
  "lastDone",
  "campfireHistory",
  "campfirePreferences",
  "movementPreferences",
  "campfireRecipes",
  "foodPhoto",
  "foodTitle",
  "foodNote",
];

type Profile = {
  id: string;
  code: string;
  name: string;
  account_handle: string | null;
};

export default function Settings() {
  const [member, setMember] = useState<Profile | null>(null);

  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/auth");
        const data = await res.json();

        if (!res.ok) throw new Error();

        setMember(data.member);
        setName(data.member?.name || "");
      } catch {
        setError("Could not load profile.");
      }
    }

    load();
  }, []);

  async function update(body: object) {
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Update failed.");
      }

      setMember(data.member);
      localStorage.setItem("me", JSON.stringify(data.member));

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setNotice("Changes saved successfully.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Try again.");
    } finally {
      setBusy(false);
    }
  }

  function changePassword() {
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    update({
      action: "password",
      currentPassword,
      newPassword,
    });
  }

  function exportData() {
    try {
      const data = {
        exportedAt: new Date().toISOString(),

        recipes: getRecipes(),

        movementPlan: localStorage.getItem("plan"),

        movementPreferences:
          localStorage.getItem("movementPreferences"),

        recommendationPreferences:
          localStorage.getItem("campfirePreferences"),

        checkInHistory:
          localStorage.getItem("campfireHistory"),
      };

      const blob = new Blob(
        [JSON.stringify(data, null, 2)],
        { type: "application/json" }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "campfire-personal-data.json";

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      setNotice("Your local data export is ready.");
    } catch {
      setError("Could not export data.");
    }
  }

  function clearData() {
    if (!window.confirm(
      "Delete all saved recipes, movement preferences and check-in history from this browser?"
    )) return;

    personalKeys.forEach(
      (key) => localStorage.removeItem(key)
    );

    setNotice("Local personal data cleared.");
  }

  return (
    <main className="space-y-6 pb-6">

      <Link
        href="/account"
        className="flex items-center gap-2 text-sm text-mute"
      >
        <ArrowLeft size={17} />
        Profile
      </Link>

      <h1 className="text-[28px] font-bold tracking-tight">
        Settings
      </h1>

      {member && (
        <section className="space-y-4 rounded-2xl border border-white/10 bg-card p-5">

          <h2 className="font-semibold">
            Personal profile
          </h2>

          <label className="block text-xs text-mute">
            Display nickname
          </label>

          <input
            value={name}
            maxLength={20}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/20 p-3 text-sm outline-none focus:border-lime"
          />

          <button
            className="btn disabled:opacity-40"
            disabled={busy || !name.trim()}
            onClick={() => update({
              action: "profile",
              name,
            })}
          >
            Save profile
          </button>

        </section>
      )}

      {member?.account_handle && (
        <details className="rounded-2xl border border-white/10 bg-card p-5">

          <summary className="cursor-pointer font-semibold">
            Change password
          </summary>

          <div className="mt-4 space-y-3">

            <input
              type="password"
              autoComplete="current-password"
              placeholder="Current password"
              value={currentPassword}
              onChange={(e) =>
                setCurrentPassword(e.target.value)
              }
              className="w-full rounded-xl border border-white/10 bg-black/20 p-3 text-sm"
            />

            <input
              type="password"
              autoComplete="new-password"
              placeholder="New password"
              value={newPassword}
              onChange={(e) =>
                setNewPassword(e.target.value)
              }
              className="w-full rounded-xl border border-white/10 bg-black/20 p-3 text-sm"
            />

            <input
              type="password"
              autoComplete="new-password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(e.target.value)
              }
              className="w-full rounded-xl border border-white/10 bg-black/20 p-3 text-sm"
            />

            <button
              className="btn disabled:opacity-40"
              disabled={
                busy ||
                currentPassword.length < 12 ||
                newPassword.length < 12 ||
                newPassword.length > 128
              }
              onClick={changePassword}
            >
              Update password
            </button>

          </div>

        </details>
      )}

      <section>

        <h2 className="mb-3 font-semibold">
          Privacy & data
        </h2>

        <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-card">

          <button
            onClick={exportData}
            className="flex w-full items-center gap-3 p-4 text-left text-sm"
          >
            <Download size={19} className="text-lime" />

            <div>
              Export personal data

              <p className="mt-1 text-xs text-mute">
                Download your recipes and local history.
              </p>
            </div>

          </button>

          <button
            onClick={clearData}
            className="flex w-full items-center gap-3 p-4 text-left text-sm text-red-400"
          >
            <Trash2 size={19} />

            <div>
              Clear local data

              <p className="mt-1 text-xs text-mute">
                Remove personal data from this browser.
              </p>
            </div>

          </button>

        </div>

        <p className="mt-3 text-xs text-mute">
          Local-data controls do not delete your account
          or shared squad records.
        </p>

      </section>

      {notice && (
        <p className="rounded-xl bg-lime/10 p-3 text-sm text-lime">
          {notice}
        </p>
      )}

      {error && (
        <p className="rounded-xl bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </p>
      )}

    </main>
  );
}