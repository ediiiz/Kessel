import { describe, expect, it } from 'vitest';
import { connectionStateLabel, deviceTitle } from './device-names';

/**
 * How an appliance is named on screen. The test environment's language is English, so these pin
 * the English rendering; the slug itself, which topics are built from, is only ever displayed.
 */
describe('deviceTitle', () => {
  it('names an appliance by its role when the slug is only the role', () => {
    expect(deviceTitle({ slug: 'dishwasher', role: 'dishwasher' })).toBe('Dishwasher');
    expect(deviceTitle({ slug: 'Fridge', role: 'fridge' })).toBe('Fridge');
  });

  it("shows the operator's own name, with separators as spaces", () => {
    expect(deviceTitle({ slug: 'Waschtrockner', role: 'washerdryer' })).toBe('Waschtrockner');
    expect(deviceTitle({ slug: 'kitchen_fridge', role: 'fridge' })).toBe('kitchen fridge');
  });
});

describe('connectionStateLabel', () => {
  it('names the known states and keeps an unknown one as the daemon said it', () => {
    expect(connectionStateLabel('connected')).toBe('connected');
    expect(connectionStateLabel('sleeping')).toBe('sleeping');
  });
});
