import { useSyncExternalStore } from "react";
import { Dimensions } from "react-native";

function subscribe(onChange: () => void) {
  const subscription = Dimensions.addEventListener("change", onChange);
  return () => subscription.remove();
}

/** True on tablets and desktop browsers. The web server can't know, so it renders narrow. */
export function useWide(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => Dimensions.get("window").width >= 900,
    () => false,
  );
}
