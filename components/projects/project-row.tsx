"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { SiGithub } from "@icons-pack/react-simple-icons";

import { cn } from "@/lib/utils";
import { EASE_EXPO } from "@/lib/animations";
import type { Project } from "@/types/project";

interface ProjectRowProps {
  project: Project;
  dimmed: boolean;
  onHover: (project: Project | null) => void;
  onSelect: (project: Project) => void;
}

export default function ProjectRow({
  project,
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
        "group relative grid grid-cols-[1fr_auto] gap-x-6 border-t border-border py-8 transition-opacity duration-300",
        dimmed && "opacity-40"
      )}
    >
      <div className="min-w-0">
        <motion.div
          variants={{ rest: { x: 0 }, hover: { x: 6 } }}
          transition={{ duration: 0.4, ease: EASE_EXPO }}
          className="flex flex-wrap items-baseline gap-x-3 gap-y-1"
        >
          <h3 className="text-2xl font-semibold tracking-tight text-foreground">
            <button
              type="button"
              onClick={() => onSelect(project)}
              aria-label={`Preview ${project.title} screenshot`}
              className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-ring"
            >
              {project.title}
            </button>
          </h3>
          <span className="text-sm text-muted-foreground">
            {project.category}
          </span>
        </motion.div>

        <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
          {project.description}
        </p>

        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
          {project.tech.map(({ name, icon: Icon }) => (
            <li key={name} className="flex items-center gap-1.5">
              <Icon size={13} aria-hidden />
              {name}
            </li>
          ))}
        </ul>
      </div>

      <div className="relative z-10 flex h-fit items-center gap-1">
        {project.github && project.live && (
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View ${project.title} code on GitHub`}
            title="Code on GitHub"
            onClick={() => onHover(null)}
            className="rounded-full p-1.5 text-muted-foreground transition-colors hover:text-foreground"
          >
            <SiGithub size={15} aria-hidden />
          </a>
        )}
        {href && (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${project.title} on ${project.live ? "the web" : "GitHub"}`}
            title={project.live ? "Live site" : "Code on GitHub"}
            onClick={() => onHover(null)}
            className="rounded-full p-1.5 text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        )}
      </div>
    </motion.div>
  );
}
