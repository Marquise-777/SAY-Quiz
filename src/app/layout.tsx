import type { Metadata } from "next";
import { Cinzel, Montserrat } from "next/font/google";
import Sidebar from "@/components/Sidebar";
import "./globals.css";

const cinzel = Cinzel({ subsets: ["latin"], weight: ["600", "800"], variable: "--font-display" });
const montserrat = Montserrat({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "SAY Zonuam Corps – Berampu Night",
  description: "Quiz & games for Salvation Army Youth, Zonuam Corps",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cinzel.variable} ${montserrat.variable}`}>
      <body>
        <div className="shell">
          <Sidebar />
          <main className="main">{children}</main>
        </div>
      </body>
    </html>
  );
}
