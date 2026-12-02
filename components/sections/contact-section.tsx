"use client";

import { ArrowUpRight } from "lucide-react";

import { Reveal, SectionHeading } from "@/components/motion/reveal";
import ContactForm from "@/components/contact-form";
import { profile, socials } from "@/data/profile";

const contactLinks = socials.filter(
  (social) => social.label === "GitHub" || social.label === "LinkedIn"
);

export default function ContactSection() {
  return (
    <section
      id="contact"
      className="scroll-mt-24 py-16 lg:min-h-[60vh] lg:py-24"
    >
      <SectionHeading index="04" title="Contact" />

      <Reveal>
        <p className="max-w-md text-2xl font-medium tracking-tight text-foreground lg:text-3xl">
          Let&apos;s build something together.
        </p>
        <p className="mt-4 max-w-md text-muted-foreground">
          Interested in working together, discussing a project, or just
          saying hello? My inbox is open.
        </p>
      </Reveal>

      <Reveal delay={0.1}>
        <a
          href={`mailto:${profile.email}`}
          className="link-underline mt-8 inline-block pb-1 text-lg text-foreground"
        >
          {profile.email}
        </a>

        <div className="mt-6 flex gap-6">
          {contactLinks.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline group inline-flex items-center gap-1 pb-0.5 font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground transition-colors hover:text-foreground"
            >
              {label}
              <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          ))}
        </div>
      </Reveal>

      <Reveal delay={0.2} className="mt-16">
        <ContactForm />
      </Reveal>
    </section>
  );
}
