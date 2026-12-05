import { describe, expect, it } from 'vitest';
import type { EntityDescriptor } from './api-types';
import { programmeOptions } from './controls';
import { dosing } from './dosing';

function entity(feature_key: string, overrides: Partial<EntityDescriptor> = {}): EntityDescriptor {
  return {
    uid: feature_key.length,
    feature_key,
    feature_path: null,
    access: 'readWrite',
    writable: true,
    options: [],
    label: feature_key,
    label_source: 'prefix',
    prominent: true,
    available: true,
    min: null,
    max: null,
    step: null,
    unit: null,
    description: null,
    option_labels: {},
    value: null,
    ...overrides,
  };
}

/** A washer-dryer as it reports itself: no fill-level status, only the "running low" warnings. */
const washer = [
  entity('LaundryCare.Washer.Setting.IDos1BaseLevel', { value: '70', min: 5, max: 200, step: 1 }),
  entity('LaundryCare.Washer.Setting.IDos2BaseLevel', { value: '55', min: 5, max: 200, step: 1 }),
  entity('LaundryCare.Washer.Setting.IDos2Content', {
    options: ['Softener', 'Detergent'],
    option_labels: { Softener: 'Softener', Detergent: 'Detergent' },
    value: 'Softener',
  }),
  entity('LaundryCare.Washer.Status.IDos1FillLevel', {
    options: ['Poor', 'Filled'],
    available: false,
    access: 'none',
  }),
  entity('LaundryCare.Washer.Event.IDos1FillLevelPoor', { writable: false, value: 'Off' }),
  entity('LaundryCare.Washer.Event.IDos2FillLevelPoor', { writable: false, value: 'Present' }),
  entity('LaundryCare.Washer.Option.IDos1Active', { value: 'true' }),
  entity('LaundryCare.Washer.Option.IDos2Active', { value: 'false', available: false }),
];

describe('dosing', () => {
  it('lists both containers with content, dose and fill level from the warnings', () => {
    const [one, two] = dosing(washer);
    expect(one).toMatchObject({ number: 1, content: 'Detergent', fill: 'ok' });
    expect(one?.amount?.value).toBe('70');
    expect(one?.active?.value).toBe('true');
    expect(two).toMatchObject({ number: 2, content: 'Softener', fill: 'low', active: null });
    expect(two?.contentChoices.map((choice) => choice.value)).toEqual(['Softener', 'Detergent']);
    expect(one?.contentSetting).toBeNull();
  });

  it('prefers a reported fill level over the warning', () => {
    const reported = washer.map((item) =>
      item.feature_key?.endsWith('IDos1FillLevel') === true
        ? { ...item, available: true, value: 'Poor' }
        : item,
    );
    expect(dosing(reported)[0]?.fill).toBe('low');
  });

  it('is empty for an appliance without i-DOS', () => {
    expect(dosing([entity('BSH.Common.Setting.PowerState')])).toEqual([]);
  });

  it('keeps the container switches off the general option buttons', () => {
    expect(programmeOptions(washer).toggles).toEqual([]);
  });
});
