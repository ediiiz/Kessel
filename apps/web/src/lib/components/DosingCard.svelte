<script lang="ts">
  /**
   * The washer's i-DOS containers, always visible: what each holds, whether the selected programme
   * doses from it (switchable here), how much it doses, and whether it needs refilling. Renders
   * nothing for an appliance without i-DOS.
   */
  import type { EntityDescriptor } from '$lib/api-types';
  import { stepNumber } from '$lib/controls';
  import { dosing, dosingText } from '$lib/dosing';
  import { Droplets } from '$lib/icons';
  import { enter } from '$lib/motion';
  import { cn } from '$lib/utils.js';
  import Stepper from './Stepper.svelte';

  const {
    entities,
    busy,
    send,
    index = 0,
  }: {
    entities: EntityDescriptor[];
    busy: boolean;
    send: (entity: EntityDescriptor, value: string, shown: string) => void;
    index?: number;
  } = $props();

  const containers = $derived(dosing(entities));

  /** The app doses in steps of 5 ml. */
  const AMOUNT_STEP = 5;

  function amountStep(entity: EntityDescriptor, direction: -1 | 1): string | null {
    return stepNumber({ ...entity, step: Math.max(entity.step ?? 1, AMOUNT_STEP) }, direction);
  }

  function millilitres(value: string | null): string {
    return value === null ? '—' : dosingText('dosing.ml', { ml: value });
  }
</script>

{#if containers.length > 0}
  <section
    class="glass flex flex-col gap-4 rounded-3xl border p-5"
    data-testid="dosing"
    in:enter|global={{ index }}
  >
    <span class="flex items-center gap-2 text-lg font-semibold tracking-tight">
      <Droplets class="text-primary size-5" aria-hidden="true" />
      {dosingText('dosing.title')}
    </span>
    {#each containers as container (container.number)}
      {@const active = container.active}
      {@const amount = container.amount}
      <div
        class="bg-surface-strong/60 flex flex-col gap-3 rounded-2xl border p-4"
        data-testid="dosing-container"
        data-number={container.number}
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex min-w-0 flex-col">
            <span class="text-muted-foreground text-xs font-medium">
              {dosingText('dosing.container', { n: container.number })}
            </span>
            <span class="font-semibold">{container.content}</span>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            {#if container.fill !== null}
              <span
                data-testid="dosing-fill"
                data-fill={container.fill}
                class={cn(
                  'rounded-full px-3 py-1 text-xs font-semibold',
                  container.fill === 'low'
                    ? 'bg-warning/20 text-warning'
                    : 'bg-success/15 text-success',
                )}
              >
                {container.fill === 'low'
                  ? dosingText('dosing.fillLow')
                  : dosingText('dosing.fillOk')}
              </span>
            {/if}
            {#if active !== null}
              {@const on = active.value === 'true'}
              <button
                type="button"
                data-testid="dosing-active"
                aria-pressed={on}
                disabled={busy}
                onclick={() =>
                  send(
                    active,
                    on ? 'false' : 'true',
                    on ? dosingText('dosing.off') : dosingText('dosing.on'),
                  )}
                class={cn(
                  'press inline-flex items-center rounded-full border px-4 py-2 text-sm font-medium disabled:cursor-wait disabled:opacity-60',
                  on
                    ? 'border-primary bg-primary/15 text-primary'
                    : 'bg-surface-strong hover:bg-card',
                )}
              >
                {on ? dosingText('dosing.on') : dosingText('dosing.off')}
              </button>
            {/if}
          </div>
        </div>
        {#if container.contentSetting !== null}
          {@const setting = container.contentSetting}
          <div class="flex flex-wrap gap-2" data-testid="dosing-content">
            {#each container.contentChoices as choice (choice.value)}
              {@const chosen = setting.value === choice.value}
              <button
                type="button"
                data-value={choice.value}
                aria-pressed={chosen}
                disabled={busy || chosen}
                onclick={() => send(setting, choice.value, choice.label)}
                class={cn(
                  'press inline-flex items-center rounded-full border px-4 py-2 text-sm font-medium disabled:cursor-wait disabled:opacity-60',
                  chosen
                    ? 'border-primary bg-primary/15 text-primary'
                    : 'bg-surface-strong hover:bg-card',
                )}
              >
                {choice.label}
              </button>
            {/each}
          </div>
        {/if}
        {#if amount !== null}
          <Stepper
            label={dosingText('dosing.amount')}
            shown={millilitres(amount.value)}
            down={amountStep(amount, -1)}
            up={amountStep(amount, 1)}
            {busy}
            onstep={(value) => send(amount, value, millilitres(value))}
            testid="dosing-amount"
          />
        {/if}
      </div>
    {/each}
  </section>
{/if}
