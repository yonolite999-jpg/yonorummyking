import { createFileRoute, Link } from "@tanstack/react-router";
import { Reveal } from "@/components/luxe/Reveal";
import atelierImg from "@/assets/luxe-atelier.jpg";
import ringImg from "@/assets/luxe-ring.jpg";

export const Route = createFileRoute("/luxe/about")({
  head: () => ({
    meta: [
      { title: "The Maison — Aurum Atelier | Master Goldsmiths Since 1984" },
      {
        name: "description",
        content:
          "Inside Aurum Atelier: eleven artisans, granulation and repoussé by hand, and a four-decade obsession with 22k gold.",
      },
      { property: "og:title", content: "The Maison — Aurum Atelier" },
      {
        property: "og:description",
        content: "Eleven artisans, one bench, four decades of hand-finished 22k gold jewellery.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LuxeAbout,
});

const TIMELINE = [
  {
    y: "1984",
    t: "One bench",
    d: "Founder Ratan Sheth opens a single-room workshop off Kalbadevi with a loupe and a blowtorch.",
  },
  {
    y: "1997",
    t: "The granulation revival",
    d: "The atelier rebuilds a lost Deccan granulation technique for a museum commission.",
  },
  {
    y: "2009",
    t: "Marine Drive salon",
    d: "A private, appointment-only salon opens overlooking the bay.",
  },
  {
    y: "2026",
    t: "Eleven hands",
    d: "Still made to order. Still signed by the goldsmith who finished it.",
  },
];

function LuxeAbout() {
  return (
    <>
      <section className="lx-section" style={{ paddingBottom: 0 }}>
        <div className="lx-wrap">
          <Reveal>
            <p className="lx-eyebrow">The Maison</p>
            <h1 style={{ fontSize: "clamp(40px,7vw,74px)", margin: "16px 0 20px", maxWidth: 760 }}>
              We measure our year in <span className="lx-gold-text">pieces</span>, not quarters
            </h1>
            <p className="lx-muted" style={{ maxWidth: 560 }}>
              Aurum Atelier produces fewer than two hundred pieces a year. Each begins as a
              conversation and ends as an object we would be happy to see returned to us in fifty
              years for polishing.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="lx-section">
        <div className="lx-wrap lx-split">
          <Reveal>
            <div className="lx-frame">
              <img
                src={atelierImg}
                alt="Master goldsmith at work"
                loading="lazy"
                width={1200}
                height={900}
              />
            </div>
          </Reveal>
          <Reveal delay={120}>
            <p className="lx-eyebrow">Craft</p>
            <h2 style={{ fontSize: "clamp(30px,4.4vw,46px)", margin: "14px 0 16px" }}>
              Hand tools, mostly
            </h2>
            <p className="lx-muted">
              Wax carving, lost-wax casting, granulation, repoussé, hand-engraving and a final agate
              burnish. Machines assist; they never decide. Every stone is set under a loupe, and
              every finished piece rests a week before it leaves the bench.
            </p>
            <div className="lx-stats">
              <div>
                <b>200</b>
                <small>Pieces a year</small>
              </div>
              <div>
                <b>6–14</b>
                <small>Weeks to make</small>
              </div>
              <div>
                <b>∞</b>
                <small>Lifetime care</small>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="lx-section" style={{ background: "rgba(255,255,255,.02)" }}>
        <div className="lx-wrap">
          <Reveal>
            <div className="lx-section-head">
              <p className="lx-eyebrow">History</p>
              <h2>Four decades, briefly told</h2>
            </div>
          </Reveal>
          <div className="lx-grid">
            {TIMELINE.map((t, i) => (
              <Reveal key={t.y} delay={i * 100}>
                <article className="lx-card">
                  <span className="lx-num">{t.y}</span>
                  <h3>{t.t}</h3>
                  <p className="lx-muted">{t.d}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="lx-section">
        <div className="lx-wrap lx-split">
          <Reveal>
            <p className="lx-eyebrow">Materials</p>
            <h2 style={{ fontSize: "clamp(30px,4.4vw,46px)", margin: "14px 0 16px" }}>
              Ethically sourced, fully traceable
            </h2>
            <p className="lx-muted">
              Our gold is refined from certified recycled bullion. Coloured stones are bought
              directly at origin, and every diamond above 0.30ct arrives with independent
              certification. Provenance papers travel with the piece.
            </p>
            <div style={{ marginTop: 28 }}>
              <Link to="/luxe/contact" className="lx-btn">
                Speak with the atelier
              </Link>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="lx-frame">
              <img
                src={ringImg}
                alt="Gold band with channel-set diamonds"
                loading="lazy"
                width={1000}
                height={1200}
              />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
