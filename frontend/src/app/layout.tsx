import type { Metadata } from "next";
import { Geist, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import { RouteAuthGuard } from "@/components/ui/RouteAuthGuard";
import "./globals.css";

// src/app/layout.tsx

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Código da sala (font-mono): JetBrains Mono, como no canvas
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Avalia - Sistema PBL",
  description: "Gerenciamento de salas e notas para projetos PBL",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${geistSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg text-on-surface">
        <ThemeProvider />
        <RouteAuthGuard />
        {children}
      </body>
    </html>
  );
}
