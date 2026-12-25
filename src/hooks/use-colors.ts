import { useColorScheme } from "./use-color-scheme";

const light = {
  background: "#F2F3F5",
  card: "#FFFFFF",
  selected: "#1B1F24",
  onSelected: "#FFFFFF",
  text: "#15181C",
  muted: "#5C646E",
  border: "#DFE2E6",
  chart: "#2A78D6",
  clear: "#146C43",
  moderate: "#8A5300",
  heavy: "#B3261E",
};

const dark: typeof light = {
  background: "#0E1013",
  card: "#1A1D21",
  selected: "#F1F3F5",
  onSelected: "#15181C",
  text: "#F1F3F5",
  muted: "#A3ABB5",
  border: "#2C3137",
  chart: "#3987E5",
  clear: "#63D297",
  moderate: "#F2B14C",
  heavy: "#FF8A80",
};

export type Colors = typeof light;

export function useColors(): Colors {
  return useColorScheme() === "dark" ? dark : light;
}
