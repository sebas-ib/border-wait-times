import { useEffect, useSyncExternalStore } from "react";
import { AppState } from "react-native";

import { fetchCrossings, type CrossingsSnapshot } from "./api";

const STALE_AFTER_MS = 5 * 60_000;

type State = {
  data: CrossingsSnapshot | null;
  loading: boolean;
  failed: boolean;
};

// One cache for the whole app: the feed returns every crossing in a single response.
const EMPTY: State = { data: null, loading: false, failed: false };
let state = EMPTY;
let inFlight: Promise<void> | null = null;
const listeners = new Set<() => void>();

function setState(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getState = () => state;
// The web server never has waits, so the first browser render must not either, even when another
// screen has already loaded them.
const getServerState = () => EMPTY;

export function refreshCrossings(): Promise<void> {
  inFlight ??= (async () => {
    setState({ loading: true });
    try {
      setState({ data: await fetchCrossings(), loading: false, failed: false });
    } catch {
      setState({ loading: false, failed: true });
    } finally {
      inFlight = null;
    }
  })();
  return inFlight;
}

function refreshIfStale() {
  if (!state.data || Date.now() - state.data.fetchedAt >= STALE_AFTER_MS)
    void refreshCrossings();
}

/** Shared wait times, refreshed every five minutes while the app is in the foreground. */
export function useCrossings() {
  const current = useSyncExternalStore(subscribe, getState, getServerState);

  useEffect(() => {
    refreshIfStale();
    const timer = setInterval(() => {
      if (AppState.currentState === "active") refreshIfStale();
    }, 60_000);
    const subscription = AppState.addEventListener("change", (next) => {
      if (next === "active") refreshIfStale();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  return { ...current, refresh: refreshCrossings };
}
