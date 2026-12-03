"use client";

import { MaskText, Reveal } from "@/components/motion/reveal";
import SectionNav from "@/components/layout/section-nav";
import ThemeToggle from "@/components/layout/theme-toggle";
import GameLauncher from "@/components/game/game-launcher";
import SnowToggle from "@/components/seasonal/snow-toggle";

import { SECTIONS, profile, socials, type SectionId } from "@/data/profile";
import { useActiveSection } from "@/hooks/use-active-section";

export default function Sidebar() {
  const active = useActiveSection(SECTIONS) as SectionId;

  return (
    <aside className="flex flex-col justify-between gap-12 pt-20 pb-8 lg:sticky lg:top-0 lg:h-screen lg:py-14">
      <div>
        <Reveal>
          <p className="flex items-center gap-2.5 text-sm text-muted-foreground">
            <span aria-hidden className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inset-0 rounded-full bg-foreground opacity-60 motion-safe:animate-ping" />
              <span className="relative h-2 w-2 rounded-full bg-foreground" />
            </span>
            <span>
              <span className="text-foreground">{profile.availability}</span>
              <span aria-hidden className="mx-1.5">·</span>
              {profile.location}
            </span>
          </p>
        </Reveal>

        <MaskText
          as="h1"
          text={profile.name}
          delay={0.1}
          className="mt-6 block text-5xl leading-[0.95] font-bold tracking-[-0.03em] text-foreground xl:text-6xl"
        />

        <Reveal delay={0.35}>
          <p className="mt-4 text-lg font-medium text-foreground">{profile.role}</p>
          <p className="mt-3 max-w-[34ch] text-[15px] leading-relaxed text-muted-foreground">
            {profile.tagline}
          </p>
        </Reveal>

        <Reveal delay={0.65} className="mt-10 hidden lg:block">
          <SectionNav active={active} />
        </Reveal>
      </div>

      <Reveal delay={0.75}>
        <div className="flex items-center gap-2">
          {socials.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground focus-visible:border-foreground focus-visible:text-foreground focus-visible:outline-none"
            >
              <Icon className="h-4 w-4" />
            </a>
          ))}

          <div className="ml-auto flex items-center gap-3">
            <GameLauncher />
            <div className="flex items-center">
              <SnowToggle />
              <ThemeToggle />
            </div>
          </div>
        </div>
      </Reveal>
    </aside>
  );
}
