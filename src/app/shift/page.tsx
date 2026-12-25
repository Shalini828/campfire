import Link from "next/link";
import CampfireShift from "@/components/CampfireShift";

export default function Shift() {
  return (
    <main className="space-y-6 pb-6">
      <Link href="/" className="text-sm text-mute">
        ← Back to Today
      </Link>

      <CampfireShift />
    </main>
  );
}