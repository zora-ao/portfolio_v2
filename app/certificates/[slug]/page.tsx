import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

import { certificates } from "@/data/certificates";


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

  if (!certificate) {
    return <div>Certificate not found.</div>;
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-16 lg:py-24">
      <Link
        href="/#certificates"
        className="group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
        Back
      </Link>

      {/* Overview */}
      <header className="mt-12">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
          {certificate.issuer} · {certificate.date}
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground lg:text-4xl">
          {certificate.name}
        </h1>
        <p className="mt-5 max-w-2xl leading-relaxed text-muted-foreground">
          {certificate.description}
        </p>
        <a
          href={certificate.link}
          target="_blank"
          rel="noopener noreferrer"
          className="link-underline group mt-6 inline-flex items-center gap-1 pb-0.5 font-mono text-xs uppercase tracking-[0.15em] text-foreground"
        >
          View credential
          <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
      </header>

      <div className="mt-12 overflow-hidden rounded-lg border border-border">
        <Image
          src={certificate.image}
          alt={`${certificate.name} certificate`}
          width={1200}
          height={900}
          className="h-auto w-full"
        />
      </div>

      {/* Skills */}
      <section className="mt-16">
        <h2 className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
          What I learned
        </h2>
        <p className="font-mono text-sm text-foreground">
          {certificate.skills.join(" · ")}
        </p>
      </section>

      {/* Projects */}
      <section className="mt-16">
        <h2 className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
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
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {project.description}
              </p>
              <p className="mt-2 font-mono text-xs text-muted-foreground/80">
                {project.technologies.join(" · ")}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
