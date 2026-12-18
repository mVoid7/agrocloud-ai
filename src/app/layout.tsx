import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/providers/AppProvider";

export const metadata: Metadata = {
  title: "AgroCloud AI — Smart Agriculture Intelligence Platform",
  description:
    "Cloud-based smart agriculture intelligence, virtual IoT monitoring, weather-based irrigation, AI crop advisory, mandi analytics, and digital farm twin for Indian farmers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#f8faf9] text-slate-900">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
