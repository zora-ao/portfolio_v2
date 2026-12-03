"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const ContactForm = dynamic(() => import("@/components/contact-form"), {
  ssr: false,
});

export default function LazyContactForm() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "800px 0px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="min-h-112">
      {near ? <ContactForm /> : null}
    </div>
  );
}
