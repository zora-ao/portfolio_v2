"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import { MaskText, Reveal } from "@/components/motion/reveal";
import SectionNav from "@/components/layout/section-nav";
import ThemeToggle from "@/components/layout/theme-toggle";

import { SECTIONS, profile, socials, type SectionId } from "@/data/profile";
import { useActiveSection } from "@/hooks/use-active-section";

export default function Sidebar() {
  const active = useActiveSection(SECTIONS) as SectionId;

  return (
    <aside className="flex flex-col justify-between gap-12 pt-20 pb-8 lg:sticky lg:top-0 lg:h-screen lg:py-24">
      <div>
        <Reveal mount>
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
          className="mt-8 block text-4xl font-semibold tracking-tight text-foreground lg:text-5xl"
        />

        <Reveal mount delay={0.35}>
          <p className="mt-3 text-lg text-foreground/90">{profile.role}</p>
        </Reveal>

        <Reveal mount delay={0.45}>
          <p className="mt-4 max-w-xs leading-relaxed text-muted-foreground">
            {profile.bio}
          </p>
        </Reveal>

        <Reveal mount delay={0.55}>
          <p className="mt-4 max-w-xs text-xs italic text-muted-foreground/80">
            &ldquo;{profile.quote.text}&rdquo; &mdash; {profile.quote.author}
          </p>
        </Reveal>

        <Reveal mount delay={0.65} className="mt-16 hidden lg:block">
          <SectionNav active={active} />
        </Reveal>
      </div>

      <Reveal mount delay={0.75}>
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
            className="link-underline group ml-1 inline-flex items-center gap-1 font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground transition-colors hover:text-foreground"
          >
            Resume
            <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>

          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>
      </Reveal>
    </aside>
  );
}
