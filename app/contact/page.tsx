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


export default function ContactPage() {
  return (
    <div className="contact-page" data-theme="dark">
      <Header variant="dark" />
      <MobileNav variant="dark" />
      <main className="contact band band-dark">
        {/* The quiet PHNTM pattern drifting slowly, as on the PHNTM HQ app selector. */}
        <div className="contact__pattern" aria-hidden="true" />
        <div className="contact__in">
          <div className="contact__col">
            <div className="eyebrow" data-reveal>
              <span>Contact</span>
              <span className="rule"></span>
            </div>
            <h1 className="contact__h" data-reveal>
              Tell us what you&apos;re working on.
            </h1>
            <a className="btn contact__mail" href="mailto:hello@phntm.com" data-reveal data-reveal-d="1">
              Email hello@phntm.com <span className="arw">→</span>
            </a>

            <div className="contact__more" data-reveal>
              <Link className="contact__work" href="/about#careers">
                Work with us <span className="arw">→</span>
              </Link>
              <nav className="contact__links mono" aria-label="Elsewhere">
                <a href="https://www.instagram.com/phntm/" target="_blank" rel="noopener noreferrer">
                  Instagram
                </a>
                <a href="https://www.linkedin.com/company/phntmla" target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>
                <a href="https://open.spotify.com/user/31m5yidlwkpej4whlmusas66e4om" target="_blank" rel="noopener noreferrer">
                  Frequencies
                </a>
              </nav>
            </div>
          </div>
        </div>
      </main>
      <Footer hideCta />
    </div>
  );
}
