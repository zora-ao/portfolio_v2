import { InView, SectionHeading } from "@/components/motion/reveal";
import TopSongs from "@/components/music/top-songs";
import { aboutParagraphs, skills, stats, timeline } from "@/data/profile";
import type { Track } from "@/lib/music/schemas";

function SubHeading({ children }: { children: string }) {
  return (
    <h3 className="mb-6 text-base font-semibold text-foreground">
      {children}
    </h3>
  );
}

export default function AboutSection({ favorites }: { favorites: Track[] }) {
  return (
    <section id="about" className="py-16 lg:py-24">
      <SectionHeading title="About" reveal={false} />

      <div className="max-w-[62ch] space-y-5">
        {aboutParagraphs.map((paragraph, index) => (
          <p
            key={index}
            className="text-base leading-relaxed text-muted-foreground lg:text-lg"
          >
            {paragraph}
          </p>
        ))}
      </div>

      <InView>
        <TopSongs tracks={favorites} />
      </InView>

      <InView className="mt-14">
        <dl className="grid grid-cols-3 gap-6 border-y border-border py-8">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse">
              <dt className="mt-2 text-sm text-muted-foreground">
                {stat.label}
              </dt>
              <dd className="text-4xl font-bold tracking-tight text-foreground tabular-nums">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </InView>

      <InView className="mt-16">
        <SubHeading>Experience</SubHeading>
        <ol>
          {timeline.map((item) => (
            <li
              key={`${item.year}-${item.title}`}
              className="grid grid-cols-[5rem_1fr] gap-6 border-t border-border py-5"
            >
              <span className="pt-0.5 text-sm text-muted-foreground tabular-nums">
                {item.year}
              </span>
              <div>
                <p className="font-medium text-foreground">{item.title}</p>
                <p className="mt-1 max-w-[56ch] text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </InView>

      <InView className="mt-16">
        <SubHeading>Stack</SubHeading>
        <ul className="flex flex-wrap gap-x-6 gap-y-4">
          {skills.map(({ name, icon: Icon }) => (
            <li
              key={name}
              className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <Icon size={14} className="shrink-0" />
              {name}
            </li>
          ))}
        </ul>
      </InView>
    </section>
  );
}
