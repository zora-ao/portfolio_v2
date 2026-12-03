"use client";

import { motion } from "framer-motion";

import { cn } from "@/lib/utils";
import { EASE_EXPO } from "@/lib/animations";
import { SECTIONS, type SectionId } from "@/data/profile";

export const LABELS: Record<SectionId, string> = {
  about: "About",
  projects: "Projects",
  certificates: "Certificates",
  music: "Music",
  contact: "Contact",
};

/**
 * Scrolls to a section, then moves keyboard focus there so the next Tab
 * continues inside that section instead of jumping back to the nav.
 */
export function scrollToSection(id: string) {
  const section = document.getElementById(id);
  if (!section) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  section.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });

  if (!section.hasAttribute("tabindex")) section.setAttribute("tabindex", "-1");
  section.focus({ preventScroll: true });

  history.replaceState(null, "", `#${id}`);
}

export default function SectionNav({ active }: { active: SectionId }) {
  return (
    <nav aria-label="Sections" className="flex flex-col gap-2">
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
            className="group flex w-fit items-center gap-4 py-1"
          >
            <motion.span
              aria-hidden
              animate={{ width: isActive ? 64 : 32 }}
              transition={{ duration: 0.4, ease: EASE_EXPO }}
              className={cn(
                "h-px transition-[background-color,width] duration-300",
                isActive
                  ? "bg-foreground"
                  : "bg-muted-foreground/50 group-hover:w-12! group-hover:bg-foreground"
              )}
            />
            <motion.span
              animate={{ x: isActive ? 4 : 0 }}
              transition={{ duration: 0.4, ease: EASE_EXPO }}
              className={cn(
                "text-sm transition-colors duration-300",
                isActive
                  ? "text-foreground"
                  : "text-muted-foreground group-hover:text-foreground"
              )}
            >
              {LABELS[id]}
            </motion.span>
          </a>
        );
      })}
    </nav>
  );
}
