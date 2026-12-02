"use client";

import { useTheme } from "next-themes";

import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";

/** next-themes owns persistence; the toggler only animates and notifies. */
export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <AnimatedThemeToggler
      theme={theme === "light" ? "light" : "dark"}
      onThemeChange={setTheme}
      aria-label="Toggle theme"
      className="rounded-full p-2 text-muted-foreground transition-colors hover:text-foreground [&_svg]:h-4 [&_svg]:w-4"
    />
  );
}
