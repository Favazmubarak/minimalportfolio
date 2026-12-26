import Intro from "@/components/Intro";
import Marquee from "@/components/Marquee";
import About from "@/components/About";
import Experience from "@/components/Experience";
import Projects from "@/components/Projects";
import Toolkit from "@/components/Toolkit";
import Now from "@/components/Now";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import ScrollProgress from "@/components/ScrollProgress";
import CursorTrail from "@/components/CursorTrail";
import { marquee } from "@/data/content";

export default function Home() {
  return (
    <>
      <ScrollProgress />
      <CursorTrail />
      <Intro />
      <main>
        <Marquee items={marquee} />
        <About />
        <Experience />
        <Projects />
        <Toolkit />
        <Now />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
