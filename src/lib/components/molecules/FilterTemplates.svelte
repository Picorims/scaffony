<script lang="ts">
    import { fromKebabToPascalCase } from "$lib/string";
import { getConfig, type Filter } from "$lib/user_data.svelte";
    /*
    Copyright (c) 2025 Charly Schmidt aka Picorims (picorims.contact@gmail.com), all rights reserved.

    This Source Code Form is subject to the terms of the Mozilla Public
    License, v. 2.0. If a copy of the MPL was not distributed with this
    file, You can obtain one at https://mozilla.org/MPL/2.0/.
    */

    import Button from "../atoms/Button.svelte";
    import LucideIcon from "../atoms/LucideIcon.svelte";

    interface Props {
        onPickedFilter: (filter: Filter[]) => void;
    }

    let {onPickedFilter}: Props = $props();
</script>

<details open>
    <summary>Templates</summary>
    <div class="details-content">
        {#each getConfig().playlists as playlist}
            {#if playlist.PinAsFilterTemplate}
                <div class="button-icon" style:--color={playlist.colorHex}>
                    <Button variant="secondary" text={playlist.name} onclick={() => onPickedFilter([...playlist.filters])} />
                    <LucideIcon name={fromKebabToPascalCase(playlist.lucideIcon)} />
                </div>
            {/if}
        {/each}
    </div>
</details>

<style>
    details {
        border: 1px solid var(--background-lighter-3);
        padding: 0.5rem;
        border-radius: 4px;
        margin: 0.5rem 0;
        background-color: var(--background-lighter-1);

        &:open summary {
            margin-bottom: 0.5rem;
        }
    }
    div.button-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        margin-right: 1rem;
        margin-bottom: 1rem;
        padding: 0.25rem;
        border: 2px solid var(--color);
        border-radius: 4px;

        & :global(svg) {
            stroke: var(--color);
        }
    }
</style>