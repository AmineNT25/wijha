export type ThemeMode = "light" | "dark";

export const colors = {
  navy: "#0E1E4A",
  lime: "#C8E028",
  orange: "#F47920",
  cream: "#F3F4F8",
  white: "#FFFFFF",
};

export const themes = {
  light: {
    background: colors.cream,
    surface: colors.white,
    text: colors.navy,
    muted: "#667387",
    border: "#DFE5E9",
    accent: colors.lime,
    accentText: colors.navy,
    orange: colors.orange,
    soft: "#F3F7DF",
    tab: "#FFFFFF",
  },
  dark: {
    background: "#09183B",
    surface: "#112B62",
    text: "#F7F8FC",
    muted: "#9CA9BC",
    border: "#2B3955",
    accent: colors.lime,
    accentText: colors.navy,
    orange: colors.orange,
    soft: "#263B55",
    tab: "#101F3D",
  },
} as const;

export type Palette = (typeof themes)[ThemeMode];
