import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useState } from "react";
import luxeCss from "../luxe.css?url";

export const Route = createFileRoute("/luxe")({
  head: () => ({
    links: [
      { rel: "stylesheet", href: luxeCss },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500&family=Jost:wght@200;300;400;500&display=swap",
      },
    ],
  }),
  component: LuxeLayout,
});

const NAV = [
  { to: "/luxe", label: "Home" },
  { to: "/luxe/collections", label: "Collections" },
  { to: "/luxe/about", label: "Maison" },
  { to: "/luxe/contact", label: "Contact" },
] as const;

function LuxeLayout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="lx">
      <header className="lx-header">
        <div className="lx-wrap lx-header-inner">
          <Link to="/luxe" className="lx-logo">
            <b className="lx-gold-text">AURUM</b>
            <span>Atelier</span>
          </Link>
          <nav className={`lx-nav${open ? " open" : ""}`}>
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: n.to === "/luxe" }}
                activeProps={{ className: "active" }}
                onClick={() => setOpen(false)}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Link to="/luxe/contact" className="lx-btn lx-btn-solid lx-cta-desktop">
              Book a viewing
            </Link>
            <button
              className="lx-burger"
              aria-label="Toggle menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? "\u2715" : "\u2630"}
            </button>
          </div>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="lx-footer">
        <div className="lx-wrap">
          <div className="lx-footer-grid">
            <div>
              <div className="lx-logo" style={{ marginBottom: 14 }}>
                <b className="lx-gold-text">AURUM</b>
                <span>Atelier</span>
              </div>
              <p className="lx-muted" style={{ maxWidth: 340 }}>
                Hand-finished fine jewellery in 22k gold, made to order in our atelier since 1984.
              </p>
            </div>
            <div>
              <h5>Explore</h5>
              {NAV.map((n) => (
                <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/luxe" }}>
                  {n.label}
                </Link>
              ))}
            </div>
            <div>
              <h5>Atelier</h5>
              <a href="mailto:atelier@aurum.example">atelier@aurum.example</a>
              <a href="tel:+912200000000">+91 22 0000 0000</a>
              <span className="lx-muted" style={{ fontSize: 13, display: "block", paddingTop: 5 }}>
                12 Marine Drive, Mumbai
              </span>
            </div>
          </div>
          <p className="lx-copy">
            © {new Date().getFullYear()} Aurum Atelier. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
