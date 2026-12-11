"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";

import { InView, SectionHeading } from "@/components/motion/reveal";
import { scrollToSection } from "@/components/layout/section-nav";
import { serviceSteps, services } from "@/data/profile";

export default function ServicesSection() {
  return (
    <section id="services" className="py-16 lg:py-24">
      <SectionHeading title="Services" />

      <div className="grid gap-4 lg:grid-cols-2">
        {services.map((service) => (
          <InView key={service.title} className="flex">
            <div className="flex w-full flex-col rounded-3xl bg-muted p-6 sm:p-7">
              <p className="text-sm text-muted-foreground">{service.meta}</p>
              <h3 className="mt-2 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                {service.title}
              </h3>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted-foreground">
                {service.description}
              </p>

              <ul className="mt-5 grid gap-2 text-sm text-foreground">
                {service.includes.map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <Check aria-hidden className="h-4 w-4 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>

              {service.href && (
                <Link
                  href={service.href}
                  className="link-underline group mt-auto inline-flex w-fit items-center gap-1 pt-6 pb-0.5 text-sm font-medium text-foreground"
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

      <InView className="mt-12">
        <h3 className="text-xs font-medium tracking-[0.12em] text-muted-foreground uppercase">
          How it works
        </h3>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3">
          {serviceSteps.map((step, index) => (
            <li key={step.title} className="rounded-2xl bg-muted p-5">
              <span className="text-sm text-muted-foreground tabular-nums">
                0{index + 1}
              </span>
              <p className="mt-1.5 font-semibold text-foreground">{step.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </InView>

      <InView className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Need something custom, like a web app or dashboard? Ask me.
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
