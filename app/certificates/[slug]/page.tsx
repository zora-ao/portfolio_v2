import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from "lucide-react";

import { certificates } from "@/data/certificates";

export const dynamicParams = false;

export function generateStaticParams() {
  return certificates.map(({ slug }) => ({ slug }));
}

interface CertificatePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: CertificatePageProps) {
  const { slug } = await params;

  const certificate = certificates.find(
    (certificate) => certificate.slug === slug
  );

  if (!certificate) {
    return {
      title: "Certificate not found",
    };
  }

  return {
    title: certificate.name,
    description: certificate.description,
  };
}

export default async function CertificatePage({
  params,
}: CertificatePageProps) {
  const { slug } = await params;

  const currentIndex = certificates.findIndex(
    (certificate) => certificate.slug === slug
  );

  if (currentIndex === -1) notFound();

  const certificate = certificates[currentIndex];
  const total = certificates.length;
  const prevCertificate =
    certificates[(currentIndex - 1 + total) % total];
  const nextCertificate = certificates[(currentIndex + 1) % total];

  return (
    <main className="mx-auto max-w-3xl px-6 py-14 lg:py-20">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-foreground/20 pb-5">
        <Link
          href="/#certificates"
          className="group inline-flex min-h-10 items-center gap-2 text-sm font-medium text-foreground/85 transition-colors hover:text-foreground"
        >
          <ArrowLeft
            aria-hidden="true"
            className="h-4 w-4 transition-transform duration-300 motion-reduce:transition-none group-hover:-translate-x-1"
          />
          Back to portfolio
        </Link>

        {total > 1 && (
          <nav
            aria-label="Certificate pagination"
            className="inline-flex flex-wrap items-center gap-2"
          >
            <span className="mr-1 text-sm tabular-nums text-foreground/75">
              {currentIndex + 1} of {total}
            </span>
            <Link
              href={`/certificates/${prevCertificate.slug}`}
              aria-label={`Previous certificate: ${prevCertificate.name}`}
              className="inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-full border border-foreground/40 bg-background/90 px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-foreground hover:bg-muted"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              <span className="sr-only sm:not-sr-only">Prev</span>
            </Link>
            <Link
              href={`/certificates/${nextCertificate.slug}`}
              aria-label={`Next certificate: ${nextCertificate.name}`}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-foreground bg-foreground px-4 py-1.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
            >
              <span>Next</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </nav>
        )}
      </div>

      <header className="mt-10">
        <p className="text-sm font-medium text-foreground/75">
          {certificate.issuer}, {certificate.date}
        </p>
        <h1 className="mt-3 text-[clamp(2rem,1.4rem+2.4vw,3rem)] font-bold leading-[1.12] tracking-[-0.03em] text-balance text-foreground">
          {certificate.name}
        </h1>
        <p className="mt-5 max-w-[65ch] text-base leading-[1.65] text-pretty text-foreground/85">
          {certificate.description}
        </p>
        <a
          href={certificate.link}
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-6 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-foreground/40 bg-background/90 px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-foreground hover:bg-muted"
        >
          View credential
          <ArrowUpRight
            aria-hidden="true"
            className="h-4 w-4 transition-transform duration-300 motion-reduce:transition-none group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </a>
      </header>

      <div className="mt-10 overflow-hidden rounded-lg border border-foreground/25 bg-muted/20">
        <Image
          src={certificate.image}
          alt={`${certificate.name} certificate`}
          placeholder="blur"
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 48rem) 720px, calc(100vw - 3rem)"
          className="h-auto w-full"
        />
      </div>

      <section className="mt-14">
        <h2 className="mb-4 text-xl font-semibold tracking-tight text-foreground">
          What I learned
        </h2>
        <ul role="list" className="flex flex-wrap gap-2">
          {certificate.skills.map((skill) => (
            <li
              key={skill}
              className="rounded-md border border-foreground/30 bg-background/90 px-3 py-1.5 text-sm font-medium leading-normal text-foreground/90"
            >
              {skill}
            </li>
          ))}
        </ul>
      </section>

      {certificate.projects.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-4 text-xl font-semibold tracking-tight text-foreground">
            Projects
          </h2>
          <ul role="list" className="border-b border-foreground/20">
            {certificate.projects.map((project) => (
              <li
                key={project.name}
                className="border-t border-foreground/20 py-5"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-base font-semibold text-foreground">
                    {project.name}
                  </h3>
                  {project.link && (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${project.name}`}
                      className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-full text-foreground/80 transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                    </a>
                  )}
                </div>
                <p className="mt-1.5 max-w-[65ch] text-base leading-[1.6] text-pretty text-foreground/85">
                  {project.description}
                </p>
                <p className="mt-2.5 text-sm font-medium text-foreground/75">
                  {project.technologies.join(" · ")}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {total > 1 && (
        <nav
          aria-label="All certificates"
          className="mt-16 border-t border-foreground/25 pt-10"
        >
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <Link
              href={`/certificates/${prevCertificate.slug}`}
              className="cert-nav-card group flex flex-col gap-1.5 rounded-lg border border-foreground/35 bg-background/95 p-4 transition-colors hover:border-foreground hover:bg-muted/50"
            >
              <span className="inline-flex items-center gap-1.5 text-sm text-foreground/75">
                <ArrowLeft
                  aria-hidden="true"
                  className="h-3.5 w-3.5 transition-transform duration-300 motion-reduce:transition-none group-hover:-translate-x-0.5"
                />
                Previous certificate
              </span>
              <span className="text-base font-semibold leading-snug text-foreground">
                {prevCertificate.name}
              </span>
              <span className="text-sm text-foreground/75">
                {prevCertificate.issuer}, {prevCertificate.date}
              </span>
            </Link>

            <Link
              href={`/certificates/${nextCertificate.slug}`}
              className="cert-nav-card group flex flex-col gap-1.5 rounded-lg border border-foreground/35 bg-background/95 p-4 text-left transition-colors hover:border-foreground hover:bg-muted/50 sm:items-end sm:text-right"
            >
              <span className="inline-flex items-center gap-1.5 text-sm text-foreground/75">
                Next certificate
                <ArrowRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 transition-transform duration-300 motion-reduce:transition-none group-hover:translate-x-0.5"
                />
              </span>
              <span className="text-base font-semibold leading-snug text-foreground">
                {nextCertificate.name}
              </span>
              <span className="text-sm text-foreground/75">
                {nextCertificate.issuer}, {nextCertificate.date}
              </span>
            </Link>
          </div>

          <div className="mt-7">
            <p className="mb-3 text-sm font-medium text-foreground/80">
              Switch certificate
            </p>
            <ul role="list" className="flex flex-wrap gap-2.5">
              {certificates.map((item) => {
                const isCurrent = item.slug === certificate.slug;
                return (
                  <li key={item.slug}>
                    <Link
                      href={`/certificates/${item.slug}`}
                      aria-current={isCurrent ? "page" : undefined}
                      className="cert-pill inline-flex min-h-10 items-center gap-2 rounded-full border border-foreground/35 bg-background/95 px-4 py-2 text-sm font-medium leading-snug text-foreground/90 transition-colors hover:border-foreground hover:bg-muted/60 hover:text-foreground"
                    >
                      {isCurrent && (
                        <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span>{item.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>
      )}
    </main>
  );
}
