import { ArrowUpRight } from "lucide-react";

import { InView, SectionHeading } from "@/components/motion/reveal";
import LazyContactForm from "@/components/lazy-contact-form";
import { profile, socials } from "@/data/profile";

const contactLinks = socials.filter(
  (social) => social.label === "GitHub" || social.label === "LinkedIn",
);

export default function ContactSection() {
  return (
    <section id="contact" className="py-16 lg:min-h-[60vh] lg:py-24">
      <SectionHeading title="Contact" />

      <InView>
        <p className="max-w-[48ch] text-lg leading-relaxed text-muted-foreground">
          Have a project in mind, or just want to say hello? Email me directly
          or use the form below.
        </p>

        <a
          href={`mailto:${profile.email}`}
          className="link-underline mt-8 inline-block pb-1 text-2xl font-semibold tracking-tight text-foreground lg:text-3xl"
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
              className="link-underline group inline-flex items-center gap-1 pb-0.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {label}
              <ArrowUpRight
                aria-hidden
                className="h-3.5 w-3.5 transition-transform duration-300 motion-reduce:transition-none group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          ))}
        </div>
      </InView>

      <InView className="mt-16">
        <LazyContactForm />
      </InView>
    </section>
  );
}
