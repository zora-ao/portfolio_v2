import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { InView, SectionHeading } from "@/components/motion/reveal";
import { certificates } from "@/data/certificates";

export default function CertificatesSection() {
  return (
    <section id="certificates" className="py-16 lg:py-24">
      <SectionHeading title="Certificates" />

      <InView>
        <ul className="border-b border-border">
          {certificates.map((certificate) => (
            <li key={certificate.slug}>
              <Link
                href={`/certificates/${certificate.slug}`}
                className="group flex items-baseline justify-between gap-6 border-t border-border py-5"
              >
                <div className="min-w-0">
                  <p className="font-medium text-foreground underline-offset-4 group-hover:underline">
                    {certificate.name}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {certificate.issuer}, {certificate.date}
                  </p>
                </div>

                <ArrowUpRight
                  aria-hidden
                  className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 motion-reduce:transition-none group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                />
              </Link>
            </li>
          ))}
        </ul>
      </InView>
    </section>
  );
}
