import { describe, expect, it } from 'vitest';
import type { EntityDescriptor } from './api-types';
import {
  lighting,
  modes,
  settingSwitches,
  powerControl,
  programmeOptions,
  stepMember,
  stepNumber,
} from './controls';
import { offeredProgrammes } from './programme';

function entity(overrides: Partial<EntityDescriptor>): EntityDescriptor {
  return {
    uid: 1,
    feature_key: 'BSH.Common.Setting.PowerState',
    feature_path: null,
    access: 'readWrite',
    writable: true,
    options: ['Off', 'On'],
    label: 'Power',
    label_source: 'prefix',
    prominent: true,
    available: true,
    min: null,
    max: null,
    step: null,
    unit: null,
    description: null,
    option_labels: {},
    value: 'Off',
    ...overrides,
  };
}

describe('powerControl', () => {
  it('switches on from off, and off with the appliance’s own off word', () => {
    expect(powerControl([entity({})])?.next).toBe('On');
    const standby = entity({ options: ['MainsOff', 'On', 'Standby'], value: 'On' });
    expect(powerControl([standby])).toMatchObject({ on: true, next: 'Standby' });
  });

  it('offers nothing when the switch cannot be written', () => {
    expect(powerControl([entity({ writable: false })])).toBeNull();
  });
});

describe('programmeOptions', () => {
  const mode = entity({
    uid: 2,
    feature_key: 'LaundryCare.WasherDryer.Option.ProgramMode',
    options: ['Washing', 'WashingAndDrying', 'Drying'],
    label: 'Programmmodus',
    value: 'Washing',
  });
  const temperature = entity({
    uid: 4,
    feature_key: 'LaundryCare.Washer.Option.Temperature',
    options: ['Cold', 'GC20', 'GC30', 'GC40'],
    label: 'Temperatur',
    value: 'GC30',
  });
  const hygiene = entity({
    uid: 3,
    feature_key: 'LaundryCare.WasherDryer.Option.LowTemperatureHygiene',
    options: [],
    label: 'Hygiene',
    value: 'false',
  });

  it('sorts what the selected programme offers into choices, steps and on/off', () => {
    const groups = programmeOptions([mode, temperature, hygiene]);
    expect(groups.choices.map((option) => option.uid)).toEqual([2]);
    expect(groups.steps.map((option) => option.uid)).toEqual([4]);
    expect(groups.toggles.map((option) => option.uid)).toEqual([3]);
    expect(groups.more).toEqual([]);
  });

  it('leaves out what the programme does not use or will not accept', () => {
    expect(programmeOptions([{ ...mode, available: false }]).choices).toEqual([]);
    expect(programmeOptions([{ ...mode, access: 'read' }]).choices).toEqual([]);
    expect(programmeOptions([{ ...mode, value: null }]).choices).toEqual([]);
  });

  it('steps through the members and stops at either end', () => {
    expect(stepMember(temperature, 1)).toBe('GC40');
    expect(stepMember(temperature, -1)).toBe('GC20');
    expect(stepMember({ ...temperature, value: 'GC40' }, 1)).toBeNull();
  });
});

describe('stepNumber', () => {
  const fridge = entity({ options: [], value: '4', min: 2, max: 8, step: 1, unit: '°C' });

  it('moves by the declared step and stays inside the bounds', () => {
    expect(stepNumber(fridge, 1)).toBe('5');
    expect(stepNumber({ ...fridge, value: '2' }, -1)).toBeNull();
  });
});

function slot(value: string) {
  return [{ feature_key: 'BSH.Common.Setting.Favorite.001.Functionality', value }];
}

describe('offeredProgrammes', () => {
  const programs = [
    { feature_key: 'Dishcare.Dishwasher.Program.Eco50' },
    { feature_key: 'BSH.Common.Program.Favorite.001' },
  ];

  it('hides a favourite the appliance reports as unused', () => {
    expect(offeredProgrammes(programs, slot('Off'))).toHaveLength(1);
    expect(offeredProgrammes(programs, slot('Program'))).toHaveLength(2);
    expect(offeredProgrammes(programs, [])).toHaveLength(2);
  });
});

describe('modes', () => {
  const setting = (key: string, overrides: Partial<EntityDescriptor> = {}) =>
    entity({
      feature_key: `Refrigeration.Common.Setting.${key}`,
      options: [],
      value: 'false',
      label: key,
      ...overrides,
    });

  it('offers the fridge modes an operator reaches for, by name', () => {
    const shown = modes([
      setting('SabbathMode'),
      setting('EcoMode', { value: 'true' }),
      setting('Light.External.AfterGlowEnabled', { available: false }),
      setting('AllowBackendConnection', { prominent: false }),
      setting('Freezer.SetpointTemperature', { value: '-18' }),
    ]);
    expect(shown.map((mode) => mode.label)).toEqual(['EcoMode', 'SabbathMode']);
  });
});

describe('switched options', () => {
  it('puts an option with an Off member and many ways to be on under a switch', () => {
    const stains = entity({
      uid: 9,
      feature_key: 'LaundryCare.Washer.Option.Stains',
      options: ['Off', 'Blood', 'Egg', 'Grass'],
      value: 'Off',
      label: 'Stains',
    });
    const more = entity({
      uid: 10,
      feature_key: 'LaundryCare.Washer.Option.Level',
      options: ['Low', 'Mid', 'High', 'Max'],
      value: 'Low',
      label: 'Level',
    });
    const groups = programmeOptions([stains, more]);
    expect(groups.switched.map((option) => option.uid)).toEqual([9]);
    expect(groups.more.map((option) => option.uid)).toEqual([10]);
  });

  it('keeps the lights apart from the modes, with their brightness', () => {
    const light = entity({
      feature_key: 'Refrigeration.Common.Setting.Light.Internal.Power',
      options: [],
      value: 'true',
      label: 'A light',
    });
    const brightness = entity({
      feature_key: 'Refrigeration.Common.Setting.Light.Internal.Brightness',
      options: [],
      value: '40',
      prominent: false,
      label: 'Brightness',
    });
    const sabbath = entity({
      feature_key: 'Refrigeration.Common.Setting.SabbathMode',
      options: [],
      value: 'false',
      label: 'Sabbath',
    });
    const all = [light, brightness, sabbath];
    expect(modes(all).map((mode) => mode.label)).toEqual(['Sabbath']);
    expect(lighting(all).switches.map((one) => one.label)).toEqual(['A light']);
    expect(lighting(all).levels.map((one) => one.label)).toEqual(['Brightness']);
    const childLock = entity({
      feature_key: 'BSH.Common.Setting.ChildLock',
      options: [],
      value: 'false',
      label: 'Child lock',
    });
    expect(modes([childLock])).toEqual([]);
    expect(settingSwitches([childLock, sabbath]).map((one) => one.label)).toEqual(['Child lock']);
  });
});
