"use client";

import { useEffect, useState } from "react";

import ThemeToggle from "@/components/layout/theme-toggle";
import SnowToggle from "@/components/seasonal/snow-toggle";
import CommandTrigger from "@/components/command/command-trigger";
import { LABELS, scrollToSection } from "@/components/layout/section-nav";
import { cn } from "@/lib/utils";
import { SECTIONS, profile, type SectionId } from "@/data/profile";
import { useActiveSection } from "@/hooks/use-active-section";

const SHOW_AFTER = 320;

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
    <header
      inert={!visible}
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b border-border bg-background/80 backdrop-blur transition-transform duration-400 ease-(--ease-expo) motion-reduce:transition-none lg:hidden",
        !visible && "-translate-y-full"
      )}
    >
      <div className="flex items-center justify-between px-6 pt-2">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="text-sm font-medium tracking-tight text-foreground"
        >
          {profile.name}
        </button>
        <div className="flex items-center">
          <CommandTrigger variant="icon" />
          <SnowToggle />
          <ThemeToggle />
        </div>
      </div>

      <nav
        aria-label="Sections"
        className="tab-underline scrollbar-hide flex gap-4 overflow-x-auto px-6 pb-2"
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
                "shrink-0 py-1.5 text-sm transition-colors duration-300",
                isActive ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {LABELS[id]}
            </a>
          );
        })}
      </nav>
    </header>
  );
}
