<script module>
  let iconCache: Record<string, typeof IconType> = {};
</script>

<script lang="ts">
  import * as icons from '@lucide/svelte';
  import {LayoutGrid, type Icon as IconType} from '@lucide/svelte';
  import Modal from './Modal.svelte';
  import Button from './Button.svelte';
  import IconButton from './IconButton.svelte';
    import { fromKebabToPascalCase, fromPascalToKebabCase } from '$lib/string';
    import { LUCIDE_DB } from '$lib/lucide_db';
    import Fuse from 'fuse.js';

  interface Props {
    onPicked: (nameKebab: string) => void;
  }

  let {onPicked}: Props = $props();
  let dialog = $state(document.createElement("dialog"));
  let open = $state(false);
  let search = $state("");
  let filteredLucideDb = $derived.by(() => {
    if (search === "") {
      return Object.keys(LUCIDE_DB);
    } else if (search.length < 3) {
      return [];
    }

    const fuse = new Fuse(Object.keys(LUCIDE_DB).map(k => ({name: k, ...LUCIDE_DB[k]})), {
      keys: ["tags", "categories"],
      ignoreLocation: true,
      threshold: 0.5,
    });

    const searchResult = fuse.search(search);
    return searchResult.map(e => e.item.name);
  });

  $effect(() => {
    if (open) {
      dialog.showModal();
    } else {
      dialog.close();
    }
  })

  function getIcon(name: string): typeof IconType {
    if (iconCache[name]) {
      return iconCache[name] as typeof IconType;
    } else {
      const matchingIcon = (icons as unknown as Record<string, unknown>)[name] as unknown as typeof IconType;
      iconCache[name] = matchingIcon;
      return matchingIcon;
    }
  }

  function pick(icon: string) {
    onPicked(icon);
    open = false;
  }
</script>

<IconButton onClick={() => open = true}>
  <LayoutGrid />
</IconButton>

<Modal bind:dialog title="Icon Picker">
  <!-- reduce lag by only rendering icons once necessary. -->
  <div class="modal-container">
    {#if open}
      <input type="text" bind:value={search} placeholder='"clock", "time", "space"...' />
      <div class="icon-list">
        {#each filteredLucideDb as icon, index (icon)}
          {#if index < 500}
            {@const Icon = getIcon(fromKebabToPascalCase(icon))}
            <div class="icon-container">
              <IconButton large onClick={() => pick(icon)}>
                <Icon />
              </IconButton>
              <div class="tooltip">
                {icon}
              </div>
            </div>
          {:else if index === 500}
            <span>... and {filteredLucideDb.length - 500} more. Please adjust your search.</span>
          {/if}
        {/each}
      </div>
    {/if}
  </div>
  {#snippet buttons()}
    <Button text="Cancel" variant="secondary" onclick={() => open = false} />
  {/snippet}
</Modal>

<style>
  input {
    width: 100%;
    margin-top: 1rem;
  }
  div.modal-container {
    width: 80vw;
    height: 60vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: stretch;
  }
  div.icon-list {
    padding: 1rem;
    display: flex;
    flex-wrap: wrap;
    gap: 2rem;
    align-items: center;
    justify-content: center;
    overflow-y: scroll;

    & > * {
      flex: 0 0 auto;
    }
  }
  div.icon-container {
    background-color: var(--background-lighter-2);
    padding: 0.25rem;
    border: 1px solid var(--background-lighter-3);
    border-radius: 4px;
    width: min-content;
    overflow: visible;
    transition: 0.1s;

    anchor-scope: --tooltip;
    & > :global(button) {
      anchor-name: --tooltip;
    }

    &:hover div.tooltip {
      display: initial;
      opacity: 1;
    }
    &:hover {
      background-color: var(--secondary);
    }
  }
  div.tooltip {
    position: fixed;
    position-anchor: --tooltip;
    position-area: bottom;
    opacity: 0;
    display: none;
    pointer-events: none;
    width: max-content;
    margin: 1rem;
    margin-top: 0.25rem;
    background-color: var(--background-darker-1);
    padding: 0.5rem 1rem;
    box-shadow: 0 4px 8px var(--background-darker-1);
    border: 2px solid var(--secondary);
    border-radius: 4px;
    transition: 0.1s;
    transition-behavior: allow-discrete;
  }
</style>