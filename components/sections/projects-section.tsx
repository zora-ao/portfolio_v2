"use client";

import { useState } from "react";

import { Reveal, SectionHeading } from "@/components/motion/reveal";
import ProjectRow from "@/components/projects/project-row";
import CursorPreview from "@/components/projects/cursor-preview";
import ImagePreviewDialog from "@/components/image-preview-dialog";

import { projects } from "@/data/projects";
import type { Project } from "@/types/project";

export default function ProjectsSection() {
  const [hovered, setHovered] = useState<Project | null>(null);
  const [selected, setSelected] = useState<Project | null>(null);

  return (
    <section id="projects" className="scroll-mt-24 py-16 lg:py-24">
      <SectionHeading index="02" title="Projects" />

      <div className="border-b border-border">
        {projects.map((project, index) => (
          <Reveal key={project.title} delay={index * 0.08}>
            <ProjectRow
              project={project}
              index={index}
              dimmed={hovered !== null && hovered !== project}
              onHover={setHovered}
              onSelect={(p) => {
                setHovered(null);
                setSelected(p);
              }}
            />
          </Reveal>
        ))}
      </div>

      <CursorPreview project={hovered} />

      <ImagePreviewDialog
        image={selected?.image ?? null}
        title={selected?.title}
        category={selected?.category}
        onClose={() => setSelected(null)}
      />
    </section>
  );
}
