import {
  PinIcon,
  UsersIcon,
  HeartIcon,
  CrownIcon,
  MapIcon,
  RouteIcon,
  StarIcon,
  ShareIcon,
  CheckIcon,
  SearchIcon,
} from "@/lib/icons";
import type { ComponentType } from "react";

export type FeaturePage = {
  slug: string;
  title: string;
  tagline: string;
  icon: ComponentType<{ width?: number; height?: number; className?: string }>;
  tone: "purple" | "red" | "green" | "gold";
  intro: string;
  highlights: { icon: ComponentType<{ width?: number; height?: number; className?: string }>; title: string; desc: string }[];
  ctaLabel: string;
  ctaHref: string;
};

export const FEATURES: FeaturePage[] = [
  {
    slug: "discover",
    title: "Discover",
    tagline: "Find amazing decorated homes near you on our interactive map.",
    icon: PinIcon,
    tone: "purple",
    intro:
      "Our interactive map surfaces every decorated home added to Home Holiday Hunt in your area, updated as new homes and events go live. Filter by neighborhood, browse active events, and preview photos before you head out.",
    highlights: [
      { icon: MapIcon, title: "Live interactive map", desc: "See every nearby home and event pinned in real time." },
      { icon: SearchIcon, title: "Search by city or address", desc: "Jump straight to a neighborhood you know." },
      { icon: StarIcon, title: "Community ratings", desc: "Sort by top-rated homes so you never miss the best displays." },
    ],
    ctaLabel: "Open the map",
    ctaHref: "/h",
  },
  {
    slug: "plan-your-tour",
    title: "Plan Your Tour",
    tagline: "Build your route, get directions, and enjoy a seamless experience.",
    icon: UsersIcon,
    tone: "red",
    intro:
      "Add homes to your tour and we'll lay out the most efficient route automatically — total miles, drive time, and turn-by-turn stops, all in one place. Reorder stops, add more on the fly, and print or share the route with family.",
    highlights: [
      { icon: RouteIcon, title: "Optimized routing", desc: "One tap re-orders your stops for the shortest drive." },
      { icon: ShareIcon, title: "Share with anyone", desc: "Send your tour link to friends and family before you go." },
      { icon: CheckIcon, title: "Printable route sheet", desc: "Keep a paper copy for the whole car to follow along." },
    ],
    ctaLabel: "Start your tour",
    ctaHref: "/h",
  },
  {
    slug: "show-appreciation",
    title: "Show Appreciation",
    tagline: "Rate homes, leave kind messages, and spread holiday cheer.",
    icon: HeartIcon,
    tone: "green",
    intro:
      "Every home has a guest book. Leave a rating and a short message so homeowners know their work is appreciated — many families say the comments are their favorite part of decorating each year.",
    highlights: [
      { icon: StarIcon, title: "Star ratings", desc: "A quick, honest way to highlight standout displays." },
      { icon: HeartIcon, title: "Guest book messages", desc: "Leave a note the homeowner will actually see." },
      { icon: UsersIcon, title: "Built by the community", desc: "Every message adds to the neighborhood's holiday spirit." },
    ],
    ctaLabel: "Find a home to thank",
    ctaHref: "/h",
  },
  {
    slug: "support-local",
    title: "Support Local",
    tagline: "Thank our sponsors and local businesses who help make the magic possible.",
    icon: CrownIcon,
    tone: "gold",
    intro:
      "Home Holiday Hunt is free for every family thanks to local sponsors — hardware stores, realtors, and neighborhood businesses who help cover hosting, printing, and community events. Give them a visit this season.",
    highlights: [
      { icon: CrownIcon, title: "Gold & Platinum sponsors", desc: "Meet the businesses powering this year's event." },
      { icon: HeartIcon, title: "Local-first", desc: "Every sponsor is based in the communities we serve." },
      { icon: CheckIcon, title: "Always free for families", desc: "Sponsorship keeps the map free for every visitor." },
    ],
    ctaLabel: "View sponsors",
    ctaHref: "/support-local",
  },
];

export type EventPage = {
  slug: string;
  name: string;
  range: string;
  status: "Active" | "Upcoming";
  icon: string;
  art: "halloween" | "christmas" | "patrick" | "easter";
  description: string;
  details: { label: string; value: string }[];
};

export const EVENTS: EventPage[] = [
  {
    slug: "halloween-2026",
    name: "Halloween 2026",
    range: "Oct 1 – Nov 1, 2026",
    status: "Active",
    icon: "🎃",
    art: "halloween",
    description:
      "Jack-o'-lanterns, spooky yard displays, and trick-or-treat-friendly homes across the metro. Explore the map to find the spookiest — and the silliest — houses near you.",
    details: [
      { label: "Homes participating", value: "310+" },
      { label: "Best time to visit", value: "Dusk – 9:00 PM" },
      { label: "Family friendly", value: "Yes, most homes" },
    ],
  },
  {
    slug: "christmas-2026",
    name: "Christmas 2026",
    range: "Nov 15 – Dec 31, 2026",
    status: "Upcoming",
    icon: "🎄",
    art: "christmas",
    description:
      "Our biggest event of the year. Thousands of lights, life-size inflatables, and synchronized light shows go up across the region — plan a multi-stop tour and make it a family tradition.",
    details: [
      { label: "Homes participating", value: "942+" },
      { label: "Best time to visit", value: "6:00 PM – 10:00 PM" },
      { label: "Family friendly", value: "Yes, all homes" },
    ],
  },
  {
    slug: "st-patricks-day-2026",
    name: "St. Patrick's Day 2026",
    range: "Mar 10 – Mar 17, 2026",
    status: "Upcoming",
    icon: "☘",
    art: "patrick",
    description:
      "Green lights, shamrocks, and lucky yard decor pop up around the community in the week leading up to St. Patrick's Day. A smaller, cheerful event perfect for an evening walk.",
    details: [
      { label: "Homes participating", value: "120+" },
      { label: "Best time to visit", value: "6:30 PM – 9:00 PM" },
      { label: "Family friendly", value: "Yes" },
    ],
  },
  {
    slug: "easter-2026",
    name: "Easter 2026",
    range: "Apr 1 – Apr 12, 2026",
    status: "Upcoming",
    icon: "🥚",
    art: "easter",
    description:
      "Pastel yard displays, bunny decor, and a few homes hosting egg hunts. A bright, springtime kickoff to the warmer months on Home Holiday Hunt.",
    details: [
      { label: "Homes participating", value: "95+" },
      { label: "Best time to visit", value: "Daytime" },
      { label: "Family friendly", value: "Yes, egg hunts too" },
    ],
  },
];
