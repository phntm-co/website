import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { MobileNav } from "@/components/MobileNav";
import { Footer } from "@/components/Footer";
import { WorkFilter } from "./WorkFilter";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Work",
  description: "Live shows, brand experiences, recurring events, and venues, and what PHNTM contributed to each.",
  alternates: { canonical: "/work" },
  openGraph: {
    title: "Work · PHNTM",
    description: "Live shows, brand experiences, recurring events, and venues, and what PHNTM contributed to each.",
    url: "/work",
    type: "website",
  },
};

export default function WorkPage() {
  return (
    <div className="page-root">
      <Header />
      <MobileNav />
      <main>
        <section className="wrap work-intro section--tight">
          <div className="eyebrow" data-reveal>
            <span>Selected work</span>
            <span className="rule"></span>
            <span>2018 to 2026</span>
          </div>
          <h1 data-reveal style={{ marginTop: "clamp(22px,3vw,34px)" }}>
            Our work.
          </h1>
          <p
            className="lede"
            data-reveal
            data-reveal-d="1"
            style={{ maxWidth: "none" }}
          >
            Live shows, brand experiences, recurring events, and venues. Explore
            the projects and what we contributed to each one.
          </p>
        </section>

        <section
          className="wrap"
          style={{ paddingBottom: "clamp(36px,5vw,72px)" }}
        >
          <WorkFilter projects={projects} />
        </section>
      </main>
      <Footer />
    </div>
  );
}
