import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { MobileNav } from "@/components/MobileNav";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Contact",
  description: "Tell us what you're working on: the idea, the location, and the timing. Email hello@phntm.com.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact · PHNTM",
    description: "Tell us what you're working on: the idea, the location, and the timing. Email hello@phntm.com.",
    url: "/contact",
    type: "website",
  },
};

const ICONS = [
  "icon-ppp-white.png",
  "icon-arrows-white.png",
  "icon-globe-white.png",
  "icon-cluster-white.png",
  "icon-star-white.png",
  "icon-portal-white.png",
];

export default function ContactPage() {
  return (
    <div className="contact-page" data-theme="dark">
      <Header variant="dark" />
      <MobileNav variant="dark" />
      <main className="contact band band-dark">
        <div className="contact__in">
          <div className="contact__col">
            <div className="eyebrow" data-reveal>
              <span>Contact</span>
              <span className="rule"></span>
            </div>
            <h1 className="contact__h" data-reveal>
              Tell us what you&apos;re working on.
            </h1>
            <p className="lede contact__lede" data-reveal data-reveal-d="1">
              Share the idea, the location, and the timing. Whether you&apos;re
              starting with a brief or still figuring it out, we&apos;d like to
              hear about it.
            </p>
            <a className="btn contact__mail" href="mailto:hello@phntm.com" data-reveal data-reveal-d="1">
              Email hello@phntm.com <span className="arw">→</span>
            </a>

            <div className="contact__more">
              <div className="contact__work" data-reveal>
                <h2 className="contact__h2">Work with us</h2>
                <p>
                  For roles and freelance opportunities, see our{" "}
                  <Link href="/about#careers">openings</Link> or email{" "}
                  <a href="mailto:careers@phntm.com">careers@phntm.com</a> with a
                  short introduction and examples of your work.
                </p>
              </div>
              <nav className="contact__links mono" aria-label="Elsewhere" data-reveal>
                <a href="https://www.instagram.com/phntm/" target="_blank" rel="noopener noreferrer">
                  Instagram
                </a>
                <a href="https://www.linkedin.com/company/phntmla" target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>
                <a href="https://open.spotify.com/user/31m5yidlwkpej4whlmusas66e4om" target="_blank" rel="noopener noreferrer">
                  Listen to our playlists
                </a>
              </nav>
            </div>
          </div>
          <div
            className="contact-icons"
            data-reveal
            data-reveal-d="1"
            aria-hidden="true"
          >
            {ICONS.map((icon) => (
              <span key={icon}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/brand/${icon}`} alt="" />
              </span>
            ))}
          </div>
        </div>
      </main>
      <Footer hideCta />
    </div>
  );
}
