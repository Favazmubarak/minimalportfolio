// All portfolio text lives here, so you can update it without touching the components.

export const profile = {
  name: "Ahammed Favaz K M",
  short: "Favaz",
  role: "Full Stack Developer",
  location: "Dubai, United Arab Emirates",
  coords: "25.2048° N, 55.2708° E",
  email: "favazkoppath10@gmail.com",
  phone: "+971 50 329 0580",
  linkedin: "https://www.linkedin.com/in/favazmubarak",
  github: "https://github.com/Favazmubarak",
  cv: "/Ahammed_Favaz_K_M_CV.pdf",
  available: "Open to full-time roles in the UAE · Available immediately",
};

export const stats = [
  { value: 2, suffix: "+", label: "Years shipping production software" },
  { value: 250, suffix: "+", label: "People using my apps every day" },
  { value: 6, suffix: "+", label: "Client & in-house apps delivered" },
  { value: 35, suffix: "%", label: "Faster APIs after my optimisation work" },
];

export const about =
  "I'm a full stack developer based in Dubai. I like turning messy, real-world problems into software that people rely on every day, from a café queue system to real-time platforms and client CMSs. I own features end to end, use AI tools daily to move fast, and I check every line before it goes live.";

export const experience = [
  {
    role: "Software Engineer (Full Stack)",
    company: "Advoxy",
    place: "Dubai, UAE",
    period: "Jun 2026 — Present",
    points: [
      "Own features end to end, from requirements to deployment.",
      "Design APIs, data models, authentication and third-party integrations.",
      "Work directly with management on product planning.",
    ],
  },
  {
    role: "Full Stack Developer (MERN)",
    company: "Devxtra",
    place: "Kerala, India",
    period: "Apr 2025 — Apr 2026",
    points: [
      "Built and deployed 3 production apps serving 250+ daily users.",
      "Cut API response latency by 35% through query and architecture work.",
      "Introduced TypeScript across frontend and backend.",
    ],
  },
  {
    role: "Full Stack Developer (MERN)",
    company: "Codeedex Technologies",
    place: "Kerala, India",
    period: "Jan 2025 — Mar 2025",
    points: [
      "Delivered 3 client projects: eCommerce, marketplace and CMS.",
      "Built 8+ admin modules and REST API workflows.",
    ],
  },
];

export type Project = {
  id: string;
  index: string;
  title: string;
  kind: string;
  year: string;
  summary: string;
  highlights: string[];
  stack: string[];
  live?: string;
  source?: string;
  art: "queue" | "cms" | "shop" | "chat";
  tone: string; // card background
  ink: string; // card accent
};

export const projects: Project[] = [
  {
    id: "cafe",
    index: "01",
    title: "Café Queue & Status System",
    kind: "Client project · Live",
    year: "2025",
    summary:
      "A real-time queue and order-status system for a busy local café. Customers watch their order move from preparing to ready, and staff run everything from one simple dashboard.",
    highlights: ["250+ daily users", "Live within 24 hours", "Real-time updates"],
    stack: ["Next.js", "React", "TypeScript", "Google Sheets API", "Vercel"],
    live: "https://chai-couple-chafe.vercel.app",
    source: "https://github.com/javaadde/order-table",
    art: "queue",
    tone: "#EFD9C3",
    ink: "#B8481F",
  },
  {
    id: "topo",
    index: "02",
    title: "Topo — Custom CMS & Live Sync",
    kind: "Client project",
    year: "2025",
    summary:
      "A client website with a fully custom CMS. Changes in the admin panel appear on the public site within seconds, with no page refresh. The admin area is protected by JWT in httpOnly cookies and Next.js edge middleware.",
    highlights: ["Live sync in 10–15s", "Edge-protected admin", "WebP/AVIF media"],
    stack: ["Next.js", "TypeScript", "MongoDB", "Cloudinary", "Framer Motion"],
    art: "cms",
    tone: "#D5E2DC",
    ink: "#1F5B5C",
  },
  {
    id: "watchwave",
    index: "03",
    title: "Watch Wave — eCommerce Platform",
    kind: "Personal project",
    year: "2024",
    summary:
      "A full MERN eCommerce platform with product listings, cart, order tracking and an admin dashboard. Secured with JWT and sessions, with optimised queries, deployed on Azure.",
    highlights: ["Full shopping flow", "Admin dashboard", "Deployed on Azure"],
    stack: ["React", "Node.js", "Express", "MongoDB", "Azure"],
    art: "shop",
    tone: "#E8E0CC",
    ink: "#7A5A1E",
  },
  {
    id: "confero",
    index: "04",
    title: "Confero — Real-Time Networking",
    kind: "Team project · In progress",
    year: "2026",
    summary:
      "A professional networking platform built around a real-time backend: WebSocket messaging, WebRTC video calls, Redis pub/sub and RabbitMQ, with RBAC, Docker, CI/CD and monitoring.",
    highlights: ["Video calls & chat", "Event-driven backend", "CI/CD + monitoring"],
    stack: ["Node.js", "TypeScript", "WebRTC", "Redis", "RabbitMQ", "Docker"],
    source: "https://github.com/devxtra-community/confero",
    art: "chat",
    tone: "#DCD6E6",
    ink: "#4B3C7A",
  },
];

export const toolkit = [
  { group: "Frontend", items: ["React", "Next.js", "TypeScript", "Framer Motion", "Tailwind CSS"] },
  { group: "Backend", items: ["Node.js", "Express", "REST APIs", "WebSockets", "WebRTC"] },
  { group: "Data", items: ["MongoDB", "MySQL", "Redis", "RabbitMQ"] },
  { group: "Cloud & DevOps", items: ["Docker", "Nginx", "CI/CD", "AWS", "Azure"] },
  { group: "AI-assisted", items: ["Claude Code", "Cursor", "LLM APIs", "Automation"] },
];

export const marquee = [
  "Next.js",
  "Node.js",
  "TypeScript",
  "Real-time systems",
  "AI-assisted development",
  "MongoDB",
  "Redis",
  "Docker",
  "AWS",
  "Clean APIs",
];

export const now = [
  { label: "Building", text: "Production features as a Software Engineer at Advoxy, Dubai." },
  { label: "Exploring", text: "AI automation: LLM APIs, agents and workflow tools." },
  { label: "Looking for", text: "A full-time team in the UAE where I can ship fast and keep growing." },
];
