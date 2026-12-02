"use client";

import { useEffect, useState } from "react";

/**
 * Tracks which section is "current" while the window scrolls.
 *
 * A section counts as active once it crosses a thin band about 40% down
 * the viewport. At the very bottom of the page the last id wins, so a
 * short final section (Contact) can still become active.
 */
export function useActiveSection(ids: readonly string[]): string {
  const [active, setActive] = useState<string>(ids[0]);

  useEffect(() => {
    // No explicit hash read: the observer's first callback reports
    // whatever section the browser landed on (including /#certificates).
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
    const raf = requestAnimationFrame(onScroll);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [ids]);

  return active;
}
