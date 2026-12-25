import { useSyncExternalStore } from 'react';
import { Appearance } from 'react-native';

function subscribe(onChange: () => void) {
  const subscription = Appearance.addChangeListener(onChange);
  return () => subscription.remove();
}

const getScheme = () => Appearance.getColorScheme();

/**
 * Use this instead of React Native's `useColorScheme`. The web server can't know the visitor's
 * theme and renders light, so the first browser render must also be light or hydration fails.
 */
export function useColorScheme() {
  return useSyncExternalStore(subscribe, getScheme, () => 'light' as const);
}
