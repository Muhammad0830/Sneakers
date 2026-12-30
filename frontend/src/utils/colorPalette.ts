export interface ColorSwatchMeta {
  value: string;
  label: string;
  hex: string;
  isLight: boolean;
}

const KNOWN_COLORS: Record<string, { hex: string; label: string; isLight?: boolean }> = {
  white: { hex: "#ffffff", label: "White", isLight: true },
  black: { hex: "#111111", label: "Black" },
  red: { hex: "#ef4444", label: "Red" },
  lightblue: { hex: "#38bdf8", label: "Light Blue", isLight: true },
  lightgreen: { hex: "#4ade80", label: "Light Green", isLight: true },
  pink: { hex: "#f472b6", label: "Pink", isLight: true },
  yellow: { hex: "#facc15", label: "Yellow", isLight: true },
  blue: { hex: "#2563eb", label: "Blue" },
  green: { hex: "#16a34a", label: "Green" },
  orange: { hex: "#f97316", label: "Orange" },
  teal: { hex: "#14b8a6", label: "Teal" },
  gray: { hex: "#6b7280", label: "Gray" },
  grey: { hex: "#6b7280", label: "Grey" },
  purple: { hex: "#9333ea", label: "Purple" },
  navy: { hex: "#1e3a8a", label: "Navy" },
  brown: { hex: "#78350f", label: "Brown" },
  beige: { hex: "#f5f5dc", label: "Beige", isLight: true },
  cream: { hex: "#fffdd0", label: "Cream", isLight: true },
  gold: { hex: "#eab308", label: "Gold", isLight: true },
  silver: { hex: "#cbd5e1", label: "Silver", isLight: true },
  maroon: { hex: "#7f1d1d", label: "Maroon" },
  olive: { hex: "#65a30d", label: "Olive" },
  cyan: { hex: "#06b6d4", label: "Cyan", isLight: true },
  indigo: { hex: "#4f46e5", label: "Indigo" },
  violet: { hex: "#8b5cf6", label: "Violet" },
  coral: { hex: "#fb7185", label: "Coral" },
};

export const DEFAULT_COLOR_LIST = [
  "black",
  "white",
  "red",
  "blue",
  "lightblue",
  "green",
  "lightgreen",
  "yellow",
  "orange",
  "pink",
  "purple",
  "teal",
  "gray",
];

export function formatColorLabel(raw: string): string {
  const key = raw.trim().toLowerCase();
  if (KNOWN_COLORS[key]) return KNOWN_COLORS[key].label;
  return key
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function getColorMeta(raw: string): ColorSwatchMeta {
  const key = raw.trim().toLowerCase();
  const known = KNOWN_COLORS[key];
  if (known) {
    return {
      value: key,
      label: known.label,
      hex: known.hex,
      isLight: Boolean(known.isLight),
    };
  }
  return {
    value: key,
    label: formatColorLabel(key),
    hex: key,
    isLight: key.includes("light") || key.includes("white") || key.includes("yellow"),
  };
}
