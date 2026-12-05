/**
 * The interface's words, in the viewer's language.
 *
 * English is the reference catalogue and the fallback; every other language must name every key,
 * which `satisfies Messages` checks at compile time, so a missing translation fails the build
 * rather than showing a raw key. The language follows the browser (Home Assistant's ingress hands
 * the page to the operator's own browser), first match of `navigator.languages` wins.
 *
 * Placeholders are `{name}` and are filled from `params`. Appliance data (feature names, enum
 * members, programme names) is not translated here: it comes from the label catalogue.
 */
import { en, type MessageKey } from './i18n/en';
import { de } from './i18n/de';

const CATALOGUES = { en, de } as const;
export type Locale = keyof typeof CATALOGUES;

function detect(): Locale {
  const wanted =
    typeof navigator === 'undefined' ? [] : (navigator.languages ?? [navigator.language]);
  for (const tag of wanted) {
    const base = tag.toLowerCase().split('-')[0] ?? '';
    if (base in CATALOGUES) return base as Locale;
  }
  return 'en';
}

const state = $state<{ locale: Locale }>({ locale: detect() });

/** The current language tag, for `Intl` formatting and the document's `lang`. */
export function locale(): Locale {
  return state.locale;
}

/** The text for `key` in the current language, with `{placeholders}` filled from `params`. */
export function t(key: MessageKey, params: Record<string, string | number> = {}): string {
  let text: string = CATALOGUES[state.locale][key];
  for (const [name, value] of Object.entries(params)) {
    text = text.replaceAll(`{${name}}`, String(value));
  }
  return text;
}
