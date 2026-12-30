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
    import { commit, getConfig } from "$lib/user_data.svelte";

    function valueOf(key: string) {
        return getConfig().mcLink.tagBindings[key] ?? "";
    }
    function setValueOf(key: string, value: string) {
        getConfig().mcLink.tagBindings[key] = value;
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

{#snippet tagPick(label: string, key: string)}
    <TagSelect defaultValue={valueOf(key)} nullable {label} onchange={(v) => setValueOf(key, v)} />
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
        {@render tagPick("Overworld", "mc_link:overworld")}
        {@render tagPick("Neither", "mc_link:neither")}
        {@render tagPick("The End", "mc_link:the_end")}
    </fieldset>
    <fieldset>
        <legend>
            <h2>Time tags</h2>
            <Clock />
        </legend>
        {@render tagPick("Morning", "mc_link:morning")}
        {@render tagPick("Day", "mc_link:day")}
        {@render tagPick("Evening", "mc_link:evening")}
        {@render tagPick("Night", "mc_link:night")}
    </fieldset>
    <fieldset>
        <legend>
            <h2>Weather tags</h2>
            <CloudSunRain />
        </legend>
        {@render tagPick("Rain", "mc_link:rain")}
        {@render tagPick("Thunder", "mc_link:thunder")}

    </fieldset>
    <fieldset>
        <legend>
            <h2>Situational tags</h2>
            <Wrench />
        </legend>
        {@render tagPick("Menu", "mc_link:menu")}
        {@render tagPick("Creative", "mc_link:creative")}

    </fieldset>
    <fieldset>
        <legend>
            <h2>Environment tags</h2>
            <Earth />
        </legend>
        {@render tagPick("Underwater", "mc_link:underwater")}
        {@render tagPick("Desert", "mc_link:desert")}
        {@render tagPick("Jungle", "mc_link:jungle")}
        {@render tagPick("Swamp", "mc_link:swamp")}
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
</style>