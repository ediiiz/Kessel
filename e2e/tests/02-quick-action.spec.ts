import { expect, test } from '../support/fixtures.ts';

// The power switch sits on its own card above the options, as in the Home Connect app.
const STATE_TOPIC = 'kessel/dishwasher/BSH/Common/Setting/PowerState/state';

test('the power card on the dishwasher applies at once and reaches MQTT', async ({
  page,
  device,
  broker,
}) => {
  await broker.subscribe(STATE_TOPIC);
  await expect.poll(() => broker.on(STATE_TOPIC).length).toBeGreaterThan(0);

  await page.goto(`/#/devices/${device}`);
  const state = page.getByTestId('power-state');
  const toggle = page.getByTestId('power-toggle');
  await expect(state).toHaveText('Off');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');

  const before = broker.messages.length;
  await toggle.click();

  // A dishwasher produces no heat, so there is nothing to confirm.
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByText('Applied.')).toBeVisible();
  await expect(state).toHaveText('On');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');

  await expect
    .poll(() => broker.on(STATE_TOPIC, before).map((message) => message.payload))
    .toContain('On');
});
