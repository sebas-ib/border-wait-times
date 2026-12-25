import { SchibstedGrotesk_500Medium } from "@expo-google-fonts/schibsted-grotesk/500Medium";
import { SchibstedGrotesk_700Bold } from "@expo-google-fonts/schibsted-grotesk/700Bold";

export const FONT_FILES = {
  SchibstedGrotesk_500Medium,
  SchibstedGrotesk_700Bold,
};

/** Each weight is its own font file, so set these instead of `fontWeight`. */
export const FONT = {
  medium: "SchibstedGrotesk_500Medium",
  bold: "SchibstedGrotesk_700Bold",
} as const;
