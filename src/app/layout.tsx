import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import BottomNav from "@/components/BottomNav";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"] });

export const metadata: Metadata = { title: "Campfire", description: "Keep the fire going with friends" };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={manrope.className}>
        {/* Phone frame: stays phone-sized on laptops */}
        <div className="mx-auto flex h-dvh max-w-[400px] flex-col bg-bg">
          <main className="flex-1 overflow-y-auto p-5">{children}</main>
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
