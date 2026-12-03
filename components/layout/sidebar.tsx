"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import { MaskText, Reveal } from "@/components/motion/reveal";
import SectionNav from "@/components/layout/section-nav";
import ThemeToggle from "@/components/layout/theme-toggle";
import GameLauncher from "@/components/game/game-launcher";
import { PreviewProvider } from "@/components/music/preview-player";
import TrackCard from "@/components/music/track-card";

import { SECTIONS, profile, socials, type SectionId } from "@/data/profile";
import { useActiveSection } from "@/hooks/use-active-section";
import type { Track } from "@/lib/music/schemas";

export default function Sidebar({ favorites }: { favorites: Track[] }) {
  const active = useActiveSection(SECTIONS) as SectionId;

  return (
    <aside className="flex flex-col justify-between gap-12 pt-20 pb-8 lg:sticky lg:top-0 lg:h-screen lg:py-14">
      <div>
        <Reveal>
          <div className="relative h-14 w-14 overflow-hidden rounded-full bg-muted">
            <Image
              src={profile.avatar}
              alt={profile.name}
              fill
              sizes="56px"
              priority
              className="object-cover"
            />
          </div>
        </Reveal>

        <MaskText
          as="h1"
          text={profile.name}
          delay={0.1}
          className="mt-8 block text-5xl leading-[0.95] font-bold tracking-[-0.03em] text-foreground xl:text-6xl"
        />

        <Reveal delay={0.35}>
          <p className="mt-4 text-lg font-medium text-foreground">{profile.role}</p>
        </Reveal>

        {favorites.length > 0 && (
          <Reveal delay={0.45} className="mt-6">
            <p className="mb-2 text-xs text-muted-foreground">On repeat</p>
            <PreviewProvider>
              <ul className="flex flex-col items-start gap-1.5">
                {favorites.map((track) => (
                  <li key={track.trackId} className="max-w-full">
                    <TrackCard track={track} />
                  </li>
                ))}
              </ul>
            </PreviewProvider>
          </Reveal>
        )}

        <Reveal delay={0.65} className="mt-8 hidden lg:block">
          <SectionNav active={active} />
        </Reveal>
      </div>

      <Reveal delay={0.75}>
        <div className="flex items-center gap-5">
          {socials.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              <Icon className="h-4 w-4" />
            </a>
          ))}

          <a
            href={profile.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline group ml-1 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Resume
            <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>

          <div className="ml-auto flex items-center gap-3">
            <GameLauncher />
            <ThemeToggle />
          </div>
        </div>
      </Reveal>
    </aside>
  );
}
