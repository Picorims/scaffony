<script lang="ts">
    /*
    Copyright (c) 2025 Charly Schmidt aka Picorims (picorims.contact@gmail.com), all rights reserved.
    
    This Source Code Form is subject to the terms of the Mozilla Public
    License, v. 2.0. If a copy of the MPL was not distributed with this
    file, You can obtain one at https://mozilla.org/MPL/2.0/.
    */

    import { appState } from "$lib/app_state.svelte";
    import type { Metadata } from "$lib/metadata";
    import type { LibraryEntry } from "$lib/user_data.svelte";
    import { Disc3 } from "@lucide/svelte";
    import { convertFileSrc } from "@tauri-apps/api/core";
    import { join } from "@tauri-apps/api/path";
    import ScrollingSpan from "../atoms/ScrollingSpan.svelte";
    import { platform } from "@tauri-apps/plugin-os";

    interface Props {
        activeTrack: LibraryEntry | null;
        metadataPromise: Promise<Metadata | undefined>;
    }

    const isAndroid = platform() === "android";
    let { activeTrack, metadataPromise }: Props = $props();
    let imageOnError = $state(false);

    $effect(() => {
        if (activeTrack) {
            imageOnError = false;
        }
    });
</script>

<div class="meta" class:is-android={isAndroid}>
    <div class="cover">
        <!-- FIXME Idk why activeTrack can be undefined -->
        {#if imageOnError || activeTrack === null || activeTrack === undefined || activeTrack?.coverPath === null || appState.libraryPath === null}
            <Disc3 stroke="var(--text-darker-1)" width="48" height="48" />
        {:else}
            {#await join(appState.libraryPath, activeTrack?.coverPath) then fullPath}
                <img
                    src={activeTrack?.coverPath ? convertFileSrc(fullPath) : ""}
                    alt={`${activeTrack?.name} by ${activeTrack?.artist} - cover`}
                    onerror={() => (imageOnError = true)}
                />
            {/await}
        {/if}
    </div>
    <div class="meta-text">
        {#if appState.libraryPath !== null && activeTrack !== null}
            {#await metadataPromise then metadata}
                {@const disc = metadata?.disc_number}
                {@const track = metadata?.track_number}
                {@const title = `${metadata?.title ?? activeTrack?.name ?? "-"}`}
                {@const artist = `by ${metadata?.artist ?? activeTrack?.artist ?? "-"}`}
                {@const year = metadata?.year ? `${metadata.year}` : ""}
                {@const album = metadata?.album_name}
                {@const genre = metadata?.genre ? `, ${metadata?.genre}` : ""}
                {@const comment = metadata?.comment
                    ? `, ${metadata?.comment}`
                    : ""}
                <span class="disc-and-title">
                    {#if disc || track}
                        <span class="disc-number">
                            <span class="disc-v">
                                {disc ?? 1}
                            </span>
                            <span class="track-v">
                                {track ?? "-"}
                            </span>
                        </span>
                    {/if}

                    <ScrollingSpan cssClass="title" text={title} />
                </span>
                <span class="metadata"><strong>{artist}</strong></span>
                {#if !isAndroid}
                    {#if album}
                        <span class="metadata meta-flex secondary">
                            <span>from album: </span>
                            <ScrollingSpan text={album} cssClass="shrinkable" />
                        </span>
                    {/if}
                    <span class="metadata meta-flex secondary">
                        <span>{year}{genre}</span>
                        <ScrollingSpan text={comment} cssClass="shrinkable" />
                    </span>
                {/if}
            {/await}
        {/if}
    </div>
</div>

<style>
    div.meta {
        z-index: 10;
        min-width: 256px;
        height: 100%;
        display: flex;
        align-items: center;
        gap: 1rem;
    }
    span.meta-flex {
        display: inline-flex;
        gap: 1ch;
        & :global(.shrinkable) {
            flex: 1 1 auto;
        }
    }

    div.cover {
        border: 1px solid var(--background-lighter-2);
        width: 6rem;
        height: 6rem;
        display: flex;
        justify-content: center;
        align-items: center;
    }

    img {
        width: 6rem;
        height: 6rem;
        object-fit: cover;
        min-width: 50px;
        min-height: 50px;
        background-color: var(--background-lighter-0);
        box-shadow:
            0 0 8px var(--bright-color),
            0 0 32px rgb(from var(--bright-color) r g b / 0.45),
            0 0 64px rgb(from var(--bright-color) r g b / 0.25),
            inset 0 0 4px var(--bright-color);
        border: 2px solid var(--bright-color);
        border-top: none;
        border-left: none;
    }

    div.meta.is-android {
        & div.cover,
        img {
            width: 3rem;
            height: 3rem;
        }
    }

    div.meta-text {
        flex: 1 1 auto;
        min-width: 0;
        /* padding: 0.25rem 0; */
        display: flex;
        flex-direction: column;
    }
    span.disc-and-title {
        display: flex;
        width: 100%;
        gap: 0.5rem;
    }
    span.disc-and-title :global(span.title) {
        flex: 1 1 auto;
    }
    span.metadata {
        white-space: nowrap;
        overflow: hidden;
        /* text-overflow: ellipsis; */
    }
    span.disc-number {
        flex: 0 0 auto;
        display: inline-flex;
        gap: 0.75em;
        border: 1px solid var(--background-lighter-3);
        padding: 0 0.5em;
        border-radius: 1rem;
        background-color: var(--background);
        overflow: hidden;
    }
    span.disc-v {
        position: relative;
        z-index: 10;
    }
    span.disc-v::after {
        content: "";
        position: absolute;
        background-color: var(--background-lighter-3);
        width: 500%;
        height: 500%;
        top: -50%;
        right: 100%;
        z-index: -1;
        transform: rotate(20deg);
    }
    span.disc-and-title :global(span.title) {
        font-weight: bold;
        color: var(--text);
    }
    span.metadata {
        color: var(--text-darker-1);
        font-size: 0.8em;
    }

    @media screen and (width <= 800px) {
        div.meta {
            gap: 0.5rem;
            padding-right: 0.5rem;
        }

        div.cover,
        img {
            width: 5rem;
            height: 5rem;
        }
    }

    @media screen and (width < 420px) {
        div.meta {
            min-width: 0;
        }
    }
    @media screen and (height < 360px) {
        div.meta {
            height: min-content;
        }
    }
    @media screen and (height < 200px) {
        .metadata.secondary {
            display: none;
        }

        div.cover,
        img {
            min-width: 0;
            min-height: 0;
            width: 2.5rem;
            height: 2.5rem;
        }
    }
</style>
