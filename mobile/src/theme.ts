export type ThemeMode = "light" | "dark";

export const colors = {
  navy: "#142957",
  lime: "#B8D92E",
  orange: "#F47C20",
  cream: "#F6F7EA",
  white: "#FFFFFF",
};

export const themes = {
  light: {
    background: colors.cream,
    surface: colors.white,
    text: colors.navy,
    muted: "#68758A",
    border: "#E2E7EA",
    accent: colors.lime,
    accentText: colors.navy,
    orange: colors.orange,
    soft: "#EEF3D5",
    tab: "#FFFFFF",
  },
  dark: {
    background: "#0B1733",
    surface: "#14264A",
    text: "#F7F8FC",
    muted: "#B0BACB",
    border: "#2B3C5D",
    accent: colors.lime,
    accentText: colors.navy,
    orange: "#FF9A4D",
    soft: "#203452",
    tab: "#101F3D",
  },
} as const;

export type Palette = (typeof themes)[ThemeMode];
