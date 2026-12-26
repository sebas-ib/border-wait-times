import { useColorScheme } from "./use-color-scheme";

const light = {
  background: "#FFFFFF",
  ink: "#1430A8",
  muted: "#4A5690",
  /** The chosen option, and buttons. */
  block: "#1430A8",
  onBlock: "#FFFFFF",
  /** Bars other than the chosen one. */
  bar: "#7F8DD2",
  grid: "#D5DAF0",
  longest: "#D3281E",
  warning: "#B3241B",
};

const dark: typeof light = {
  background: "#0B1238",
  ink: "#E6EBFF",
  muted: "#AAB6E8",
  block: "#C3CEFF",
  onBlock: "#0B1238",
  bar: "#6373C4",
  grid: "#2A3468",
  longest: "#FF8375",
  warning: "#FF9C90",
};

export type Colors = typeof light;

export function useColors(): Colors {
  return useColorScheme() === "dark" ? dark : light;
}
