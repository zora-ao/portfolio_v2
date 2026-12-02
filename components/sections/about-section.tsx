"use client";

import { motion } from "framer-motion";

import { Reveal, SectionHeading } from "@/components/motion/reveal";
import {
  revealDelay,
  staggerChild,
  staggerContainer,
} from "@/lib/animations";
import { aboutParagraphs, skills, stats, timeline } from "@/data/profile";

function SubLabel({ children }: { children: string }) {
  return (
    <h3 className="mb-6 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
      {children}
    </h3>
  );
}

export default function AboutSection() {
  return (
    <section id="about" className="scroll-mt-24 py-16 lg:py-24">
      <SectionHeading index="01" title="About" />

      <div className="space-y-5">
        {aboutParagraphs.map((paragraph, index) => (
          <Reveal key={index} delay={index * 0.08}>
            <p className="text-base leading-relaxed text-muted-foreground lg:text-lg">
              {paragraph}
            </p>
          </Reveal>
        ))}
      </div>

      {/* Stats */}
      <Reveal delay={0.1}>
        <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-6">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt className="sr-only">{stat.label}</dt>
              <dd className="font-mono text-3xl text-foreground">
                {stat.value}
              </dd>
              <dd className="mt-1 text-xs text-muted-foreground">
                {stat.label}
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>

      {/* Timeline */}
      <div className="mt-20">
        <SubLabel>Experience</SubLabel>
        <ol>
          {timeline.map((item, index) => (
            <motion.li
              key={`${item.year}-${item.title}`}
              {...revealDelay(index, 0.06)}
              className="group flex gap-6 border-t border-border py-5"
            >
                <span className="w-16 shrink-0 pt-0.5 font-mono text-xs text-muted-foreground transition-colors group-hover:text-brand">
                  {item.year}
                </span>
                <div>
                  <p className="font-medium text-foreground">{item.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
            </motion.li>
          ))}
        </ol>
      </div>

      {/* Stack */}
      <div className="mt-20">
        <SubLabel>Stack</SubLabel>
        <motion.ul
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-10% 0px" }}
          className="flex flex-wrap gap-x-6 gap-y-4"
        >
          {skills.map(({ name, icon: Icon }) => (
            <motion.li
              key={name}
              variants={staggerChild}
              className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <Icon size={14} className="shrink-0" />
              {name}
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
