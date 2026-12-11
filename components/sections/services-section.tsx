"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { InView, SectionHeading } from "@/components/motion/reveal";
import { scrollToSection } from "@/components/layout/section-nav";
import { services } from "@/data/profile";

export default function ServicesSection() {
  return (
    <section id="services" className="py-16 lg:py-24">
      <SectionHeading title="Services" />

      <div className="border-b border-border">
        {services.map((service) => (
          <InView key={service.title}>
            <div className="border-t border-border py-8">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                  {service.title}
                </h3>
                <span className="text-sm text-muted-foreground tabular-nums">
                  {service.timeline}
                </span>
              </div>

              <p className="mt-2.5 max-w-[60ch] text-base leading-relaxed text-muted-foreground">
                {service.description}
              </p>

              <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-foreground/85">
                {service.deliverables.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-border px-3 py-0.5 text-[0.8125rem]"
                  >
                    {item}
                  </li>
                ))}
              </ul>

              {service.href && (
                <Link
                  href={service.href}
                  className="link-underline group mt-5 inline-flex items-center gap-1 pb-0.5 text-sm font-medium text-foreground"
                >
                  {service.linkLabel ?? "Learn more"}
                  <ArrowRight
                    aria-hidden
                    className="h-3.5 w-3.5 transition-transform duration-300 motion-reduce:transition-none group-hover:translate-x-0.5"
                  />
                </Link>
              )}
            </div>
          </InView>
        ))}
      </div>

      <InView className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Not sure which fits best? Send a quick summary and I will reply with a clear plan and flat quote.
        </p>
        <a
          href="#contact"
          onClick={(event) => {
            event.preventDefault();
            scrollToSection("contact");
          }}
          className="link-underline group inline-flex items-center gap-1 pb-0.5 text-sm font-medium text-foreground"
        >
          Start a project
          <ArrowUpRight
            aria-hidden
            className="h-3.5 w-3.5 transition-transform duration-300 motion-reduce:transition-none group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </a>
      </InView>
    </section>
  );
}
