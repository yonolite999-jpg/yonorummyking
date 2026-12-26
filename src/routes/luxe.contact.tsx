import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Reveal } from "@/components/luxe/Reveal";
import setImg from "@/assets/luxe-set.jpg";

export const Route = createFileRoute("/luxe/contact")({
  head: () => ({
    meta: [
      { title: "Contact & Private Viewings — Aurum Atelier, Mumbai" },
      {
        name: "description",
        content:
          "Request a private, one-to-one viewing at the Aurum Atelier salon on Marine Drive, or enquire about a bespoke commission.",
      },
      { property: "og:title", content: "Contact & Private Viewings — Aurum Atelier" },
      {
        property: "og:description",
        content: "Appointment-only viewings and bespoke commission enquiries at our Mumbai salon.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LuxeContact,
});

function LuxeContact() {
  const [sent, setSent] = useState(false);

  return (
    <section className="lx-section">
      <div className="lx-wrap lx-split">
        <Reveal>
          <p className="lx-eyebrow">Contact</p>
          <h1 style={{ fontSize: "clamp(36px,6vw,62px)", margin: "16px 0 18px" }}>
            Request a <span className="lx-gold-text">private viewing</span>
          </h1>
          <p className="lx-muted" style={{ maxWidth: 470 }}>
            Tell us a little about the piece you have in mind. A member of the atelier replies
            within one working day.
          </p>

          <form
            style={{ marginTop: 34, maxWidth: 470 }}
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
          >
            <label className="lx-field">
              <span>Name</span>
              <input required name="name" placeholder="Your full name" />
            </label>
            <label className="lx-field">
              <span>Email</span>
              <input required type="email" name="email" placeholder="you@example.com" />
            </label>
            <label className="lx-field">
              <span>Your enquiry</span>
              <textarea
                required
                name="message"
                rows={4}
                placeholder="A bridal parure for December…"
              />
            </label>
            <button type="submit" className="lx-btn lx-btn-solid">
              Send enquiry
            </button>
            {sent && (
              <p className="lx-note">
                Thank you — your enquiry has been noted. We will be in touch shortly.
              </p>
            )}
          </form>

          <div className="lx-rule" style={{ margin: "40px 0 26px" }} />
          <div className="lx-stats">
            <div>
              <b style={{ fontSize: 20 }}>Salon</b>
              <small>12 Marine Drive, Mumbai</small>
            </div>
            <div>
              <b style={{ fontSize: 20 }}>Hours</b>
              <small>Tue–Sat, by appointment</small>
            </div>
            <div>
              <b style={{ fontSize: 20 }}>Email</b>
              <small>atelier@aurum.example</small>
            </div>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="lx-frame">
            <img
              src={setImg}
              alt="Gold bracelet and earrings on marble"
              loading="lazy"
              width={1000}
              height={1200}
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
