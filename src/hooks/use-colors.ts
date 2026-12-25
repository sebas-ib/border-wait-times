import { useColorScheme } from "./use-color-scheme";

const light = {
  background: "#FFFFFF",
  ink: "#1430A8",
  muted: "#4A5690",
  /** The chosen option, and buttons. */
  block: "#1430A8",
  onBlock: "#FFFFFF",
  longest: "#D3281E",
  warning: "#B3241B",
};

const dark: typeof light = {
  background: "#0B1238",
  ink: "#E6EBFF",
  muted: "#AAB6E8",
  block: "#C3CEFF",
  onBlock: "#0B1238",
  longest: "#FF8375",
  warning: "#FF9C90",
};

export type Colors = typeof light;

export function useColors(): Colors {
  return useColorScheme() === "dark" ? dark : light;
}
