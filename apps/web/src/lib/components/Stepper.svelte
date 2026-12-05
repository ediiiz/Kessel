<script lang="ts">
  /**
   * One setting stepped with − and +, the way the Home Connect app shows temperature, spin speed and
   * times: the label on the left, the current value between the two buttons on the right. A `null`
   * step is the end of the range and disables its button.
   */
  import { controlText } from '$lib/controls';
  import { Minus, Plus } from '$lib/icons';

  const {
    label,
    shown,
    down,
    up,
    busy,
    onstep,
    testid,
  }: {
    label: string;
    shown: string;
    down: string | null;
    up: string | null;
    busy: boolean;
    onstep: (value: string) => void;
    testid: string;
  } = $props();

  const ROUND =
    'press bg-surface-strong hover:bg-card flex size-9 items-center justify-center rounded-full border disabled:opacity-40';
</script>

<div class="flex items-center justify-between gap-3" data-testid={testid}>
  <span class="text-sm font-medium">{label}</span>
  <span class="bg-surface-strong flex items-center gap-1 rounded-full border p-1">
    <button
      type="button"
      class={ROUND}
      aria-label={controlText('controls.less')}
      disabled={busy || down === null}
      onclick={() => down !== null && onstep(down)}
    >
      <Minus class="size-4" aria-hidden="true" />
    </button>
    <span class="min-w-24 px-2 text-center text-sm font-semibold tabular-nums">{shown}</span>
    <button
      type="button"
      class={ROUND}
      aria-label={controlText('controls.moreStep')}
      disabled={busy || up === null}
      onclick={() => up !== null && onstep(up)}
    >
      <Plus class="size-4" aria-hidden="true" />
    </button>
  </span>
</div>
