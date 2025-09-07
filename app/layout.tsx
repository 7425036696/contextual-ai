import type { Metadata } from "next";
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
  title: "Contextual AI",
  description: "Contextual AI is a AI powered chat app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body 
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen antialiased font-sans overflow-x-hidden relative`}
      >
        {/* Enhanced Multi-layer Background */}
        <div className="fixed inset-0 -z-50">
          {/* Primary gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950" />
          
          {/* Secondary color overlay */}
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-950/30 via-purple-950/20 to-slate-950/40" />
          
          {/* Animated gradient orbs */}
          <div className="absolute top-0 -left-4 w-72 h-72 bg-gradient-to-br from-blue-600/20 to-purple-600/20 rounded-full mix-blend-multiply filter blur-3xl animate-pulse" />
          <div className="absolute top-0 -right-4 w-72 h-72 bg-gradient-to-bl from-purple-600/20 to-pink-600/20 rounded-full mix-blend-multiply filter blur-3xl animate-pulse animation-delay-2000" />
          <div className="absolute -bottom-32 left-20 w-72 h-72 bg-gradient-to-tr from-cyan-600/15 to-blue-600/15 rounded-full mix-blend-multiply filter blur-3xl animate-pulse animation-delay-4000" />
          
          {/* Subtle noise texture overlay */}
          <div className="absolute inset-0 opacity-[0.015] bg-noise mix-blend-overlay" />
          
          {/* Radial gradient for depth */}
          <div className="absolute inset-0 bg-radial-gradient from-transparent via-slate-900/20 to-slate-950/60" />
        </div>

        {/* Ambient lighting effects */}
        <div className="fixed inset-0 pointer-events-none -z-40">
          {/* Top ambient glow */}
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-full h-96 bg-gradient-to-b from-blue-500/5 via-purple-500/3 to-transparent" />
          
          {/* Side ambient glows */}
          <div className="absolute top-1/2 left-0 transform -translate-y-1/2 w-96 h-full bg-gradient-to-r from-blue-500/3 to-transparent" />
          <div className="absolute top-1/2 right-0 transform -translate-y-1/2 w-96 h-full bg-gradient-to-l from-purple-500/3 to-transparent" />
        </div>

        {/* Floating particles/stars effect */}
        <div className="fixed inset-0 pointer-events-none -z-30">
          <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-blue-400/40 rounded-full animate-pulse" />
          <div className="absolute top-1/3 right-1/3 w-1 h-1 bg-purple-400/40 rounded-full animate-pulse animation-delay-1000" />
          <div className="absolute bottom-1/4 left-1/3 w-1 h-1 bg-cyan-400/40 rounded-full animate-pulse animation-delay-2000" />
          <div className="absolute bottom-1/3 right-1/4 w-1 h-1 bg-pink-400/40 rounded-full animate-pulse animation-delay-3000" />
          <div className="absolute top-1/2 left-1/5 w-0.5 h-0.5 bg-white/30 rounded-full animate-pulse animation-delay-1500" />
          <div className="absolute top-3/4 right-1/5 w-0.5 h-0.5 bg-white/30 rounded-full animate-pulse animation-delay-2500" />
        </div>

        {/* Content container with enhanced styling */}
        <main className="relative isolate min-h-screen">
          {/* Content backdrop for better readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-900/10 to-transparent pointer-events-none" />
          
          {/* Main content wrapper */}
          <div className="relative z-10 text-white">
            {children}
          </div>
        </main>


      </body>
    </html>
  );
}