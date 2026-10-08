export const colorTokens = {
  navy: "#172033",
  navyDark: "#101522",
  coral: "#FF6B5E",
  success: "#39C6A3",
  warning: "#F6C453",
  danger: "#EF5B5B",
  background: "#F7F8FC",
  card: "#FFFFFF",
  text: "#172033",
  muted: "#73798C",
  border: "#E9ECF2",
} as const

export const darkColorTokens = {
  background: "#101522",
  card: "#171E2B",
  text: "#F4F6FA",
  muted: "#9AA1B2",
  border: "#2A3344",
  navy: "#172033",
  navyDark: "#101522",
  coral: "#FF6B5E",
  success: "#39C6A3",
  warning: "#F6C453",
  danger: "#EF5B5B",
} as const

export const fontTokens = {
  heading: "Sora",
  body: "DM Sans",
} as const

export const radiusTokens = {
  sm: "6px",
  md: "8px",
  lg: "10px",
  xl: "12px",
} as const

export const spaceTokens = {
  1: "4px",
  2: "8px",
  3: "12px",
  4: "16px",
  5: "20px",
  6: "24px",
  8: "32px",
  10: "40px",
  12: "48px",
  16: "64px",
} as const

export const shadowTokens = {
  xs: "0 1px 2px rgb(23 32 51 / 0.05)",
  sm: "0 1px 2px rgb(23 32 51 / 0.05), 0 2px 8px rgb(23 32 51 / 0.04)",
  card: "0 1px 2px rgb(23 32 51 / 0.04), 0 8px 24px rgb(23 32 51 / 0.04)",
  overlay: "0 10px 40px rgb(23 32 51 / 0.12)",
} as const

export const typeScale = {
  display: { size: "2.25rem", lineHeight: "2.75rem", weight: 600, family: "heading" },
  h1: { size: "1.875rem", lineHeight: "2.375rem", weight: 600, family: "heading" },
  h2: { size: "1.5rem", lineHeight: "2rem", weight: 600, family: "heading" },
  h3: { size: "1.25rem", lineHeight: "1.75rem", weight: 600, family: "heading" },
  h4: { size: "1.125rem", lineHeight: "1.5rem", weight: 600, family: "heading" },
  number: { size: "1.5rem", lineHeight: "2rem", weight: 600, family: "heading" },
  body: { size: "0.9375rem", lineHeight: "1.5rem", weight: 400, family: "body" },
  small: { size: "0.8125rem", lineHeight: "1.25rem", weight: 400, family: "body" },
} as const

export type ColorToken = keyof typeof colorTokens
