"use client";

import { cn } from "@/lib/utils";
import { SECTIONS, type SectionId } from "@/data/profile";
import { useActiveSection } from "@/hooks/use-active-section";

export const LABELS: Record<SectionId, string> = {
  about: "About",
  services: "Services",
  projects: "Projects",
  certificates: "Certificates",
  contact: "Contact",
};

export function scrollToSection(id: string) {
  const section = document.getElementById(id);
  if (!section) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  section.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });

  if (!section.hasAttribute("tabindex")) section.setAttribute("tabindex", "-1");
  section.focus({ preventScroll: true });

  history.replaceState(null, "", `#${id}`);
}

export default function SectionNav() {
  const active = useActiveSection(SECTIONS);

  return (
    <nav aria-label="Sections" className="flex flex-col gap-2 [@media(max-height:760px)]:gap-0.5">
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
            className="group flex w-fit items-center gap-4 py-1 [@media(max-height:760px)]:py-0.5"
          >
            <span
              aria-hidden
              className={cn(
                "h-px transition-[width,background-color] duration-400 ease-(--ease-expo) motion-reduce:transition-colors",
                isActive
                  ? "w-16 bg-foreground"
                  : "w-8 bg-muted-foreground/50 group-hover:w-12 group-hover:bg-foreground"
              )}
            />
            <span
              className={cn(
                "text-sm transition-[translate,color] duration-400 ease-(--ease-expo) motion-reduce:transition-colors",
                isActive
                  ? "translate-x-1 text-foreground"
                  : "text-muted-foreground group-hover:text-foreground"
              )}
            >
              {LABELS[id]}
            </span>
          </a>
        );
      })}
    </nav>
  );
}
