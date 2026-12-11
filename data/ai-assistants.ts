// Content for the /ai-assistants page. Plain data with no "@/" imports,
// so `node --test` can load it directly.

export const AI_PAGE_PATH = "/ai-assistants";

export interface Demo {
  id: string;
  name: string;
  kind: string;
  country: string;
  blurb: string;
  highlights: string[];
  /** Public link to the live demo, or null while it is not deployed. */
  url: string | null;
  image: string;
}

export const pageCopy = {
  eyebrow: "AI chat & booking assistants",
  title: "An assistant that answers your customers and books them in, day or night.",
  intro:
    "Customers message at midnight, during your busiest hour, or while you are with someone else. Your assistant replies straight away from your own services, hours and FAQ, checks real availability, and books the appointment. Anything it cannot answer goes to you.",
  demosTitle: "Try a live demo",
  demosIntro:
    "The demo is a working site. Ask the assistant a question, book a slot, then see it land on the staff dashboard.",
  stepsTitle: "How it works",
  fictionalNote:
    "Willow & Comb Hair Studio is a fictional business made for this demo. Its name, people and contact details are not real.",
} as const;

export const demos: Demo[] = [
  {
    id: "willow-and-comb",
    name: "Willow & Comb Hair Studio",
    kind: "Hair salon",
    country: "United States",
    blurb:
      "A salon site where the assistant answers questions about cuts and colour, suggests a stylist, and books the visit.",
    highlights: [
      "Books by chat, any time",
      "Pick a stylist or take whoever is free",
      "Staff dashboard for the day's bookings",
    ],
    url: "https://willow-and-comb-demo.vercel.app",
    image: "/projects_img/willow-and-comb.webp",
  },
];

export const steps = [
  {
    title: "Tell me about your business",
    body: "Your services, hours, team and the questions customers ask most. A short chat or a form is enough.",
  },
  {
    title: "I set up your assistant",
    body: "It goes on your website with a booking calendar and a simple dashboard. You try it before anyone else sees it.",
  },
  {
    title: "Customers chat and book",
    body: "The assistant answers and books around the clock. You check the bookings and step in when it asks you to.",
  },
];

export const offer = {
  title: "Your first setup is free",
  body: "I am taking on my first few businesses now. I will set up your assistant at no cost in exchange for honest feedback and a short testimonial once it is working for you.",
  cta: "Ask about a free setup",
} as const;

export function demoLink(demo: Demo): { href: string; label: string } | null {
  if (!demo.url) return null;
  return { href: demo.url, label: `Try the ${demo.name} demo` };
}
