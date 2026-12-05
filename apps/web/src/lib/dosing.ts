/**
 * The automatic dosing containers (i-DOS) of a washer: what each holds, how much it doses, whether
 * the selected programme uses it, and whether it needs refilling. Pure functions over the entity
 * list; `DosingCard.svelte` renders them.
 *
 * The fill level comes from `Status.IDosNFillLevel` when the appliance reports it, and otherwise from
 * the `Event.IDosNFillLevelPoor` warning, which every i-DOS washer raises.
 */
import type { EntityDescriptor } from './api-types';
import { optionLabel } from './appliance';
import { t } from './i18n.svelte';

export type FillLevel = 'ok' | 'low';

export interface DosingContainer {
  /** 1 or 2, as printed on the drawer. */
  readonly number: number;
  /** What the container holds, in words: `Waschmittel`, `Weichspüler`. */
  readonly content: string;
  /** The setting that says what it holds, when it can be changed here (container 2). */
  readonly contentSetting: EntityDescriptor | null;
  /** The setting's members with their names, for choosing between them. */
  readonly contentChoices: readonly { readonly value: string; readonly label: string }[];
  /** The selected programme's on/off option for this container, when the programme offers it now. */
  readonly active: EntityDescriptor | null;
  /** The dose per wash, in millilitres, when it can be read. */
  readonly amount: EntityDescriptor | null;
  readonly fill: FillLevel | null;
}

/** The option a programme switches a container on and off with. */
export const DOSING_OPTION = /\.Option\.IDos\dActive$/u;

const CONTAINERS = [1, 2] as const;

function bySuffix(entities: readonly EntityDescriptor[], suffix: string) {
  return entities.find((entity) => entity.feature_key?.endsWith(suffix) === true);
}

function fillLevel(entities: readonly EntityDescriptor[], number: number): FillLevel | null {
  const status = bySuffix(entities, `Status.IDos${number}FillLevel`);
  if (status?.available === true && status.value !== null) {
    return status.value === 'Poor' ? 'low' : 'ok';
  }
  const warning = bySuffix(entities, `Event.IDos${number}FillLevelPoor`)?.value;
  if (warning === undefined || warning === null) return null;
  return warning === 'Off' ? 'ok' : 'low';
}

function contentOf(entities: readonly EntityDescriptor[], number: number): string {
  const setting = bySuffix(entities, `Setting.IDos${number}Content`);
  return setting?.value === null || setting?.value === undefined
    ? t('dosing.detergent')
    : optionLabel(setting.option_labels, setting.value);
}

/** Every dosing container the appliance declares, in drawer order; empty without i-DOS. */
export function dosing(entities: readonly EntityDescriptor[]): DosingContainer[] {
  return CONTAINERS.flatMap((number) => {
    const amount = bySuffix(entities, `Setting.IDos${number}BaseLevel`) ?? null;
    const fill = fillLevel(entities, number);
    if (amount === null && fill === null) return [];
    const option = bySuffix(entities, `Option.IDos${number}Active`);
    const active =
      option !== undefined && option.available && option.access === 'readWrite' ? option : null;
    const setting = bySuffix(entities, `Setting.IDos${number}Content`);
    const contentSetting =
      setting !== undefined && setting.available && setting.access === 'readWrite' ? setting : null;
    const contentChoices = (contentSetting?.options ?? []).map((value) => ({
      value,
      label: optionLabel(setting?.option_labels ?? {}, value),
    }));
    return [
      {
        number,
        content: contentOf(entities, number),
        contentSetting,
        contentChoices,
        active,
        amount,
        fill,
      },
    ];
  });
}

/** The dosing card's own words (`dosing.*` keys only). */
export function dosingText(
  key: Parameters<typeof t>[0] & `dosing.${string}`,
  params?: Record<string, string | number>,
): string {
  return t(key, params);
}
