import type { Metadata } from "next";
import { ScaleIndexPage } from "@/components/ScaleIndexPage";

export const metadata: Metadata = {
  title: "Platforms",
  description:
    "Festivals, tours, and event series built to return, developed with partners from one edition to the next.",
  alternates: { canonical: "/platforms" },
  openGraph: {
    title: "Platforms · PHNTM",
    description:
      "Festivals, tours, and event series built to return, developed with partners from one edition to the next.",
    url: "/platforms",
    type: "website",
  },
};

export default function PlatformsPage() {
  return <ScaleIndexPage scale="platforms" />;
}
