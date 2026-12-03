import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/providers/theme-provider";
import SnowLayer from "@/components/seasonal/snow-layer";
import StringLights from "@/components/seasonal/string-lights";
import CommandController from "@/components/command/command-controller";
import { profile } from "@/data/profile";

const grotesk = Schibsted_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(profile.url),
  other: { "text-scale": "scale" },
  title: {
    default: "Carl Jasper Ramos — Full Stack Developer",
    template: "%s | Carl Jasper Ramos",
  },
  description:
    "Portfolio of Carl Jasper Ramos, Computer Science student and full stack developer building modern web applications with Next.js, React, and cloud databases.",
  keywords: [
    "Carl Jasper Ramos",
    "Full Stack Developer",
    "Portfolio",
    "Next.js",
    "React",
    "TypeScript",
    "Computer Science",
  ],
  authors: [{ name: "Carl Jasper Ramos" }],
  creator: "Carl Jasper Ramos",
  openGraph: {
    title: "Carl Jasper Ramos — Full Stack Developer",
    description:
      "Computer Science student building modern full stack web applications.",
    type: "website",
    locale: "en_US",
    siteName: "Carl Jasper Ramos",
  },
  twitter: {
    card: "summary_large_image",
    title: "Carl Jasper Ramos — Full Stack Developer",
    description:
      "Computer Science student building modern full stack web applications.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={cn("antialiased", grotesk.variable, "font-sans")}
    >
      <body className="min-h-screen">
        <Toaster />
        <ThemeProvider>
          <StringLights />
          {children}
          <SnowLayer />
          <CommandController />
        </ThemeProvider>
      </body>
    </html>
  );
}
