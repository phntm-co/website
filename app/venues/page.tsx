import type { Metadata } from "next";
import { ScaleIndexPage } from "@/components/ScaleIndexPage";

export const metadata: Metadata = {
  title: "Venues",
  description:
    "Spaces built for live experiences, with the lighting, video, and technical systems to support them.",
  alternates: { canonical: "/venues" },
  openGraph: {
    title: "Venues · PHNTM",
    description:
      "Spaces built for live experiences, with the lighting, video, and technical systems to support them.",
    url: "/venues",
    type: "website",
  },
};

export default function VenuesPage() {
  return <ScaleIndexPage scale="venues" />;
}
