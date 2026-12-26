import { useFonts } from "expo-font";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { Platform } from "react-native";

import { FONT_FILES } from "@/components/type";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useColors } from "@/hooks/use-colors";
import { useLanguage, useWords } from "@/i18n/use-words";

// Gives a crossing opened from a direct link a way back to the map.
export const unstable_settings = { anchor: "index" };

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const dark = useColorScheme() === "dark";
  const { background, ink } = useColors();
  const language = useLanguage();
  const words = useWords();
  const [loaded, error] = useFonts(FONT_FILES);
  // Browsers swap the font in by themselves, and the server has to send a full page.
  const ready = loaded || error !== null || Platform.OS === "web";

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  // Lets browsers and screen readers know which language the page is in.
  useEffect(() => {
    if (Platform.OS === "web") document.documentElement.lang = language;
  }, [language]);

  if (!ready) return null;

  const base = dark ? DarkTheme : DefaultTheme;
  return (
    <ThemeProvider
      value={{ ...base, colors: { ...base.colors, background, text: ink } }}
    >
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" options={{ title: words.appTitle }} />
        <Stack.Screen
          name="crossing/[id]"
          options={{
            title: words.crossingTitle,
            // Swipe back from the edge only, so a finger can slide along the graph.
            fullScreenGestureEnabled: false,
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}
