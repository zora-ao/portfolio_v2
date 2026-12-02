"use client";

import { motion } from "framer-motion";

import { cn } from "@/lib/utils";
import { EASE_EXPO } from "@/lib/animations";
import { SECTIONS, type SectionId } from "@/data/profile";

export function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  history.replaceState(null, "", `#${id}`);
}

export default function SectionNav({ active }: { active: SectionId }) {
  return (
    <nav aria-label="Sections" className="flex flex-col gap-4">
      {SECTIONS.map((id) => {
        const isActive = id === active;

        return (
          <a
            key={id}
            href={`#${id}`}
            aria-current={isActive ? "true" : undefined}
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
                "font-mono text-xs uppercase tracking-[0.2em] transition-colors duration-300",
                isActive
                  ? "text-foreground"
                  : "text-muted-foreground group-hover:text-foreground"
              )}
            >
              {id}
            </motion.span>
          </a>
        );
      })}
    </nav>
  );
}
