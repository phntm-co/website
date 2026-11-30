import type { Metadata } from "next";
import { ScaleIndexPage } from "@/components/ScaleIndexPage";

export const metadata: Metadata = {
  title: "Moments",
  description:
    "Shows, launches, and campaigns built around a specific occasion or idea, from event design and production to filmed content.",
  alternates: { canonical: "/moments" },
  openGraph: {
    title: "Moments · PHNTM",
    description:
      "Shows, launches, and campaigns built around a specific occasion or idea, from event design and production to filmed content.",
    url: "/moments",
    type: "website",
  },
};

export default function MomentsPage() {
  return <ScaleIndexPage scale="moments" />;
}
