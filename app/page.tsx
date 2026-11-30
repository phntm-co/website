import Link from "next/link";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { MobileNav } from "@/components/MobileNav";
import { Footer } from "@/components/Footer";
import { Reel } from "@/components/Reel";
import { WorkCard } from "@/components/WorkCard";
import { WhatWeDo } from "@/components/WhatWeDo";
import { projects } from "@/data/projects";

const HOME_FEATURED_SLUGS = [
  "usmnt-wc26-roster-reveal",
  "martin-garrix-world-tour",
  "riot-games-arena",
  "coca-cola-y3000-sphere",
  "renegade",
  "mode-festival",
];

export const metadata: Metadata = {
  title: {
    absolute: "PHNTM — An Experience Company",
  },
  description:
    "PHNTM creates live shows, brand experiences, festivals, and the spaces that host them, working with brands and artists from the first idea through delivery.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "PHNTM — An Experience Company",
    description:
      "PHNTM creates live shows, brand experiences, festivals, and the spaces that host them, working with brands and artists from the first idea through delivery.",
    url: "/",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PHNTM — An Experience Company",
    description:
      "PHNTM creates live shows, brand experiences, festivals, and the spaces that host them, working with brands and artists from the first idea through delivery.",
  },
};

export default function HomePage() {
  const featured = HOME_FEATURED_SLUGS.map(
    (slug) => projects.find((p) => p.slug === slug)!
  );

  return (
    <>
      <Header />
      <MobileNav />
      <main>
        <section className="wrap home-hero section--tight">
          <div className="home-hero__head">
            <h1 data-reveal>An Experience Company.</h1>
            <div className="home-hero__meta" data-reveal data-reveal-d="1">
              Est. 2018
            </div>
          </div>
          <Reel videoId="1099088752" hash="d5befdf3a1" />
          <div className="home-hero__intro" data-reveal data-reveal-d="1">
            <p className="lede home-hero__lede">
              We create live shows, brand experiences, festivals, and the spaces
              that host them. We work with brands and artists from the first idea
              through design, production, and delivery.
            </p>
            <div className="home-hero__links">
              <Link className="alink" href="/work">
                Explore our work <span className="arw">→</span>
              </Link>
              <Link className="alink" href="/contact">
                Tell us about your project <span className="arw">→</span>
              </Link>
            </div>
          </div>
        </section>

        <section
          className="wrap section"
          style={{ paddingTop: "clamp(36px,4.5vw,64px)" }}
        >
          <div className="seclabel" data-reveal>
            <span>What we do</span>
            <span className="r">From idea to opening day</span>
          </div>
          <p className="lede home-intro" data-reveal>
            Creative, design, technology, and production, working together from
            the start.
          </p>
          <WhatWeDo />
        </section>

        <section
          className="wrap section--tight"
          style={{ paddingBottom: "clamp(40px,6vw,80px)" }}
        >
          <div className="seclabel" data-reveal>
            <span>Selected work</span>
            <span className="r">A few we love</span>
          </div>
          <div className="work-grid">
            {featured.map((p, i) => (
              <WorkCard
                key={p.slug}
                project={p}
                index={i + 1}
                delay={i % 2 === 1 ? 1 : 0}
              />
            ))}
          </div>
          <div style={{ marginTop: "clamp(32px,4vw,48px)" }} data-reveal>
            <Link className="alink" href="/work">
              See all work <span className="arw">→</span>
            </Link>
          </div>
        </section>

        <section
          className="wrap section--tight"
          style={{ paddingBottom: "clamp(36px,5vw,72px)" }}
        >
          <div className="seclabel" data-reveal>
            <span>Where we do it</span>
            <span className="r">Three scales</span>
          </div>
          <p className="lede home-intro" data-reveal>
            The work takes different forms.
          </p>
          <div className="scalelist">
            <div className="scalerow scalerow--link" data-reveal>
              <span className="n">01</span>
              <span className="nm">
                <Link
                  className="scalerow__link"
                  href="/moments"
                  aria-label="See Moments work"
                >
                  Moments
                </Link>
              </span>
              <span className="ds">
                Shows, launches, and campaigns built around a specific occasion
                or idea.
              </span>
              <span className="ex">
                <Link href="/moments/coca-cola-y3000-sphere">Coca-Cola Y3000</Link>
                <br />
                <Link href="/moments/cartier-met-gala">Cartier · Met Gala</Link>
                <br />
                <Link href="/moments/donda-2">Donda 2</Link>
              </span>
            </div>
            <div className="scalerow scalerow--link" data-reveal>
              <span className="n">02</span>
              <span className="nm">
                <Link
                  className="scalerow__link"
                  href="/platforms"
                  aria-label="See Platforms work"
                >
                  Platforms
                </Link>
              </span>
              <span className="ds">
                Festivals, tours, and event series designed to return and develop
                over time.
              </span>
              <span className="ex">
                <Link href="/platforms/mode-festival">MODE</Link>
                <br />
                <Link href="/platforms/tenderfest">TenderFest</Link>
                <br />
                <Link href="/platforms/camp">CAMP</Link>
              </span>
            </div>
            <div className="scalerow scalerow--link" data-reveal>
              <span className="n">03</span>
              <span className="nm">
                <Link
                  className="scalerow__link"
                  href="/venues"
                  aria-label="See Venues work"
                >
                  Venues
                </Link>
              </span>
              <span className="ds">
                Spaces built for live experiences, with the technology and
                systems to support them.
              </span>
              <span className="ex">
                <Link href="/venues/riot-games-arena">Riot Games Arena</Link>
              </span>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
