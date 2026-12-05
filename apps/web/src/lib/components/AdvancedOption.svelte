<script lang="ts">
  /**
   * An option with an `Off` member and several ways to be on (stains, extra rinsing, soaking), the
   * way the Home Connect app shows it: a switch beside its name, and while it is on, the members to
   * pick from. Switching on picks the first member; switching off sends `Off`.
   */
  import type { EntityDescriptor } from '$lib/api-types';
  import { controlText, memberName } from '$lib/controls';

  const {
    option,
    busy,
    send,
  }: {
    option: EntityDescriptor;
    busy: boolean;
    send: (entity: EntityDescriptor, value: string, shown?: string) => void;
  } = $props();

  const members = $derived(option.options.filter((member) => member !== 'Off'));
  const on = $derived(option.value !== null && option.value !== 'Off');

  const CHIP =
    'press inline-flex items-center rounded-full border px-4 py-2 text-sm font-medium disabled:cursor-wait disabled:opacity-60';
</script>

<div
  class="flex flex-col gap-3"
  data-testid="programme-option-switched"
  data-key={option.feature_key}
>
  <div class="flex items-center justify-between gap-3">
    <span class="text-sm font-medium">{option.label}</span>
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={option.label}
      data-testid="programme-option-switch"
      disabled={busy || members.length === 0}
      onclick={() =>
        on ? send(option, 'Off', controlText('controls.off')) : send(option, members[0] ?? 'Off')}
      class={`press relative h-7 w-12 shrink-0 rounded-full border transition-colors disabled:opacity-60 ${
        on ? 'bg-primary border-primary' : 'bg-surface-strong'
      }`}
    >
      <span
        class={`absolute top-0.5 size-5.5 rounded-full bg-white shadow transition-[left] ${
          on ? 'left-[calc(100%-1.5rem)]' : 'left-0.5'
        }`}
      ></span>
    </button>
  </div>
  {#if on}
    <div class="flex flex-wrap gap-2">
      {#each members as member (member)}
        {@const chosen = option.value === member}
        <button
          type="button"
          data-testid="programme-option-value"
          data-value={member}
          aria-pressed={chosen}
          disabled={busy || chosen}
          onclick={() => send(option, member)}
          class={`${CHIP} ${
            chosen ? 'border-primary bg-primary/15 text-primary' : 'bg-surface-strong hover:bg-card'
          }`}
        >
          {memberName(option, member)}
        </button>
      {/each}
    </div>
  {/if}
</div>
