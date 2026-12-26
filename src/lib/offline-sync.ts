import { me, today } from "@/lib/squad";
import { recordCheckIn, type CheckInKind } from "@/lib/checkins";

const KEY = "campfirePendingCheckIn";

type Pending = {
  memberId: string;
  date: string;
};

type SyncResult = "none" | "local" | "pending" | "synced";

export function getPendingCheckIn(): Pending | null {
  try {
    const data = JSON.parse(
      localStorage.getItem(KEY) || "null"
    );

    if (
      !data ||
      typeof data.memberId !== "string" ||
      data.date !== today()
    ) {
      localStorage.removeItem(KEY);
      return null;
    }

    return data;
  } catch {
    return null;
  }
}

function clearPending(pending: Pending) {
  const current = getPendingCheckIn();

  if (
    current?.memberId === pending.memberId &&
    current.date === pending.date
  ) {
    localStorage.removeItem(KEY);
  }
}

export async function syncPendingCheckIn(): Promise<SyncResult> {
  const pending = getPendingCheckIn();

  if (!pending) return "none";

  const user = me();

  if (!user || user.id !== pending.memberId) {
    clearPending(pending);
    return "local";
  }

  if (!navigator.onLine) {
    return "pending";
  }

  try {
    const res = await fetch("/api/squad", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        action: "done",
        expectedMemberId: pending.memberId,
        expectedDate: pending.date,
      }),

      signal: AbortSignal.timeout(5000),
    });

    if (res.ok) {
      clearPending(pending);
      return "synced";
    }

    if (res.status < 500 && res.status !== 429) {
      clearPending(pending);
      return "local";
    }

    return "pending";
  } catch {
    return "pending";
  }
}

export async function saveCheckIn(
  kind: CheckInKind
): Promise<SyncResult> {
  // Always save the personal record first
  recordCheckIn(kind);

  const user = me();

  if (!user) {
    return "local";
  }

  localStorage.setItem(
    KEY,
    JSON.stringify({
      memberId: user.id,
      date: localStorage.getItem("lastDone") || today(),
    })
  );

  // Attempt shared synchronisation
  return syncPendingCheckIn();
}