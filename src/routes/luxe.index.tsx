import { createFileRoute, Link } from "@tanstack/react-router";
import { Reveal } from "@/components/luxe/Reveal";
import heroImg from "@/assets/luxe-hero.jpg";
import ringImg from "@/assets/luxe-ring.jpg";
import setImg from "@/assets/luxe-set.jpg";
import atelierImg from "@/assets/luxe-atelier.jpg";

export const Route = createFileRoute("/luxe/")({
  head: () => ({
    meta: [
      { title: "Aurum Atelier — Handcrafted 22k Gold Fine Jewellery" },
      {
        name: "description",
        content:
          "Aurum Atelier crafts made-to-order 22k gold fine jewellery. Timeless design, master goldsmiths, private viewings in Mumbai.",
      },
      { property: "og:title", content: "Aurum Atelier — Handcrafted 22k Gold Fine Jewellery" },
      {
        property: "og:description",
        content:
          "Made-to-order 22k gold fine jewellery, hand-finished by master goldsmiths since 1984.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LuxeHome,
});

const MARQUEE = [
  "22 Karat Gold",
  "Made To Order",
  "Master Goldsmiths",
  "Lifetime Care",
  "Ethically Sourced",
  "Private Viewings",
];

const SERVICES = [
  {
    n: "01",
    t: "Bespoke Commissions",
    d: "A private design dialogue: sketch, wax model, and hand-finish — one piece, made only for you.",
  },
  {
    n: "02",
    t: "Bridal Ateliers",
    d: "Complete trousseau sets designed around your ceremony, delivered in heirloom presentation cases.",
  },
  {
    n: "03",
    t: "Restoration",
    d: "Heritage pieces re-polished, re-set and structurally renewed by our conservation bench.",
  },
];

const PIECES = [
  { img: ringImg, name: "Solitaire Aureus", price: "From ₹1,85,000" },
  { img: setImg, name: "Vivienne Parure", price: "From ₹4,20,000" },
  { img: heroImg, name: "Regalia Collar", price: "From ₹7,60,000" },
];

const QUOTES = [
  {
    q: "The most quietly confident jewellery house in the country. Nothing shouts; everything lasts.",
    a: "Vogue India",
  },
  {
    q: "My grandmother's collar was reborn here. I cried when I opened the case.",
    a: "Ananya R., Client",
  },
  {
    q: "Six months of correspondence for one ring — and worth every letter.",
    a: "D. Mehta, Client",
  },
];

function LuxeHome() {
  return (
    <>
      <section className="lx-hero">
        <img
          src={heroImg}
          alt="22 karat gold collar necklace on black silk"
          className="lx-hero-img"
          width={1600}
          height={1200}
        />
        <div className="lx-wrap lx-hero-inner">
          <p className="lx-eyebrow">Est. 1984 · Mumbai</p>
          <h1>
            Gold, shaped by <span className="lx-gold-text">patient hands</span>
          </h1>
          <p className="lx-muted">
            Aurum Atelier makes a small number of pieces each year. Every one is drawn, cast and
            finished by a single goldsmith — and signed.
          </p>
          <div className="lx-hero-cta">
            <Link to="/luxe/collections" className="lx-btn lx-btn-solid">
              View collections
            </Link>
            <Link to="/luxe/contact" className="lx-btn lx-btn-ghost">
              Book a viewing
            </Link>
          </div>
        </div>
      </section>

      <div className="lx-marquee">
        <div className="lx-marquee-track">
          {[...MARQUEE, ...MARQUEE].map((m, i) => (
            <span key={i}>✦ {m}</span>
          ))}
        </div>
      </div>

      <section className="lx-section" id="maison">
        <div className="lx-wrap lx-split">
          <Reveal>
            <p className="lx-eyebrow">The Maison</p>
            <h2 style={{ fontSize: "clamp(32px,5vw,52px)", margin: "14px 0 18px" }}>
              Four decades at one bench
            </h2>
            <p className="lx-muted">
              We were founded by a single goldsmith with one workbench and a loupe. Today eleven
              artisans work in the same room, using the same granulation and repoussé techniques —
              only the clientele has changed.
            </p>
            <div className="lx-stats">
              <div>
                <b>1984</b>
                <small>Founded</small>
              </div>
              <div>
                <b>11</b>
                <small>Artisans</small>
              </div>
              <div>
                <b>22k</b>
                <small>Pure gold</small>
              </div>
            </div>
            <div style={{ marginTop: 30 }}>
              <Link to="/luxe/about" className="lx-btn">
                Our story
              </Link>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="lx-frame">
              <img
                src={atelierImg}
                alt="Goldsmith hand-finishing a ring at the atelier bench"
                loading="lazy"
                width={1200}
                height={900}
              />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="lx-section" style={{ background: "rgba(255,255,255,.02)" }}>
        <div className="lx-wrap">
          <Reveal>
            <div className="lx-section-head">
              <p className="lx-eyebrow">Services</p>
              <h2>Made for one person at a time</h2>
              <p className="lx-muted">Three ways to work with the atelier.</p>
            </div>
          </Reveal>
          <div className="lx-grid">
            {SERVICES.map((s, i) => (
              <Reveal key={s.n} delay={i * 110}>
                <article className="lx-card">
                  <span className="lx-num">{s.n}</span>
                  <h3>{s.t}</h3>
                  <p className="lx-muted">{s.d}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="lx-section">
        <div className="lx-wrap">
          <Reveal>
            <div className="lx-section-head">
              <p className="lx-eyebrow">Signature pieces</p>
              <h2>The current collection</h2>
            </div>
          </Reveal>
          <div className="lx-grid">
            {PIECES.map((p, i) => (
              <Reveal key={p.name} delay={i * 110}>
                <article className="lx-piece">
                  <img src={p.img} alt={p.name} loading="lazy" width={1000} height={1200} />
                  <div className="lx-piece-body">
                    <h3>{p.name}</h3>
                    <em>{p.price}</em>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
          <div style={{ marginTop: 34 }}>
            <Link to="/luxe/collections" className="lx-btn">
              See all pieces
            </Link>
          </div>
        </div>
      </section>

      <section className="lx-section" style={{ background: "rgba(255,255,255,.02)" }}>
        <div className="lx-wrap">
          <Reveal>
            <div className="lx-section-head">
              <p className="lx-eyebrow">In their words</p>
              <h2>Quietly spoken of</h2>
            </div>
          </Reveal>
          <div className="lx-grid">
            {QUOTES.map((q, i) => (
              <Reveal key={q.a} delay={i * 110}>
                <blockquote className="lx-quote">
                  <p>“{q.q}”</p>
                  <small>{q.a}</small>
                </blockquote>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="lx-section">
        <div className="lx-wrap" style={{ textAlign: "center" }}>
          <Reveal>
            <p className="lx-eyebrow">Private appointment</p>
            <h2 style={{ fontSize: "clamp(32px,6vw,60px)", margin: "16px 0 18px" }}>
              Come and see the <span className="lx-gold-text">gold in person</span>
            </h2>
            <p className="lx-muted" style={{ maxWidth: 520, margin: "0 auto 30px" }}>
              Viewings are one-to-one, by appointment, at our Marine Drive salon.
            </p>
            <Link to="/luxe/contact" className="lx-btn lx-btn-solid">
              Request an appointment
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
