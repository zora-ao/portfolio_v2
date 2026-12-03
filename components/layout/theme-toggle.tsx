"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";

const subscribe = () => () => {};

/**
 * next-themes owns persistence; the toggler only animates and notifies.
 *
 * The server can't know the stored theme, so until hydration finishes we
 * render the dark-default icon on both sides. That keeps the server HTML and
 * the first client render identical and avoids a hydration mismatch.
 */
export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  const theme = hydrated && resolvedTheme === "light" ? "light" : "dark";

  return (
    <AnimatedThemeToggler
      theme={theme}
      onThemeChange={setTheme}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
      className="rounded-full p-2 text-muted-foreground transition-colors hover:text-foreground [&_svg]:h-4 [&_svg]:w-4"
    />
  );
}
