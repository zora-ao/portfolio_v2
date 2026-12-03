"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

import { InView, SectionHeading } from "@/components/motion/reveal";
import ProjectRow from "@/components/projects/project-row";
import HackathonHighlight from "@/components/projects/hackathon-highlight";

import { projects } from "@/data/projects";
import type { Project } from "@/types/project";

const ImagePreviewDialog = dynamic(
  () => import("@/components/image-preview-dialog"),
  { ssr: false }
);

const CursorPreview = dynamic(() => import("@/components/projects/cursor-preview"), {
  ssr: false,
});

export default function ProjectsSection() {
  const [hovered, setHovered] = useState<Project | null>(null);
  const [selected, setSelected] = useState<Project | null>(null);

  return (
    <section id="projects" className="py-16 lg:py-24">
      <SectionHeading title="Projects" />

      <InView>
        <HackathonHighlight />
      </InView>

      <div className="border-b border-border">
        {projects.map((project) => (
          <InView key={project.title}>
            <ProjectRow
              project={project}
              dimmed={hovered !== null && hovered !== project}
              onHover={setHovered}
              onSelect={(p) => {
                setHovered(null);
                setSelected(p);
              }}
            />
          </InView>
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
