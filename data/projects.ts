import { Project } from "@/types/project";
import {
  SiDrizzle,
  SiFlask,
  SiNextdotjs,
  SiPostgresql,
  SiReact,
  SiSupabase,
  SiTailwindcss,
  SiTypescript,
  SiVite,
} from "@icons-pack/react-simple-icons";

export const projects: Project[] = [
  {
    title: "Local Service Website System",
    category: "Client Concept",
    description:
      "Reusable, conversion focused website system built for local service businesses across landscaping, auto detailing, plumbing, and exterior washing. Features a full bleed hero, live estimate calculator, custom accessible dropdowns, and instant shareable client preview links.",

    image: "/projects_img/local-business-system.png",

    tech: [
      { name: "Next.js", icon: SiNextdotjs },
      { name: "React", icon: SiReact },
      { name: "TypeScript", icon: SiTypescript },
      { name: "Tailwind", icon: SiTailwindcss },
    ],

    live: "https://client-preview-template.vercel.app",
  },

  {
    title: "Kuryenta",
    category: "Team project",
    award: "Hackathon 1st runner up",
    description:
      "Helps households track electricity use against a monthly budget. Log meter readings, see what each appliance costs, plan usage to fit the month, and check if solar pays off. I built the frontend in a team of five.",

    image: "/projects_img/kuryenta.webp",

    tech: [
      { name: "React", icon: SiReact },
      { name: "Vite", icon: SiVite },
      { name: "Tailwind", icon: SiTailwindcss },
      { name: "Flask", icon: SiFlask },
      { name: "Supabase", icon: SiSupabase },
    ],

    github: "https://github.com/zora-ao/Kuryenta",
    live: "https://kuryenta-101.vercel.app",
  },

  {
    title: "Pahina",
    category: "Full Stack",
    description:
      "School library management system with role based accounts, a searchable book catalog, borrow requests moving from pending to pickup to returned, and admin only encrypted database backups.",

    image: "/projects_img/pahina.webp",

    tech: [
      { name: "React", icon: SiReact },
      { name: "TypeScript", icon: SiTypescript },
      { name: "Flask", icon: SiFlask },
      { name: "PostgreSQL", icon: SiPostgresql },
    ],

    github: "https://github.com/zora-ao/library_management_system_v1",
    live: "https://library-management-system-libra.vercel.app",
  },

  {
    title: "A Day in a Life",
    category: "Full Stack · Private",
    description:
      "Private shared journal for small groups of friends and classmates. Members plan events, tasks, and a bucket list together, and post a daily photo to keep the group streak going. Click the title to preview the interface screenshot.",

    image: "/projects_img/a-day-in-a-life.webp",

    tech: [
      { name: "Next.js", icon: SiNextdotjs },
      { name: "TypeScript", icon: SiTypescript },
      { name: "Drizzle", icon: SiDrizzle },
      { name: "PostgreSQL", icon: SiPostgresql },
    ],
  },
];
