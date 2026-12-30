<script lang="ts">
    /*
    Copyright (c) 2025 Charly Schmidt aka Picorims (picorims.contact@gmail.com), all rights reserved.
    
    This Source Code Form is subject to the terms of the Mozilla Public
    License, v. 2.0. If a copy of the MPL was not distributed with this
    file, You can obtain one at https://mozilla.org/MPL/2.0/.
    */

    import { MCLinkRunning, toggleMCLinkRunning } from "$lib/mc_link.svelte";
    import { Boxes, Clock, CloudSunRain, Cog, Earth, Play, Square, Wrench } from "@lucide/svelte";
    import Button from "../atoms/Button.svelte";
    import TagSelect from "../molecules/TagSelect.svelte";
    import { commit, getConfig, getPlaylist, hasPlaylist } from "$lib/user_data.svelte";
    import LucideIcon from "../atoms/LucideIcon.svelte";
    import { fromKebabToPascalCase } from "$lib/string";
    import FilterPreview from "../atoms/FilterPreview.svelte";

    function setValueOf(key: string, value: string) {
        getConfig().mcLink.playlistBindings[key] = value;
        commit();
    }
    function setMenuDelay(d: number) {
        getConfig().mcLink.menuDelayS = d;
        commit();
    }
    function setWorldDelay(d: number) {
        getConfig().mcLink.worldDelayS = d;
        commit();
    }
</script>

<!-- {#snippet tagPick(label: string, key: string)}
    <TagSelect defaultValue={valueOf(key)} nullable {label} onchange={(v) => setValueOf(key, v)} />
{/snippet} -->
{#snippet playlistPick(label: string, key: string)}
    {@const playlistName = getConfig().mcLink.playlistBindings[key]}
    <label>
        {label}:
        <select defaultValue={playlistName} onchange={(e) => setValueOf(key, e.currentTarget.value)}>
            <option value="">--None--</option>
            {#each getConfig().playlists as playlist}
                <option value={playlist.name}>
                    <LucideIcon name={fromKebabToPascalCase(playlist.lucideIcon)} />
                    {playlist.name}
                </option>
            {/each}
        </select>
        {#if hasPlaylist(playlistName)}
            {@const playlist = getPlaylist(playlistName)}
            <LucideIcon name={fromKebabToPascalCase(playlist!.lucideIcon)} class="tag-categ-icon" style={`--color: ${playlist?.colorHex ?? ""}`} />
            <FilterPreview filter={playlist?.filters ?? []} indent />
        {/if}
    </label>
{/snippet}

<div class="container">
    <h1>MC Link</h1>

    <div class="flex-row">
        <Button variant="primary" text={MCLinkRunning() ? "Stop" : "Start"} onclick={() => toggleMCLinkRunning()} />
        {#if MCLinkRunning()}
            <Square />
        {:else}
            <Play />
        {/if}
    </div>

    <fieldset>
        <legend>
            <h2>Config</h2>
            <Cog />
        </legend>
        <label>
            Menu music delay (seconds):
            <input type="number" defaultValue={getConfig().mcLink.menuDelayS} onchange={(e) => setMenuDelay(e.currentTarget.valueAsNumber)}>
        </label>
        <label>
            World music delay (seconds):
            <input type="number" defaultValue={getConfig().mcLink.worldDelayS} onchange={(e) => setWorldDelay(e.currentTarget.valueAsNumber)}>
        </label>
    </fieldset>

    <fieldset>
        <legend>
            <h2>Dimension tags</h2>
            <Boxes />
        </legend>
        {@render playlistPick("Overworld", "mc_link:overworld")}
        {@render playlistPick("Nether", "mc_link:nether")}
        {@render playlistPick("The End", "mc_link:the_end")}
    </fieldset>

    <fieldset>
        <legend>
            <h2>Time tags</h2>
            <Clock />
        </legend>
        {@render playlistPick("Morning", "mc_link:morning")}
        {@render playlistPick("Day", "mc_link:day")}
        {@render playlistPick("Evening", "mc_link:evening")}
        {@render playlistPick("Night", "mc_link:night")}
    </fieldset>

    <fieldset>
        <legend>
            <h2>Weather tags</h2>
            <CloudSunRain />
        </legend>
        {@render playlistPick("Rain", "mc_link:rain")}
        {@render playlistPick("Thunder", "mc_link:thunder")}
    </fieldset>

    <fieldset>
        <legend>
            <h2>Situational tags</h2>
            <Wrench />
        </legend>
        {@render playlistPick("Menu", "mc_link:menu")}
        {@render playlistPick("Creative", "mc_link:creative")}
        {@render playlistPick("Dragon", "mc_link:dragon")}
        {@render playlistPick("Credits", "mc_link:credits")}
    </fieldset>

    <fieldset>
        <legend>
            <h2>Environment tags</h2>
            <Earth />
        </legend>
        {@render playlistPick("Underwater", "mc_link:underwater")}

        <fieldset>
            <legend>
                <h3>Desertic</h3>
            </legend>
            {@render playlistPick("Desert", "mc_link:desert")}
            {@render playlistPick("Badlands", "mc_link:badlands")}
        </fieldset>

        <fieldset>
            <legend>
                <h3>Humid / Tropical</h3>
            </legend>
            {@render playlistPick("Sparse Jungle", "mc_link:sparse_jungle")}
            {@render playlistPick("Jungle", "mc_link:jungle")}
            {@render playlistPick("Bamboo Jungle", "mc_link:bamboo_jungle")}
            {@render playlistPick("Swamp", "mc_link:swamp")}
        </fieldset>

        <fieldset>
            <legend>
                <h3>Forest</h3>
            </legend>
            {@render playlistPick("Forest", "mc_link:forest")}
            {@render playlistPick("Flower Forest", "mc_link:flower_forest")}
            {@render playlistPick("Old Growth Taiga", "mc_link:old_growth_taiga")}
        </fieldset>
        
        <fieldset>
            <legend>
                <h3>Hills</h3>
            </legend>
            {@render playlistPick("Cherry Grove", "mc_link:cherry_grove")}
            {@render playlistPick("Meadow", "mc_link:meadow")}
        </fieldset>

        <fieldset>
            <legend>
                <h3>Snowy / Icy / Mountainous</h3>
            </legend>
            {@render playlistPick("Frozen Peaks", "mc_link:frozen_peaks")}
            {@render playlistPick("Jagged Peaks", "mc_link:jagged_peaks")}
            {@render playlistPick("Snowy Slopes", "mc_link:snowy_slopes")}
            {@render playlistPick("Grove", "mc_link:grove")}
            {@render playlistPick("Stony Peaks", "mc_link:stony_peaks")}
        </fieldset>

        <fieldset>
            <legend>
                <h3>Caves</h3>
            </legend>
            {@render playlistPick("Lush Cave", "mc_link:lush_cave")}
            {@render playlistPick("Deep Dark", "mc_link:deep_dark")}
            {@render playlistPick("Dripstone Caves", "mc_link:dripstone_caves")}
        </fieldset>

        <fieldset>
            <legend>
                <h3>Nether</h3>
            </legend>
            {@render playlistPick("Basalt Deltas", "mc_link:basalt_deltas")}
            {@render playlistPick("Crimson Forest", "mc_link:crimson_forest")}
            {@render playlistPick("Nether Wastes", "mc_link:nether_wastes")}
            {@render playlistPick("Soul Sand Valley", "mc_link:soul_sand_valley")}
            {@render playlistPick("Warped Forest", "mc_link:warped_forest")}
        </fieldset>
    </fieldset>
</div>


<style>
    div.container {
        padding: 1rem;
        display: flex;
        flex-direction: column;
        flex-wrap: nowrap;
        width: 100%;
        height: 100%;
        gap: 1rem;
        overflow-y: auto;
    }

    div.flex-row {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }

    fieldset {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }

    legend {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }

    label :global(svg.tag-categ-icon) {
        stroke: var(--color, var(--text-darker-6));
        vertical-align: middle;
    }
</style>