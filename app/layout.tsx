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
    default: "Carl Jasper Ramos — Full Stack Web Developer",
    template: "%s | Carl Jasper Ramos",
  },
  description:
    "Freelance full stack web developer building fast, mobile friendly business websites, redesigns, and custom Next.js web applications.",
  keywords: [
    "Carl Jasper Ramos",
    "Freelance Web Developer",
    "Full Stack Developer",
    "Business Website Redesign",
    "Next.js",
    "React",
    "TypeScript",
    "PostgreSQL",
  ],
  authors: [{ name: "Carl Jasper Ramos" }],
  creator: "Carl Jasper Ramos",
  openGraph: {
    title: "Carl Jasper Ramos — Full Stack Web Developer",
    description:
      "Fast, mobile friendly business websites and custom full stack web apps built with Next.js, TypeScript, and PostgreSQL.",
    type: "website",
    locale: "en_US",
    siteName: "Carl Jasper Ramos",
  },
  twitter: {
    card: "summary_large_image",
    title: "Carl Jasper Ramos — Full Stack Web Developer",
    description:
      "Fast, mobile friendly business websites and custom full stack web apps built with Next.js, TypeScript, and PostgreSQL.",
  },
};

export const viewport: Viewport = {
  colorScheme: "dark light",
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
