import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Reveal } from "@/components/luxe/Reveal";
import heroImg from "@/assets/luxe-hero.jpg";
import ringImg from "@/assets/luxe-ring.jpg";
import setImg from "@/assets/luxe-set.jpg";
import atelierImg from "@/assets/luxe-atelier.jpg";

export const Route = createFileRoute("/luxe/collections")({
  head: () => ({
    meta: [
      { title: "Collections — Aurum Atelier | Rings, Parures & Bridal Gold" },
      {
        name: "description",
        content:
          "Browse Aurum Atelier collections: solitaire rings, bridal parures, collars and heirloom restorations in hand-finished 22k gold.",
      },
      { property: "og:title", content: "Collections — Aurum Atelier" },
      {
        property: "og:description",
        content: "Rings, parures, collars and bridal gold, hand-finished and made to order.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LuxeCollections,
});

type Piece = { name: string; cat: string; price: string; img: string; note: string };

const PIECES: Piece[] = [
  {
    name: "Solitaire Aureus",
    cat: "Rings",
    price: "From ₹1,85,000",
    img: ringImg,
    note: "Channel-set brilliants, 22k band",
  },
  {
    name: "Vivienne Parure",
    cat: "Bridal",
    price: "From ₹4,20,000",
    img: setImg,
    note: "Bangle, earrings and pendant",
  },
  {
    name: "Regalia Collar",
    cat: "Necklaces",
    price: "From ₹7,60,000",
    img: heroImg,
    note: "Hand-granulated fringe collar",
  },
  {
    name: "Ember Band",
    cat: "Rings",
    price: "From ₹94,000",
    img: ringImg,
    note: "Polished 22k, engraved interior",
  },
  {
    name: "Kalbadevi Suite",
    cat: "Bridal",
    price: "From ₹5,80,000",
    img: setImg,
    note: "Seven-piece trousseau set",
  },
  {
    name: "Atelier Archive",
    cat: "Restoration",
    price: "On request",
    img: atelierImg,
    note: "Heirloom renewal, by assessment",
  },
];

const CATS = ["All", "Rings", "Bridal", "Necklaces", "Restoration"] as const;

function LuxeCollections() {
  const [cat, setCat] = useState<(typeof CATS)[number]>("All");
  const list = useMemo(() => (cat === "All" ? PIECES : PIECES.filter((p) => p.cat === cat)), [cat]);

  return (
    <>
      <section className="lx-section" style={{ paddingBottom: 34 }}>
        <div className="lx-wrap">
          <Reveal>
            <p className="lx-eyebrow">Collections</p>
            <h1 style={{ fontSize: "clamp(40px,7vw,72px)", margin: "16px 0 18px" }}>
              Pieces currently <span className="lx-gold-text">on the bench</span>
            </h1>
            <p className="lx-muted" style={{ maxWidth: 540 }}>
              Each design can be adjusted in metal weight, stone and proportion. Lead time is six to
              fourteen weeks.
            </p>
          </Reveal>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 30 }}>
            {CATS.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`lx-btn${cat === c ? " lx-btn-solid" : " lx-btn-ghost"}`}
                style={{ padding: "10px 20px" }}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="lx-section" style={{ paddingTop: 0 }}>
        <div className="lx-wrap">
          <div className="lx-grid">
            {list.map((p, i) => (
              <Reveal key={p.name} delay={i * 90}>
                <article className="lx-piece">
                  <img src={p.img} alt={p.name} loading="lazy" width={1000} height={1200} />
                  <div className="lx-piece-body">
                    <h3>{p.name}</h3>
                    <p className="lx-muted" style={{ fontSize: 13, margin: "4px 0 8px" }}>
                      {p.note}
                    </p>
                    <em>{p.price}</em>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
          <div style={{ marginTop: 40 }}>
            <Link to="/luxe/contact" className="lx-btn lx-btn-solid">
              Enquire about a piece
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
