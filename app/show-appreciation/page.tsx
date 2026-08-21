import type { Metadata } from "next";
import FeatureDetailView from "@/app/components/FeatureDetailView";
import { FEATURES } from "@/lib/siteContent";

const feature = FEATURES.find((f) => f.slug === "show-appreciation")!;

export const metadata: Metadata = {
  title: `${feature.title} — Home Holiday Hunt`,
  description: feature.tagline,
};

export default function ShowAppreciationPage() {
  return <FeatureDetailView feature={feature} />;
}
