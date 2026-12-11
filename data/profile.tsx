import type { IconType } from "@icons-pack/react-simple-icons";
import {
  SiClaude,
  SiFacebook,
  SiFlask,
  SiGit,
  SiGithub,
  SiInstagram,
  SiJavascript,
  SiMongodb,
  SiNextdotjs,
  SiPostgresql,
  SiPython,
  SiReact,
  SiSupabase,
  SiTailwindcss,
  SiTypescript,
} from "@icons-pack/react-simple-icons";

export const SECTIONS = [
  "about",
  "services",
  "projects",
  "certificates",
  "contact",
] as const;

export type SectionId = (typeof SECTIONS)[number];

export const profile = {
  name: "Carl Jasper Ramos",
  role: "Full Stack Web Developer",
  tagline:
    "I design and build fast, mobile friendly websites and custom web apps that help small businesses and startups win more customers.",
  availability: "Available for clients",
  location: "Laguna, Philippines",
  email: "carljasperramos97@gmail.com",
  url: "https://just-carl.vercel.app",
} as const;

export function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

export const socials: {
  label: string;
  href: string;
  icon: IconType | typeof LinkedInIcon;
}[] = [
  { label: "GitHub", href: "https://github.com/zora-ao", icon: SiGithub },
  {
    label: "LinkedIn",
    href: "https://linkedin.com/in/carljasperramos",
    icon: LinkedInIcon,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/crldkl",
    icon: SiInstagram,
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/carljaspera.ramos",
    icon: SiFacebook,
  },
];

export const aboutParagraphs = [
  "I build websites for home service businesses like cleaning companies, landscapers, plumbers and detailers. Most sites I see look fine but lose customers, because there's no easy way to ask for a quote or the reply comes too late.",
  "I fix that with a fast, mobile-friendly site and a quote form that answers every request right away, even after hours. You get a free preview before you pay anything, and you talk to me directly the whole way through.",
];

export const stats = [
  { to: 8, suffix: "+", label: "web apps & sites shipped" },
  { to: 7, suffix: "d", label: "to launch a landing page" },
  { to: 24, suffix: "h", label: "average client reply time" },
];

export const services: {
  title: string;
  meta: string;
  description: string;
  includes: string[];
  href?: string;
  linkLabel?: string;
}[] = [
  {
    title: "Quote-ready website",
    meta: "About 7 days · free preview",
    description:
      "A fast website that shows what you do, where you work and what customers say, with a quote form that replies to every request right away, even after hours.",
    includes: ["Instant-reply quote form", "Built for phones", "Your own domain"],
  },
  {
    title: "AI chat & booking assistant",
    meta: "First setup free",
    description:
      "An assistant on your site that answers questions about your services, prices and service area, and books jobs day or night. Anything it can't answer goes straight to you.",
    includes: ["Answers 24/7", "Bookings dashboard", "Hands off to you"],
    href: "/ai-assistants",
    linkLabel: "See how it works & try the demos",
  },
];

export const serviceSteps: { title: string; body: string }[] = [
  {
    title: "Free preview",
    body: "Tell me about your business and I'll build a preview of your new site. You don't pay anything yet.",
  },
  {
    title: "Your feedback",
    body: "We adjust it together until it feels right. You talk to me directly.",
  },
  {
    title: "Launch",
    body: "Your site goes live in about 7 days, ready to take quote requests.",
  },
];

export const timeline = [
  {
    year: "Now",
    title: "Freelance Web Developer",
    description:
      "Designing and building conversion focused websites, redesigns, and full stack web applications for international and local clients.",
  },
  {
    year: "2026",
    title: "Frontend Lead on Kuryenta",
    description:
      "Built the frontend in a team of five for an app that helps households plan electricity use against a budget. Won 1st runner up at our school hackathon on SDG 7.",
  },
  {
    year: "2026",
    title: "Built Pahina",
    description:
      "A school library management system with role based accounts, borrow request workflows, and encrypted backups using React, TypeScript, Flask, and PostgreSQL.",
  },
  {
    year: "2025",
    title: "Full Stack Applications & BS Computer Science",
    description:
      "Shipped full stack apps with React, Next.js, Flask, MongoDB, Supabase, and PostgreSQL while advancing my BS Computer Science studies.",
  },
  {
    year: "2024",
    title: "Started Web Development",
    description:
      "Built my foundation in HTML, CSS, JavaScript, and responsive web interfaces.",
  },
];

// Brand colours for the Stack keycaps. Black logos (Next.js, Flask, GitHub)
// have no colour so they follow the theme and stay visible in dark mode.
// Pale colours get a deeper lightColor so they stay visible on light keys.
export const skills: {
  name: string;
  icon: IconType;
  color?: string;
  lightColor?: string;
}[] = [
  { name: "Next.js", icon: SiNextdotjs },
  { name: "React", icon: SiReact, color: "#61DAFB", lightColor: "#087EA4" },
  { name: "TypeScript", icon: SiTypescript, color: "#3178C6" },
  { name: "JavaScript", icon: SiJavascript, color: "#F7DF1E", lightColor: "#A88A00" },
  { name: "Tailwind", icon: SiTailwindcss, color: "#06B6D4", lightColor: "#0891B2" },
  { name: "Python", icon: SiPython, color: "#3776AB" },
  { name: "Flask", icon: SiFlask },
  { name: "PostgreSQL", icon: SiPostgresql, color: "#4169E1" },
  { name: "Supabase", icon: SiSupabase, color: "#3FCF8E", lightColor: "#1F9D63" },
  { name: "MongoDB", icon: SiMongodb, color: "#47A248" },
  { name: "Git", icon: SiGit, color: "#F05032" },
  { name: "GitHub", icon: SiGithub },
  { name: "Claude", icon: SiClaude, color: "#D97757" },
];
