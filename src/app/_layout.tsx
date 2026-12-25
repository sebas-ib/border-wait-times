import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";

import { useColorScheme } from "@/hooks/use-color-scheme";

// Gives a crossing opened from a direct link a way back to the list.
export const unstable_settings = { anchor: "index" };

export default function RootLayout() {
  const dark = useColorScheme() === "dark";
  return (
    <ThemeProvider value={dark ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="index" options={{ title: "Border waits" }} />
        <Stack.Screen
          name="crossing/[id]"
          options={{
            title: "Crossing",
            // Swiping back works from the screen edge only, so that dragging across the chart
            // doesn't leave the page.
            fullScreenGestureEnabled: false,
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}
