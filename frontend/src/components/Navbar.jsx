import { ArrowUpRight, Layers3 } from "lucide-react";

function Navbar() {
  return (
    <header className="navbar">
      <a href="/" className="brand">
        <span className="brand-icon">
          <Layers3 size={21} />
        </span>
        <span>LeadDesk</span>
      </a>

      <a href="#enquiry" className="nav-link">
        Let's talk <ArrowUpRight size={16} />
      </a>
    </header>
  );
}

export default Navbar;
