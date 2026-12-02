"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

import { SectionHeading } from "@/components/motion/reveal";
import { revealDelay } from "@/lib/animations";
import { certificates } from "@/data/certificates";

export default function CertificatesSection() {
  return (
    <section id="certificates" className="scroll-mt-24 py-16 lg:py-24">
      <SectionHeading index="03" title="Certificates" />

      <ul className="border-b border-border">
        {certificates.map((certificate, index) => (
          <motion.li key={certificate.slug} {...revealDelay(index, 0.05)}>
              <Link
                href={`/certificates/${certificate.slug}`}
                className="group flex items-baseline justify-between gap-6 border-t border-border py-5"
              >
                <div className="min-w-0">
                  <p className="text-foreground transition-colors duration-300 group-hover:text-brand">
                    {certificate.name}
                  </p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    {certificate.issuer}
                  </p>
                </div>

                <span className="flex shrink-0 items-center gap-2 font-mono text-xs text-muted-foreground">
                  {certificate.date}
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
                </span>
              </Link>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
