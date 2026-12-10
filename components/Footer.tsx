import { profile } from "@/data/content";
import DubaiClock from "./DubaiClock";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner mono">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <span>
          Designed &amp; built in Dubai · <DubaiClock seconds={false} />
        </span>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
