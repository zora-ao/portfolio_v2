"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import ThemeToggle from "@/components/layout/theme-toggle";
import { LABELS, scrollToSection } from "@/components/layout/section-nav";
import { EASE_EXPO } from "@/lib/animations";
import { cn } from "@/lib/utils";
import { SECTIONS, profile, type SectionId } from "@/data/profile";
import { useActiveSection } from "@/hooks/use-active-section";

const SHOW_AFTER = 320;

/**
 * Small-screen bar that slides in once the intro block scrolls away.
 * It carries the section links that the sticky sidebar shows on desktop.
 */
export default function MobileTopBar() {
  const [visible, setVisible] = useState(false);
  const active = useActiveSection(SECTIONS) as SectionId;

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
      <div className="flex items-center justify-between px-6 pt-2">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="text-sm font-medium tracking-tight text-foreground"
        >
          {profile.name}
        </button>
        <ThemeToggle />
      </div>

      <nav
        aria-label="Sections"
        className="scrollbar-hide flex gap-5 overflow-x-auto px-6 pb-2"
      >
        {SECTIONS.map((id) => {
          const isActive = id === active;
          return (
            <a
              key={id}
              href={`#${id}`}
              aria-current={isActive ? "location" : undefined}
              onClick={(event) => {
                event.preventDefault();
                scrollToSection(id);
              }}
              className={cn(
                "relative shrink-0 py-1.5 text-sm transition-colors duration-300",
                isActive ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {LABELS[id]}
              {isActive && (
                <motion.span
                  layoutId="mobile-nav-underline"
                  aria-hidden
                  transition={{ duration: 0.4, ease: EASE_EXPO }}
                  className="absolute inset-x-0 bottom-0 h-px bg-foreground"
                />
              )}
            </a>
          );
        })}
      </nav>
    </motion.header>
  );
}
