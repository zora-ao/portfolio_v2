import { MaskText, Reveal } from "@/components/motion/reveal";
import SectionNav from "@/components/layout/section-nav";
import ThemeToggle from "@/components/layout/theme-toggle";
import GameLauncher from "@/components/game/game-launcher";
import CommandTrigger from "@/components/command/command-trigger";
import SnowToggle from "@/components/seasonal/snow-toggle";
import SantaHat from "@/components/seasonal/santa-hat";
import ChristmasCountdown from "@/components/seasonal/christmas-countdown";
import { isSnowSeason } from "@/lib/seasonal/snow";
import MagneticLink from "@/components/motion/magnetic-link";
import ReactiveName from "@/components/motion/reactive-name";

import { profile, socials } from "@/data/profile";

export default function Sidebar() {
  return (
    <aside className="flex flex-col justify-between gap-12 pt-20 pb-8 lg:sticky lg:top-0 lg:h-screen lg:py-14 lg:[@media(max-height:760px)]:gap-8 lg:[@media(max-height:760px)]:py-6">
      <div>
        <Reveal>
          <p className="flex items-center gap-2.5 text-sm text-muted-foreground">
            <span aria-hidden className="relative flex h-2 w-2 shrink-0">
              <span className="status-ping absolute inset-0 rounded-full bg-foreground" />
              <span className="relative h-2 w-2 rounded-full bg-foreground" />
            </span>
            <span>
              <span className="text-foreground">{profile.availability}</span>
              <span aria-hidden className="mx-1.5">·</span>
              {profile.location}
            </span>
          </p>
        </Reveal>

        <ReactiveName className="relative mt-6 w-fit text-5xl xl:text-6xl">
          <SantaHat />
          <MaskText
            as="h1"
            text={profile.name}
            delay={0.1}
            splitLetters
            className="block leading-[0.95] font-bold tracking-[-0.03em] text-foreground"
          />
        </ReactiveName>

        <Reveal delay={0.35}>
          <p className="mt-4 text-lg font-medium text-foreground">{profile.role}</p>
          <p className="mt-3 max-w-[34ch] text-[0.9375rem] leading-relaxed text-muted-foreground">
            {profile.tagline}
          </p>
        </Reveal>

        {isSnowSeason(new Date()) && (
          <Reveal delay={0.5}>
            <ChristmasCountdown />
          </Reveal>
        )}

        <Reveal delay={0.65} className="mt-10 hidden lg:block [@media(max-height:760px)]:mt-6">
          <SectionNav />
          <CommandTrigger className="mt-8 [@media(max-height:760px)]:mt-4 [@media(max-height:760px)]:py-1.5" />
        </Reveal>
      </div>

      <Reveal delay={0.75}>
        <div className="flex items-center gap-2">
          {socials.map(({ label, href, icon: Icon }) => (
            <MagneticLink key={label} href={href} label={label}>
              <Icon className="h-4 w-4" />
            </MagneticLink>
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
