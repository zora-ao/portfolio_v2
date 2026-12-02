"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import ThemeToggle from "@/components/layout/theme-toggle";
import { EASE_EXPO } from "@/lib/animations";
import { profile } from "@/data/profile";

const SHOW_AFTER = 320;

/** Slim bar that slides in on small screens once the intro block scrolls away. */
export default function MobileTopBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > SHOW_AFTER);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={false}
      animate={{ y: visible ? "0%" : "-100%" }}
      transition={{ duration: 0.4, ease: EASE_EXPO }}
      inert={!visible}
      className="fixed inset-x-0 top-0 z-40 border-b border-border bg-background/80 backdrop-blur lg:hidden"
    >
      <div className="flex items-center justify-between px-6 py-2">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="text-sm font-medium tracking-tight text-foreground"
        >
          {profile.name}
        </button>
        <ThemeToggle />
      </div>
    </motion.header>
  );
}
