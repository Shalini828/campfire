"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  ["/", "Today"],
  ["/food", "Food"],
  ["/squad", "Squad"],
  ["/progress", "Progress"],
];

export default function BottomNav() {
  const path = usePathname();
  return (
    <nav className="flex justify-around border-t border-card-2 py-4 text-sm font-semibold">
      {tabs.map(([href, label]) => (
        <Link key={href} href={href} className={path === href ? "text-lime" : "text-mute"}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
