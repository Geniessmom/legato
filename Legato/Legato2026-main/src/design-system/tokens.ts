// Design tokens mirrored from the Figma reference design
// https://legato-basahae.figma.site/
export const colors = {
  // Core brand colors (Figma: foreground / accent)
  navy: "#0D1B2A",
  navyLight: "#1E2D3D",
  navyDark: "#050E1C",
  gold: "#B8955A",
  goldLight: "#D4B98C",
  goldDark: "#9C7B45",

  // Surfaces
  background: "#FAFAF8",
  card: "#FFFFFF",
  secondary: "#F0EBE1",
  muted: "#EDE8DF",
  mutedForeground: "#6B6559",
  inputBackground: "#F5F1EA",
  switchBackground: "#C8BFB0",

  // Feedback / utility
  destructive: "#C0392B",
  border: "#0D1B2A1F",
  ring: "#B8955A",

  white: "#FFFFFF",
  gray: "#6B7280",
} as const;

export const fonts = {
  sans: "var(--font-inter), var(--font-noto-serif-kr), -apple-system, sans-serif",
} as const;

export const fontSize = {
  xs: "0.75rem",
  sm: "0.875rem",
  base: "1rem",
  lg: "1.125rem",
  xl: "1.25rem",
  "2xl": "1.5rem",
} as const;

export const fontWeight = {
  normal: 400,
  medium: 500,
  semibold: 600,
} as const;

export const radius = {
  xs: "0.125rem",
  sm: "calc(0.25rem - 2px)",
  DEFAULT: "0.25rem",
  lg: "0.25rem",
  xl: "calc(0.25rem + 4px)",
} as const;
