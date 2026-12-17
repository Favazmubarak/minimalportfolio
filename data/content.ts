// All portfolio text lives here, so you can update it without touching the components.

export const profile = {
  name: "Ahammed Favaz K M",
  short: "Favaz",
  role: "Full Stack Developer",
  location: "Dubai, United Arab Emirates",
  coords: "25.2048° N, 55.2708° E",
  email: "ahammedfavazkm@gmail.com",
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

// About: the text plays once when the section comes into view; scrolling only plays the film beside it.
// - title: wrap one word in *asterisks* for the orange italic. It types itself, with one typo it fixes.
// - body: short paragraphs under the headline.
export const aboutIntro = {
  title: "A developer who *ships*.",
  typo: { wrong: "shpis", right: "ships" },
  body: [
    "I'm Favaz, a full stack developer in Dubai, currently a Software Engineer at Advoxy.",
    "From a café queue system 250+ people use every day to real-time platforms and client CMSs, I own features end to end, use AI tools daily to move fast, and check every line before it goes live.",
  ],
};
// "A day in the life": the sticky note on the About film shows these as you scroll through the day.
// `at` is the time of day in 24h "HH:MM" (past midnight, keep counting: "24:30" shows as 00:30).
export const day = [
  { at: "06:40", text: "Alarm. Snooze. Alarm." },
  { at: "07:30", text: "First coffee, inbox" },
  { at: "09:30", text: "Standup" },
  { at: "10:00", text: "Deep work, headphones on" },
  { at: "12:30", text: "Lunch and someone's PR" },
  { at: "14:00", text: "Chasing a race condition" },
  { at: "16:00", text: "Code review" },
  { at: "17:30", text: "Shipping to production" },
  { at: "19:00", text: "Evening walk" },
  { at: "20:30", text: "Side project time" },
  { at: "22:30", text: "One more commit" },
  { at: "24:30", text: "Okay, logging off" },
];

export const experience = [
  {
    role: "Software Engineer (Full Stack)",
    company: "Advoxy",
    place: "Dubai, UAE",
    period: "Jun 2026 — Present",
    points: [
      "Manage end-to-end development from requirement analysis and planning to testing and deployment.",
      "Develop scalable SaaS applications using React.js, Next.js, Node.js, Express.js, TypeScript, and MongoDB.",
      "Architect backend systems, RESTful APIs, database structures, authentication, and third-party integrations.",
      "Collaborate directly with management on technical architecture, feature planning, and product strategy.",
    ],
  },
  {
    role: "Full Stack Developer (MERN)",
    company: "Devxtra",
    place: "Kerala, India",
    period: "Apr 2025 — Apr 2026",
    points: [
      "Architected and deployed 3 production-grade full stack applications serving 250+ daily users.",
      "Optimized backend architecture and database queries, reducing API response latency by 35%.",
      "Built responsive UIs with React.js and Next.js integrated with secure REST APIs and event-driven real-time features.",
      "Adopted TypeScript across frontend and backend, improving maintainability and reducing runtime errors.",
    ],
  },
  {
    role: "Full Stack Developer (MERN)",
    company: "Codeedex Technologies",
    place: "Kerala, India",
    period: "Jan 2025 — Mar 2025",
    points: [
      "Delivered 3 client projects across CMS, eCommerce, and marketplace platforms using React.js and Next.js.",
      "Developed TypeScript backend services with Node.js and MongoDB aligned with consistent REST API contracts.",
      "Built and integrated 8+ admin modules and REST API workflows in cross-functional teams of 5–8 members.",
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
