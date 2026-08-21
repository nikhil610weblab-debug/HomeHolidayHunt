import type { Metadata } from "next";
import FeatureDetailView from "@/app/components/FeatureDetailView";
import { FEATURES } from "@/lib/siteContent";

const feature = FEATURES.find((f) => f.slug === "plan-your-tour")!;

export const metadata: Metadata = {
  title: `${feature.title} — Home Holiday Hunt`,
  description: feature.tagline,
};

export default function PlanYourTourPage() {
  return <FeatureDetailView feature={feature} />;
}
