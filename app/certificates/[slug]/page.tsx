import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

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

  const certificate = certificates.find(
    (certificate) => certificate.slug === slug
  );

  if (!certificate) notFound();

  return (
    <main className="mx-auto max-w-3xl px-6 py-16 lg:py-24">
      <Link
        href="/#certificates"
        className="group inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 motion-reduce:transition-none group-hover:-translate-x-1" />
        Back
      </Link>

      <header className="mt-12">
        <p className="text-sm text-muted-foreground">
          {certificate.issuer}, {certificate.date}
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-[-0.03em] text-foreground lg:text-5xl">
          {certificate.name}
        </h1>
        <p className="mt-5 max-w-2xl leading-relaxed text-muted-foreground">
          {certificate.description}
        </p>
        <a
          href={certificate.link}
          target="_blank"
          rel="noopener noreferrer"
          className="link-underline group mt-6 inline-flex items-center gap-1 pb-0.5 text-sm font-medium text-foreground"
        >
          View credential
          <ArrowUpRight className="h-3 w-3 transition-transform duration-300 motion-reduce:transition-none group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
      </header>

      <div className="mt-12 overflow-hidden rounded-lg border border-border">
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

      <section className="mt-16">
        <h2 className="mb-4 text-xl font-semibold tracking-tight text-foreground">
          What I learned
        </h2>
        <p className="max-w-[62ch] leading-relaxed text-muted-foreground">
          {certificate.skills.join(", ")}
        </p>
      </section>

      {certificate.projects.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-4 text-xl font-semibold tracking-tight text-foreground">
            Projects
          </h2>
          <ul className="border-b border-border">
            {certificate.projects.map((project) => (
              <li
                key={project.name}
                className="border-t border-border py-5"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-medium text-foreground">
                    {project.name}
                  </h3>
                  {project.link && (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${project.name}`}
                      className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  )}
                </div>
                <p className="mt-1 text-base leading-relaxed text-muted-foreground">
                  {project.description}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {project.technologies.join(", ")}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
