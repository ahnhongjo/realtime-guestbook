import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Realtime Guestbook",
  description: "A warm, realtime digital guestbook built with Next.js and Supabase.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="bg-[#fbf6ec] text-ink">
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
