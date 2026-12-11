import { profile } from "@/data/content";
import DubaiClock from "./DubaiClock";

const footerLinks = [
  { href: "#work", label: "Work" },
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
  { href: "#toolkit", label: "Toolkit" },
  { href: "#now", label: "Now" },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-bar">
        <div className="footer-left">
          <a href="#top" className="footer-logo">
            af<span>.</span>
          </a>
          <span className="footer-copy">
            © {new Date().getFullYear()} {profile.name}
          </span>
          <span className="footer-sep" aria-hidden>
            ·
          </span>
          <span className="footer-place">
            Dubai, UAE · <DubaiClock seconds={false} />
          </span>
        </div>

        <nav className="footer-nav" aria-label="Footer">
          {footerLinks.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <a href="#top" className="footer-top">
          Back to top <span aria-hidden>↑</span>
        </a>
      </div>
    </footer>
  );
}
