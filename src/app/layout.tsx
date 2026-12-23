import type { Metadata } from "next";
import { Instrument_Serif, Inter } from "next/font/google";
import { Toaster } from "sonner";
import { SiteChrome } from "@/components/site-chrome";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"], weight: "400", variable: "--font-instrument", display: "swap",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "CaterPro — Catering Services in Bangladesh", template: "%s | CaterPro" },
  description:
    "Book trusted catering partners for weddings, corporate events and celebrations across Bangladesh. Compare menus per person and pay only after your event is completed.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${instrumentSerif.variable} ${inter.variable}`}>
      <body className="flex min-h-dvh flex-col antialiased">
        <SiteChrome>{children}</SiteChrome>
        <Toaster richColors position="top-center" toastOptions={{ style: { borderRadius: 14 } }} />
      </body>
    </html>
  );
}
