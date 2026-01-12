import type { GymBrand } from "@/types";

// ARKOSE Brand Colors - Light Theme
export const COLORS = {
  // Primary - Electric Violet (Arkose main brand color)
  primary: "#841bf2",
  primaryLight: "#9b4dfa",
  primaryDark: "#6a15c2",
  // Light theme backgrounds
  background: "#ffffff",
  backgroundLight: "#f5f5f5",
  backgroundLighter: "#fafafa",
  // Dark text for readability
  text: "#1a1a1a",
  textMuted: "#666666",
  textLight: "#999999",
  // Semantic
  success: "#22c55e",
  error: "#ef4444",
  // Map markers
  personA: "#841bf2", // Violet for user
  personB: "#1a1a1a", // Dark for friend
  midpoint: "#9b4dfa", // Light violet for midpoint
} as const;

// Updated gym brand colors (from official brand research)
export const BRAND_COLORS: Record<GymBrand, string> = {
  arkose: "#841bf2",           // Electric Violet
  "climbing-district": "#0043af", // Cobalt Blue
  blockout: "#fc4642",         // Primary Red
  climbup: "#65c0b9",          // Fountain Blue/Teal
};

export const BRAND_INFO: Record<
  GymBrand,
  { name: string; color: string; url: string }
> = {
  arkose: {
    name: "Arkose",
    color: "#841bf2",
    url: "https://arkose.com",
  },
  "climbing-district": {
    name: "Climbing District",
    color: "#0043af",
    url: "https://climbingdistrict.com",
  },
  blockout: {
    name: "Block'Out",
    color: "#fc4642",
    url: "https://blockout.fr",
  },
  climbup: {
    name: "Climb Up",
    color: "#65c0b9",
    url: "https://climbup.fr",
  },
};

export const MAPBOX_CONFIG = {
  style: "mapbox://styles/mapbox/dark-v11",
  defaultCenter: [2.3522, 48.8566] as [number, number],
  defaultZoom: 11,
  maxBounds: [
    [1.9, 48.5],
    [2.8, 49.1],
  ] as [[number, number], [number, number]],
};

export const ANIMATION = {
  pageEnter: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
  },
  markerEnter: {
    initial: { scale: 0, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 25,
      delay: 0.1,
    },
  },
  listContainer: {
    animate: { transition: { staggerChildren: 0.08 } },
  },
  listItem: {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.3 },
  },
  sheetEnter: {
    initial: { y: "100%" },
    animate: { y: 0 },
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 30,
    },
  },
  pulse: {
    animate: {
      scale: [1, 1.05, 1],
      opacity: [1, 0.8, 1],
    },
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
} as const;
