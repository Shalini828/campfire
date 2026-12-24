export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

export type Member = { name: string; done: boolean; you: boolean };

export const me = (): { id: string; code: string } | null =>
  JSON.parse(localStorage.getItem("me") || "null");

export async function loadSquad(): Promise<Member[]> {
  const user = me();
  if (user) {
    const res = await fetch(`/api/squad?code=${user.code}&id=${user.id}`);
    if (res.ok) {
      const list: Member[] = await res.json();
      if (list.length > 1) return list;
    }
  }
  // Solo: show clearly labelled demo friends
  return [
    { name: "You", done: localStorage.getItem("lastDone") === today(), you: true },
    { name: "Aman (demo)", done: true, you: false },
    { name: "Priya (demo)", done: false, you: false },
  ];
}