"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";

const subscribe = () => () => {};

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  const theme = hydrated && resolvedTheme === "light" ? "light" : "dark";

  useEffect(() => {
    if (!hydrated) return;
    const meta = document.querySelector<HTMLMetaElement>(
      'meta[name="color-scheme"]'
    );
    if (meta) meta.content = theme;
  }, [hydrated, theme]);

  return (
    <AnimatedThemeToggler
      theme={theme}
      onThemeChange={setTheme}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
      className="rounded-full p-2 text-muted-foreground transition-colors hover:text-foreground [&_svg]:h-4 [&_svg]:w-4"
    />
  );
}
