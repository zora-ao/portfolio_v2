"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { EASE_EXPO } from "@/lib/animations";
import type { Project } from "@/types/project";

interface ProjectRowProps {
  project: Project;
  index: number;
  dimmed: boolean;
  onHover: (project: Project | null) => void;
  onSelect: (project: Project) => void;
}

/**
 * The title is the real <button>; its ::after overlay stretches over the
 * whole row so the row stays clickable, while the description stays
 * readable to screen readers and the external link stays a sibling
 * (never nested inside an interactive element).
 */
export default function ProjectRow({
  project,
  index,
  dimmed,
  onHover,
  onSelect,
}: ProjectRowProps) {
  const href = project.live ?? project.github;

  return (
    <motion.div
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") onHover(project);
      }}
      onPointerLeave={() => onHover(null)}
      initial="rest"
      whileHover="hover"
      className={cn(
        "group relative grid grid-cols-[2.5rem_1fr_auto] gap-x-4 border-t border-border py-7 transition-opacity duration-300",
        dimmed && "opacity-40"
      )}
    >
      <span className="pt-1.5 font-mono text-xs text-muted-foreground">
        {String(index + 1).padStart(2, "0")}
      </span>

      <div className="min-w-0">
        <motion.div
          variants={{ rest: { x: 0 }, hover: { x: 6 } }}
          transition={{ duration: 0.4, ease: EASE_EXPO }}
          className="flex flex-wrap items-baseline gap-x-3 gap-y-1"
        >
          <h3 className="text-xl font-medium text-foreground transition-colors duration-300 group-hover:text-brand">
            <button
              type="button"
              onClick={() => onSelect(project)}
              aria-label={`Preview ${project.title} screenshot`}
              className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-ring"
            >
              {project.title}
            </button>
          </h3>
          <span className="font-mono text-xs text-muted-foreground">
            {project.category}
          </span>
        </motion.div>

        <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
          {project.description}
        </p>

        <p className="mt-3 font-mono text-xs text-muted-foreground/80">
          {project.tech.map((tech) => tech.name).join(" · ")}
        </p>
      </div>

      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${project.title} on ${project.live ? "the web" : "GitHub"}`}
          onClick={() => onHover(null)}
          className="relative z-10 h-fit rounded-full p-1.5 text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
      ) : (
        <span />
      )}
    </motion.div>
  );
}
