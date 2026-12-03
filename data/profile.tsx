import type { IconType } from "@icons-pack/react-simple-icons";
import {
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
  "music",
  "contact",
] as const;

export type SectionId = (typeof SECTIONS)[number];

export const profile = {
  name: "Carl Jasper Ramos",
  role: "Aspiring Full Stack Developer",
  bio: "Computer Science student building modern web applications with Next.js, React, and cloud databases.",
  quote: {
    text: "Pain is inevitable. Suffering is optional.",
    author: "Haruki Murakami",
  },
  avatar: "/profile.png",
  email: "carljasperramos97@gmail.com",
  resume: "/resume.pdf",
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
    href: "https://instagram.com/yourusername",
    icon: SiInstagram,
  },
  {
    label: "Facebook",
    href: "https://facebook.com/yourusername",
    icon: SiFacebook,
  },
];

export const aboutParagraphs = [
  "I am Carl, a Computer Science student passionate about building modern web applications and continuously improving my development skills.",
  "My primary focus is creating full-stack applications using modern JavaScript frameworks, scalable backend technologies, and cloud databases. I enjoy turning ideas into practical solutions while learning industry-standard tools and best practices.",
  "Currently, I am focused on strengthening my skills in Next.js, TypeScript, backend development, and building real-world projects that solve practical problems.",
];

export const stats = [
  { value: "4+", label: "freeCodeCamp certificates" },
  { value: "5+", label: "personal projects" },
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
    year: "Future",
    title: "Aspiring Software Engineer",
    description:
      "Continuing to learn modern technologies and build impactful applications.",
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
];
