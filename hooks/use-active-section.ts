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

    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((entry) => entry.isIntersecting)
          .map((entry) => entry.target.id);
        if (hit.length) setActive(hit[hit.length - 1]);
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );

    elements.forEach((el) => observer.observe(el));

    const onScroll = () => {
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      if (atBottom) setActive(ids[ids.length - 1]);
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [ids]);

  return active;
}
