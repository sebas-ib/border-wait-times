import { useFocusEffect } from "expo-router";
import { useCallback } from "react";

/** Names the browser tab after the screen on top, including in tabs opened in the background. */
export function TabTitle({ title }: { title: string }) {
  useFocusEffect(
    useCallback(() => {
      document.title = title;
    }, [title]),
  );
  return null;
}
