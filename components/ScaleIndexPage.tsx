import Link from "next/link";
import { Header } from "@/components/Header";
import { MobileNav } from "@/components/MobileNav";
import { Footer } from "@/components/Footer";
import { WorkCard } from "@/components/WorkCard";
import { projectsForScale, type Scale } from "@/data/projects";
import { SCALE_LABEL } from "@/lib/paths";

const SCALE_COPY: Record<
  Scale,
  { headline: string; lede: string; eyebrowRight: string }
> = {
  moments: {
    headline: "Moments.",
    lede: "Shows, launches, and campaigns built around a specific occasion or idea. Our work spans event design and production, filmed content, and the technology that connects them.",
    eyebrowRight: "Shows · Launches · Campaigns",
  },
  platforms: {
    headline: "Platforms.",
    lede: "Festivals, tours, and event series built to return. We work with partners on the concept, design, and production, then develop the experience from one edition to the next.",
    eyebrowRight: "Festivals · Tours · Series",
  },
  venues: {
    headline: "Venues.",
    lede: "Spaces built for live experiences. We design and integrate the lighting, video, and technical systems, then help the people running the venue put them to work.",
    eyebrowRight: "Spaces · Systems",
  },
};

export function ScaleIndexPage({ scale }: { scale: Scale }) {
  const items = projectsForScale(scale);
  const copy = SCALE_COPY[scale];

  return (
    <div className="page-root">
      <Header />
      <MobileNav />
      <main>
        <section className="wrap work-intro section--tight">
          <div className="eyebrow" data-reveal>
            <span>{SCALE_LABEL[scale]}</span>
            <span className="rule"></span>
            <span>{copy.eyebrowRight}</span>
          </div>
          <h1 data-reveal style={{ marginTop: "clamp(22px,3vw,34px)" }}>
            {copy.headline}
          </h1>
          <p
            className="lede"
            data-reveal
            data-reveal-d="1"
            style={{ maxWidth: "none" }}
          >
            {copy.lede}
          </p>
        </section>

        <section
          className="wrap"
          style={{ paddingBottom: "clamp(36px,5vw,72px)" }}
        >
          <div className="filterbar">
            <div className="filterbar__chips">
              <Link className="chip" href="/work">
                All
              </Link>
              <Link
                className="chip"
                href="/moments"
                aria-current={scale === "moments" ? "page" : undefined}
              >
                Moments
              </Link>
              <Link
                className="chip"
                href="/platforms"
                aria-current={scale === "platforms" ? "page" : undefined}
              >
                Platforms
              </Link>
              <Link
                className="chip"
                href="/venues"
                aria-current={scale === "venues" ? "page" : undefined}
              >
                Venues
              </Link>
            </div>
            <div className="filterbar__count">
              <b>{String(items.length).padStart(2, "0")}</b> Projects
            </div>
          </div>

          <div className="index-grid">
            {items.map((p, i) => (
              <WorkCard key={p.slug} project={p} index={i + 1} />
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
