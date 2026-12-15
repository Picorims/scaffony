<script lang="ts">
    /*
    Copyright (c) 2025 Charly Schmidt aka Picorims (picorims.contact@gmail.com), all rights reserved.
    
    This Source Code Form is subject to the terms of the Mozilla Public
    License, v. 2.0. If a copy of the MPL was not distributed with this
    file, You can obtain one at https://mozilla.org/MPL/2.0/.
    */

    import { AudioLines, Brackets, Volume, Volume1, Volume2, VolumeX } from "@lucide/svelte";
    import IconButton from "../atoms/IconButton.svelte";
    import EditAudioModal from "./EditAudioModal.svelte";
    import type { LibraryEntry } from "$lib/user_data.svelte";

    interface Props {
        volume: number;
        activeTrack: LibraryEntry | null,
        playerPositionReadOnly: number,
        hidden: boolean;
        playbackSpeed: number,
    }

    let {volume = $bindable(), activeTrack, playerPositionReadOnly, hidden, playbackSpeed = $bindable()}: Props = $props();
    let editAudioStartEndDialog = $state<HTMLDialogElement>(
        document.createElement("dialog"),
    );
</script>

<div class="audio-settings" class:hidden>
    <div class="volume-container">
        <span class="volume">{Math.ceil(volume * 100)}</span>
        {#if volume === 0}
            <VolumeX />
        {:else if volume < 0.25}
            <Volume />
        {:else if volume < 0.5}
            <Volume1 />
        {:else}
            <Volume2 />
        {/if}
        <input
            bind:value={volume}
            id="player-volume"
            type="range"
            min="0"
            max="1"
            data-ratio={volume}
            step="0.001"
            class={"monochrome"}
        />
    </div>
    <div class="speed-container">
        <label>
            <span>Speed: </span>
            <select class="speed-select" defaultValue="1" bind:value={playbackSpeed}>
                <option value="0.25">x0.25</option>
                <option value="0.5">x0.5</option>
                <option value="1" selected>x1</option>
                <option value="1.5">x1.5</option>
                <option value="2">x2</option>
                <option value="4">x4</option>
                <option value="8">x8</option>
                <option value="16">x16</option>
            </select>
        </label>
    </div>
    <div class="other-audio-controls-container">
        <IconButton onClick={() => editAudioStartEndDialog.showModal()}>
            <Brackets>
                <AudioLines size=14 x=5 y=5 absoluteStrokeWidth />
            </Brackets>
        </IconButton>
    </div>
</div>

{#if activeTrack}
    <EditAudioModal bind:dialog={editAudioStartEndDialog} track={activeTrack} playerPosition={playerPositionReadOnly} />
{/if}

<style>
    div.audio-settings {
        z-index: 10;
        display: flex;
        flex-direction: column;
        align-items: stretch;
        justify-content: center;
        gap: 0.25rem;
        margin-right: 1rem;

        & :global(svg) {
            flex: 0 0 auto;
        }
    }

    div.volume-container,
    div.speed-container > label {
        display: flex;
        gap: 0.25rem;
        align-items: center;
    }
    select.speed-select {
        flex: 1 1 auto;
        min-width: 3rem;
        height: 1rem;
        padding: 0 0.25rem;
        vertical-align: middle;
    }

    span.volume {
        width: 2rem;
    }

    @media screen and (width <= 1200px) {
        div.audio-settings.hidden {
            display: none;
        }
    }

    @media screen and (width <= 800px) {
        div.audio-settings {
            flex-direction: row;
            align-items: center;
            justify-content: center;
            gap: 0.5rem;
            padding: 0.25rem 0.5rem;
            padding-top: 0;
        }
    }
</style>