import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import BottomNav from "@/components/BottomNav";
import SyncBanner from "@/components/SyncBanner";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Campfire",
  description: "Find your pace. Keep your circle.",
  applicationName: "Campfire",
  icons: {
    icon: "/icon-192.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#080b08",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${manrope.className} bg-bg antialiased`}>
        <div className="mx-auto flex h-dvh w-full max-w-[1280px] flex-col lg:flex-row-reverse">
          <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
            <div className="mx-auto w-full max-w-[760px] px-5 py-5 sm:px-8 lg:px-10 lg:py-8">
              <SyncBanner />
              {children}
            </div>
          </div>

          <BottomNav />
        </div>
      </body>
    </html>
  );
}
