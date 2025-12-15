import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "ShotPilot",
    template: "%s | ShotPilot",
  },
  description: " Adaptive brand scene director built for the Fibo Hackathon.",
  icons: {
    icon: "/logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <div className="app-shell">
          <aside className="sidebar">
            <div className="sidebar-header">
              <div className="sidebar-logo">
                <Image src="/logo.svg" alt="App logo" width={36} height={36} />
              </div>
              <div className="sidebar-title">
                <span className="sidebar-title-main">ShotPilot</span>
                <span className="sidebar-title-sub">Scene planner</span>
              </div>
            </div>
            <nav className="sidebar-nav">
              <Link href="/" className="sidebar-link">
                Home
              </Link>
              <Link href="/about" className="sidebar-link">
                About
              </Link>
              <Link href="/history" className="sidebar-link">
                History
              </Link>
            </nav>
          </aside>
          <main className="main-content">{children}</main>
        </div>
      </body>
    </html>
  );
}
