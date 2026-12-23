"use client";
import { usePathname } from "next/navigation";
import { Navbar } from "./navbar";
import { Footer } from "./footer";
import { AiChatWidget } from "./ai-chat";

/** Public chrome (navbar/footer). Dashboards use their own shell instead. */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const inDashboard = pathname.startsWith("/dashboard");
  if (inDashboard) {
    return (
      <>
        <div className="flex-1">{children}</div>
        <AiChatWidget />
      </>
    );
  }
  return (
    <>
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer />
      <AiChatWidget />
    </>
  );
}
