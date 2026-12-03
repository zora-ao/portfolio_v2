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
} from "@icons-pack/react-simple-icons";

export const SECTIONS = [
  "about",
  "projects",
  "certificates",
  "contact",
] as const;

export type SectionId = (typeof SECTIONS)[number];

export const profile = {
  name: "Carl Jasper Ramos",
  role: "Full Stack Developer",
  tagline:
    "Computer Science student building full-stack web apps with Next.js and PostgreSQL, working alongside AI coding agents. I like turning ideas into things people can use.",
  availability: "Freelancing",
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
  "I am Carl, a Computer Science student passionate about building modern web applications and continuously improving my development skills.",
  "My primary focus is creating full-stack applications using modern JavaScript frameworks, scalable backend technologies, and cloud databases. I build with AI coding agents: I plan the work, write clear specs, and direct the agent through it, then review, test, and take ownership of every change that ships.",
  "Currently, I am learning agentic coding workflows, such as breaking features into tasks an agent can carry out, giving it the right context, and checking its output against tests. I am also strengthening my fundamentals in Next.js, TypeScript, and backend development, because guiding an agent well depends on knowing what good code looks like.",
];

export const stats = [
  { value: "4+", label: "freeCodeCamp certificates" },
  { value: "7", label: "web apps deployed" },
  { value: "2025", label: "started Computer Science" },
];

export const timeline = [
  {
    year: "2024",
    title: "Started Learning Web Development",
    description:
      "Learned HTML, CSS, and JavaScript and built my first websites.",
  },
  {
    year: "2025",
    title: "Started Computer Science",
    description:
      "Began my BS Computer Science journey and strengthened my programming fundamentals.",
  },
  {
    year: "2025",
    title: "Built Full Stack Projects",
    description:
      "Created projects using React, Next.js, Flask, MongoDB, Supabase, and PostgreSQL.",
  },
  {
    year: "2026",
    title: "Built Pahina",
    description:
      "A school library management system with role-based accounts, borrow requests, and encrypted backups, built with React, TypeScript, Flask, and PostgreSQL.",
  },
  {
    year: "2026",
    title: "Frontend on Kuryenta",
    description:
      "Built the frontend in a team of five for an app that helps Filipino households plan their electricity use against a budget. It won 1st runner-up at our school hackathon on SDG 7.",
  },
  {
    year: "Now",
    title: "Freelancing",
    description: "Building websites and web apps for clients.",
  },
];

export const skills: { name: string; icon: IconType }[] = [
  { name: "React", icon: SiReact },
  { name: "Next.js", icon: SiNextdotjs },
  { name: "JavaScript", icon: SiJavascript },
  { name: "Tailwind", icon: SiTailwindcss },
  { name: "Python", icon: SiPython },
  { name: "Flask", icon: SiFlask },
  { name: "MongoDB", icon: SiMongodb },
  { name: "PostgreSQL", icon: SiPostgresql },
  { name: "Supabase", icon: SiSupabase },
  { name: "Git", icon: SiGit },
  { name: "GitHub", icon: SiGithub },
  { name: "Claude", icon: SiClaude },
];
