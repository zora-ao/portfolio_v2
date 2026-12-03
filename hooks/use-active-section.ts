"use client";

import { useEffect, useState } from "react";

export function useActiveSection(ids: readonly string[]): string {
  const [active, setActive] = useState<string>(ids[0]);

  useEffect(() => {
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const isAtBottom = () =>
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 2;

    const observer = new IntersectionObserver(
      (entries) => {
        // The observer can fire after the last scroll event, so it has to
        // respect the bottom-of-page rule too or it would undo it.
        if (isAtBottom()) {
          setActive(ids[ids.length - 1]);
          return;
        }
        const hit = entries
          .filter((entry) => entry.isIntersecting)
          .map((entry) => entry.target.id);
        if (hit.length) setActive(hit[hit.length - 1]);
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );

    elements.forEach((el) => observer.observe(el));

    const onScroll = () => {
      if (isAtBottom()) setActive(ids[ids.length - 1]);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    // Landing on /#contact scrolls before we subscribe; check once.
    const raf = window.location.hash ? requestAnimationFrame(onScroll) : 0;

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [ids]);

  return active;
}
