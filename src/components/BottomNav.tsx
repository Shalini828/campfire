"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Home,
  Utensils,
  Users,
  BarChart3,
  UserRound,
} from "lucide-react";

const tabs = [
  { label: "Today", href: "/", icon: Home },
  { label: "Food", href: "/food", icon: Utensils },
  { label: "Squad", href: "/squad", icon: Users },
  { label: "Progress", href: "/progress", icon: BarChart3 },
  { label: "Profile", href: "/account", icon: UserRound },
];

export default function BottomNav() {
  const pathname = usePathname();

  if (pathname === "/welcome") return null;

  const todayRoutes = [
    "/",
    "/shift",
    "/camera",
    "/workout",
    "/onboarding",
  ];

  return (
    <nav
      aria-label="Main navigation"
      className="grid shrink-0 grid-cols-5 border-t border-white/10 bg-bg px-2 pt-2 pb-[max(10px,env(safe-area-inset-bottom))] lg:flex lg:w-56 lg:flex-col lg:gap-2 lg:border-r lg:border-t-0 lg:px-4 lg:py-7"
    >

      {/* Desktop brand */}

      <Link
        href="/"
        className="mb-8 hidden items-center gap-3 px-2 lg:flex"
      >
        <img
          src="/icon-192.png"
          alt="Campfire"
          className="h-10 w-10 rounded-xl"
        />

        <span className="text-xl font-bold">
          Campfire<span className="text-lime">.</span>
        </span>
      </Link>

      {tabs.map(({ label, href, icon: Icon }) => {
        const active =
          href === "/"
            ? todayRoutes.includes(pathname)
            : href === "/account"
              ? ["/account", "/settings"].includes(pathname)
              : pathname === href;

        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 transition-colors lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:py-3 ${
              active
                ? "text-lime lg:bg-lime/10"
                : "text-mute hover:text-white lg:hover:bg-white/5"
            }`}
          >

            <div
              className={`rounded-xl px-3 py-1 lg:bg-transparent lg:p-0 ${
                active ? "bg-lime/10" : ""
              }`}
            >
              <Icon size={21} strokeWidth={1.8} />
            </div>

            <span className="text-[10px] font-medium lg:text-sm">
              {label}
            </span>

          </Link>
        );
      })}

    </nav>
  );
}