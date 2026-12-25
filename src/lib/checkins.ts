import { today } from "@/lib/squad";

export type CheckInKind = "movement" | "rest";

export type CheckIn = {
  date: string;
  kind: CheckInKind | "check-in";
};

export function getCheckIns(): CheckIn[] {
  try {
    const records: CheckIn[] = JSON.parse(
      localStorage.getItem("campfireHistory") || "[]"
    );

    const lastDone = localStorage.getItem("lastDone");

    if (lastDone && !records.some((r) => r.date === lastDone)) {
      records.push({
        date: lastDone,
        kind: "check-in",
      });
    }

    return records.sort((a, b) =>
      b.date.localeCompare(a.date)
    );
  } catch {
    return [];
  }
}

export function recordCheckIn(kind: CheckInKind) {
  const date = today();

  const records = getCheckIns().filter(
    (record) => record.date !== date
  );

  records.unshift({ date, kind });

  localStorage.setItem(
    "campfireHistory",
    JSON.stringify(records.slice(0, 90))
  );

  localStorage.setItem("lastDone", date);
}