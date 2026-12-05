/**
 * How an appliance and its link are named on screen: the operator's name for it, and the state of
 * its connection in the viewer's language. Kept apart from `$lib/appliance`, which describes what
 * an appliance *is*; this describes what the operator called it.
 */
import { roleLabel } from './appliance';
import { locale, t } from './i18n.svelte';
import type { MessageKey } from './i18n/en';

/** The connection state in the viewer's language; an unknown state keeps the daemon's word. */
export function connectionStateLabel(state: string): string {
  const keys: Record<string, MessageKey> = {
    connected: 'connection.connected',
    handshake: 'connection.handshake',
    connecting: 'connection.connecting',
    reconnecting: 'connection.reconnecting',
    offline: 'connection.offline',
  };
  const key = keys[state];
  return key === undefined ? state : t(key);
}

/**
 * The heading for an appliance: the name its operator gave it, or its role when the slug is only the
 * role (`dishwasher`), which is what onboarding proposes. In German the ASCII spelling a slug forces
 * (`Kuehlschrank`) is shown with its umlauts again; the slug itself, which the topics use, is never
 * changed.
 */
export function deviceTitle(device: { slug: string; role: string }): string {
  if (device.slug.toLowerCase() === device.role.toLowerCase()) {
    return roleLabel(device.role);
  }
  const spaced = device.slug.replaceAll(/[-_]+/gu, ' ').trim();
  return locale() === 'de' ? withUmlauts(spaced) : spaced;
}

/** `ae`/`oe`/`ue` back to `ä`/`ö`/`ü`, except where the `e` opens a new syllable (`Feuer`, `Quelle`). */
function withUmlauts(text: string): string {
  return text.replaceAll(/(?<![aeiouqAEIOUQ])([aouAOU])e/gu, (_match, vowel: string) => {
    const umlaut: Record<string, string> = { a: 'ä', o: 'ö', u: 'ü', A: 'Ä', O: 'Ö', U: 'Ü' };
    return umlaut[vowel] ?? vowel;
  });
}

/** The appliance list's own words, for the list component (`home.*` keys only). */
export function listText(
  key: Extract<MessageKey, `home.${string}`>,
  params?: Record<string, string | number>,
): string {
  return t(key, params);
}
