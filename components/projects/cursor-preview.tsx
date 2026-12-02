"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "framer-motion";

import { EASE_EXPO } from "@/lib/animations";
import type { Project } from "@/types/project";

const OFFSET_X = 24;
const OFFSET_Y = 24;

/**
 * Floating screenshot that trails the cursor while a project row is
 * hovered. Only mounts on devices with a precise, hover-capable pointer,
 * so touch screens never get a stray preview.
 */
export default function CursorPreview({
  project,
}: {
  project: Project | null;
}) {
  const [canHover, setCanHover] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 300, damping: 30 });
  const springY = useSpring(y, { stiffness: 300, damping: 30 });

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!canHover) return;

    const onMove = (event: MouseEvent) => {
      x.set(event.clientX + OFFSET_X);
      y.set(event.clientY + OFFSET_Y);
    };

    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [canHover, x, y]);

  if (!canHover) return null;

  return (
    <motion.div
      aria-hidden
      style={{ x: springX, y: springY }}
      className="pointer-events-none fixed top-0 left-0 z-50"
    >
      <AnimatePresence>
        {project && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.3, ease: EASE_EXPO }}
            className="relative aspect-video w-72 overflow-hidden rounded-lg border border-border bg-muted shadow-2xl"
          >
            <AnimatePresence initial={false}>
              <motion.div
                key={project.title}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="absolute inset-0"
              >
                <Image
                  src={project.image}
                  alt=""
                  fill
                  sizes="288px"
                  className="object-cover"
                />
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
