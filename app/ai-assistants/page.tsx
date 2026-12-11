import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";

import { InView, SectionHeading } from "@/components/motion/reveal";
import { demoLink, demos, offer, pageCopy, steps } from "@/data/ai-assistants";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: "AI Chat & Booking Assistants",
  description:
    "AI assistants for small businesses that answer customers and book appointments around the clock. Try the live salon demo.",
  alternates: { canonical: "/ai-assistants" },
};

const primaryButton =
  "inline-flex items-center gap-1.5 rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background transition-[opacity,transform] motion-reduce:transition-opacity hover:opacity-85 active:scale-[0.98]";

export default function AiAssistantsPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-14 lg:py-20">
      <Link
        href="/#services"
        className="group inline-flex min-h-10 items-center gap-2 text-sm font-medium text-foreground/85 transition-colors hover:text-foreground"
      >
        <ArrowLeft
          aria-hidden="true"
          className="h-4 w-4 transition-transform duration-300 motion-reduce:transition-none group-hover:-translate-x-1"
        />
        Back to portfolio
      </Link>

      <header className="mt-10 border-b border-border pb-12">
        <p className="text-sm font-medium text-muted-foreground">
          {pageCopy.eyebrow} · {profile.name}
        </p>
        <h1 className="mt-3 max-w-[22ch] text-4xl font-semibold tracking-tight text-foreground text-balance sm:text-5xl">
          {pageCopy.title}
        </h1>
        <p className="mt-5 max-w-[62ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
          {pageCopy.intro}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a href="#demos" className={primaryButton}>
            {pageCopy.demosTitle}
          </a>
          <Link
            href="/#contact"
            className="link-underline pb-0.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            {offer.cta}
          </Link>
        </div>
      </header>

      <section id="demos" className="scroll-mt-8 py-14">
        <SectionHeading title={pageCopy.demosTitle} className="mb-3" />
        <p className="in-view max-w-[62ch] text-base leading-relaxed text-muted-foreground">
          {pageCopy.demosIntro}
        </p>

        <div className={`mt-8 grid gap-6 ${demos.length > 1 ? "sm:grid-cols-2" : ""}`}>
          {demos.map((demo) => {
            const link = demoLink(demo);
            return (
              <InView key={demo.id}>
                <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border">
                  <div className="relative aspect-[16/10] border-b border-border bg-muted">
                    <Image
                      src={demo.image}
                      alt={`Home page of the ${demo.name} demo`}
                      fill
                      sizes={demos.length > 1 ? "(min-width: 640px) 430px, 100vw" : "(min-width: 896px) 832px, 100vw"}
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {demo.kind} · {demo.country}
                    </p>
                    <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-foreground">
                      {demo.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {demo.blurb}
                    </p>
                    <ul className="mt-4 space-y-1.5 text-sm text-foreground/85">
                      {demo.highlights.map((item) => (
                        <li key={item} className="flex gap-2">
                          <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto pt-6">
                      {link ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${link.label} (opens in a new tab)`}
                          className={primaryButton}
                        >
                          Try the live demo
                          <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <span className="inline-flex rounded-full border border-border px-4 py-1.5 text-sm text-muted-foreground">
                          Demo coming soon
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              </InView>
            );
          })}
        </div>
      </section>

      <section className="border-t border-border py-14">
        <SectionHeading title={pageCopy.stepsTitle} />
        <ol className="grid gap-8 sm:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="in-view">
                <span className="text-sm font-medium tabular-nums text-muted-foreground">
                  0{index + 1}
                </span>
                <h3 className="mt-2 text-base font-semibold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-border py-14">
        <InView className="rounded-2xl border border-border p-6 sm:p-8">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            {offer.title}
          </h2>
          <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-muted-foreground">
            {offer.body}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link href="/#contact" className={primaryButton}>
              {offer.cta}
              <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
            </Link>
            <a
              href={`mailto:${profile.email}`}
              className="link-underline pb-0.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {profile.email}
            </a>
          </div>
        </InView>
      </section>

      <p className="text-xs leading-relaxed text-muted-foreground">
        {pageCopy.fictionalNote}
      </p>
    </main>
  );
}
