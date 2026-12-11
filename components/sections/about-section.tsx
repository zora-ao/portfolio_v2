import type { CSSProperties } from "react";

import { InView, SectionHeading, Settle } from "@/components/motion/reveal";
import { aboutParagraphs, skills, stats, timeline } from "@/data/profile";

function SubHeading({ children }: { children: string }) {
  return (
    <h3 className="mb-4 text-base font-semibold text-foreground">
      {children}
    </h3>
  );
}

export default function AboutSection() {
  return (
    <section id="about" className="py-16 lg:pt-6 lg:pb-24">
      <Settle delay={0.25}>
        <SectionHeading title="Hi, I'm Carl" reveal={false} />
      </Settle>

      <div className="max-w-[62ch] space-y-5">
        {aboutParagraphs.map((paragraph, index) => (
          <Settle key={index} delay={0.35 + index * 0.1}>
            <p className="text-base leading-relaxed text-muted-foreground lg:text-lg">
              {paragraph}
            </p>
          </Settle>
        ))}
      </div>

      <InView className="mt-14">
        <dl className="grid grid-cols-3 gap-6 border-y border-border py-8">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className="flex flex-col-reverse"
              style={{ "--stat-i": index } as CSSProperties}
            >
              <dt className="stat-label mt-2 text-sm text-muted-foreground">
                {stat.label}
              </dt>
              <dd className="text-4xl font-bold tracking-tight text-foreground tabular-nums">
                <span className="sr-only">
                  {stat.to}
                  {stat.suffix}
                </span>
                <span aria-hidden>
                  <span
                    className="stat-count"
                    style={{ "--stat-to": stat.to } as CSSProperties}
                  />
                  {stat.suffix}
                </span>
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
                <p className="mt-1 max-w-[60ch] text-[0.9375rem] leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </InView>

      <InView className="mt-16">
        <SubHeading>Stack</SubHeading>
        <ul className="flex flex-wrap gap-x-2.5 gap-y-3.5">
          {skills.map(({ name, icon: Icon, color, lightColor }) => (
            <li
              key={name}
              className="keycap flex items-center gap-2.5 text-sm font-medium text-foreground"
            >
              <Icon
                size={18}
                color="currentColor"
                aria-hidden
                className="keycap-icon shrink-0"
                style={
                  { "--brand": color, "--brand-light": lightColor } as CSSProperties
                }
              />
              {name}
            </li>
          ))}
        </ul>
      </InView>
    </section>
  );
}
