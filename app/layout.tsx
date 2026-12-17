import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/fraunces/full-italic.css";
import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/noto-kufi-arabic";
import "@fontsource-variable/hanken-grotesk";
import "@fontsource-variable/caveat";
import "lenis/dist/lenis.css";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import { profile } from "@/data/content";

const site = "https://ahmdfavaz.online";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: "Ahammed Favaz K M — Full Stack Developer in Dubai",
  description:
    "Full stack developer based in Dubai, UAE. I build real-time web apps, APIs and AI-assisted products with Next.js, Node.js and TypeScript. Available immediately.",
  keywords: [
    "Full Stack Developer Dubai",
    "Next.js Developer UAE",
    "Node.js Developer Dubai",
    "MERN Developer",
    "Ahammed Favaz",
  ],
  openGraph: {
    title: "Ahammed Favaz K M — Full Stack Developer in Dubai",
    description: "Real-time web apps, APIs and AI-assisted products. Based in Dubai, available immediately.",
    url: site,
    siteName: "Ahammed Favaz",
    locale: "en_AE",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
  appleWebApp: { title: "Favaz" },
  authors: [{ name: "Ahammed Favaz K M", url: site }],
};

export const viewport: Viewport = {
  themeColor: "#f3ede3",
};

const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.role,
  email: `mailto:${profile.email}`,
  url: site,
  address: { "@type": "PostalAddress", addressLocality: "Dubai", addressCountry: "AE" },
  sameAs: [profile.linkedin, profile.github],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }}
        />
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
