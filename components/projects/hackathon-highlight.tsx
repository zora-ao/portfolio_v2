import Image from "next/image";
import { Trophy } from "lucide-react";

import { hackathon } from "@/data/achievements";

export default function HackathonHighlight() {
  return (
    <figure className="group mb-12 overflow-hidden rounded-2xl border border-border md:grid md:grid-cols-[1.15fr_1fr]">
      <div className="overflow-hidden">
        <Image
          src={hackathon.photo}
          alt={hackathon.alt}
          placeholder="blur"
          quality={90}
          sizes="(min-width: 1024px) 480px, (min-width: 768px) 60vw, 100vw"
          className="aspect-4/3 h-full w-full object-cover transition-transform duration-700 ease-(--ease-expo) motion-safe:group-hover:scale-[1.03]"
        />
      </div>

      <figcaption className="flex flex-col justify-center gap-3 p-6 md:p-8">
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Trophy aria-hidden className="h-4 w-4 text-foreground" />
          {hackathon.label}
        </p>
        <h3 className="text-2xl font-semibold tracking-tight text-foreground">
          {hackathon.title}
        </h3>
        <p className="text-base leading-relaxed text-muted-foreground">
          {hackathon.description}
        </p>
        <p className="text-sm text-muted-foreground">{hackathon.meta}</p>
      </figcaption>
    </figure>
  );
}
