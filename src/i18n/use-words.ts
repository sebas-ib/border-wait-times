import { getLocales } from "expo-localization";
import { useSyncExternalStore } from "react";

import { en } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import "./storage";
import type { Words } from "./words";

export type Language = "en" | "es" | "fr";

/** Each language in its own words, so that people find theirs whichever one is showing. */
export const LANGUAGES: { value: Language; label: string }[] = [
  { value: "en", label: "English" },
  { value: "es", label: "Español" },
  { value: "fr", label: "Français" },
];

const WORDS: Record<Language, Words> = { en, es, fr };
const STORAGE_KEY = "language";

const isLanguage = (value: unknown): value is Language =>
  LANGUAGES.some((language) => language.value === value);

/** What the person picked before, or else the first of their phone's languages we have. */
function startingLanguage(): Language {
  try {
    const saved = globalThis.localStorage.getItem(STORAGE_KEY);
    if (isLanguage(saved)) return saved;
  } catch {
    // Some browsers block storage. The app still works, it just can't remember.
  }
  return (
    getLocales()
      .map((locale) => locale.languageCode)
      .find(isLanguage) ?? "en"
  );
}

let current: Language | null = null;
const listeners = new Set<() => void>();

const getLanguage = () => (current ??= startingLanguage());
// The web server can't know the language, so the first browser render has to be in English too.
const getServerLanguage = (): Language => "en";

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setLanguage(next: Language) {
  current = next;
  try {
    globalThis.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Not remembered, but still changed for now.
  }
  listeners.forEach((listener) => listener());
}

export function useLanguage(): Language {
  return useSyncExternalStore(subscribe, getLanguage, getServerLanguage);
}

/** The app's text in the chosen language. */
export function useWords(): Words {
  return WORDS[useLanguage()];
}
