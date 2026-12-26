"use client";

import { useEffect, useState } from "react";
import { WifiOff, CloudUpload } from "lucide-react";

import {
  getPendingCheckIn,
  syncPendingCheckIn,
} from "@/lib/offline-sync";

export default function SyncBanner() {
  const [offline, setOffline] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let stopped = false;
    let syncing = false;

    async function refresh() {
      if (stopped) return;

      const disconnected = !navigator.onLine;
      const queued = getPendingCheckIn();

      setOffline(disconnected);
      setPending(Boolean(queued));

      if (!queued || disconnected || syncing) return;

      syncing = true;

      try {
        await syncPendingCheckIn();

        if (!stopped) {
          setPending(Boolean(getPendingCheckIn()));
        }
      } catch {
        // Retain the pending check-in for the next attempt.
      } finally {
        syncing = false;
      }
    }

    refresh();

    window.addEventListener("online", refresh);
    window.addEventListener("offline", refresh);

    const timer = setInterval(refresh, 5000);

    return () => {
      stopped = true;

      clearInterval(timer);

      window.removeEventListener("online", refresh);
      window.removeEventListener("offline", refresh);
    };
  }, []);

  if (!offline && !pending) return null;

  return (
    <div
      role="status"
      className="mb-5 flex items-center gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3"
    >

      {offline ? (
        <WifiOff size={19} className="shrink-0 text-amber-400" />
      ) : (
        <CloudUpload size={19} className="shrink-0 text-amber-400" />
      )}

      <div>
        <p className="text-xs font-semibold text-amber-400">
          {offline ? "Offline" : "Sync pending"}
        </p>

        <p className="mt-1 text-xs text-mute">
          {pending
            ? "Check-in saved locally. Waiting to synchronise."
            : "Some online features may be unavailable."}
        </p>
      </div>

    </div>
  );
}