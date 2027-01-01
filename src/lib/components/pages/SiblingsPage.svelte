<script lang="ts">
    /*
    Copyright (c) 2025 Charly Schmidt aka Picorims (picorims.contact@gmail.com), all rights reserved.
    
    This Source Code Form is subject to the terms of the Mozilla Public
    License, v. 2.0. If a copy of the MPL was not distributed with this
    file, You can obtain one at https://mozilla.org/MPL/2.0/.
    */
   
    import { addSiblingGroup, addTrackToSiblingGroup, deleteSiblingGroup, getConfig, getFuseSearchEntries, getTrackById, removeTrackFromSiblingGroup, type LibraryEntry } from "$lib/user_data.svelte";
    import { Plus, Trash } from "@lucide/svelte";
    import Button from "../atoms/Button.svelte";
    import IconButton from "../atoms/IconButton.svelte";
    import Modal from "../atoms/Modal.svelte";
    import { convertFileSrc } from "@tauri-apps/api/core";
    import { join } from "@tauri-apps/api/path";
    import { appState } from "$lib/app_state.svelte";

    let dialog = $state(document.createElement("dialog"));
    let search = $state("");
    let editedGroup = $state(-1);
    let searchResults = $derived.by(() => {
        const base = getConfig().library.filter(t => !getConfig().siblings[editedGroup].includes(t.uuid));
        if (search === "") {
            return base;
        } else {
            return getFuseSearchEntries(base, search);
        }
    });

    function editGroup(index: number) {
        editedGroup = index;
        dialog.showModal();
    }
    async function deleteGroup(index: number) {
        if (await confirm("Are you sure you want to remove this group? This cannot be undone!")) {
            deleteSiblingGroup(index);
        }
    }
    function addTrackToEditedGroup(uuid: string) {
        addTrackToSiblingGroup(editedGroup, uuid);
    }
    async function removeTrackFromGroup(uuid: string, index: number) {
        if (await confirm("Are you sure you want to remove this track from the group? This cannot be undone!")) {
            removeTrackFromSiblingGroup(index, uuid);
        }
    }
</script>

{#snippet trackRow(entry: LibraryEntry, mode: "add" | "removable", callback: () => void)}
    <div class="track" style:--fill={entry.color ?? "transparent"}>
        <span>
            {#if appState.libraryPath && entry.coverPath}
                {#await join(appState.libraryPath, entry.coverPath) then fullPath}
                    <img loading="lazy" class="cover" src={convertFileSrc(fullPath)} alt="Cover" />
                {/await}
            {:else}
                <div class="cover"></div>
            {/if}
            <span class="name">{entry.metadata?.title ?? entry.name}</span>
            <span class="artist">{entry.metadata?.artist ?? entry.artist}</span>
        </span>
        <IconButton onClick={callback}>
            {#if mode === "removable"}
                <Trash />
            {:else if mode === "add"}
                <Plus />
            {/if}
        </IconButton>
    </div>
{/snippet}

<div class="container">
    <h1>Siblings</h1>

    <div class="header">
        <Button variant="primary" text="New group" onclick={addSiblingGroup} />
    </div>
    <div class="groups">
        {#each getConfig().siblings as group, i (i)}
            {@const tracks = group.map(uuid => getTrackById(uuid))}
            <div class="group">
                <Button variant="primary" text="Add track" onclick={() => editGroup(i)} />
                <Button variant="secondary" text="Delete group" onclick={() => deleteGroup(i)} />
                <div class="track-list">
                    {#each tracks as track, i (i)}
                        {#if track === null}
                            <span class="title">???</span>
                            <span class="artist">???</span>
                            <span class="uuid">{group[i]}</span>
                        {:else}
                            {@render trackRow(track, "removable", () => {removeTrackFromGroup(track.uuid, i)})}
                        {/if}
                    {/each}
                </div>
            </div>
        {/each}
    </div>
</div>

<Modal bind:dialog title="Add track to sibling group" stickyButtons>
    <input class="search-input" type="text" placeholder="Title, artist, etc." bind:value={search} />

    <div class="track-list">
        {#each searchResults as track (track.uuid)}
            {@render trackRow(track, "add", () => addTrackToEditedGroup(track.uuid))}
        {/each}
    </div>

    {#snippet buttons()}
        <Button variant="secondary" text="Close" onclick={() => dialog.close()} />
    {/snippet}
</Modal>

<style>
    div.container {
        padding: 1rem;
        display: flex;
        flex-direction: column;
        flex-wrap: nowrap;
        gap: 1rem;
        width: 100%;
        height: 100%;
        overflow-y: auto;
    }

    div.groups {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(512px, 1fr));
        gap: 1rem;
    }

    div.group {
        padding: 1rem;
        background-color: var(--background-lighter-1);
        border-radius: 8px;
    }

    div.track-list {
        display: flex;
        flex-direction: column;
        width: 100%;
        margin-top: 1rem;
        border-radius: 4px;
        overflow: hidden;
    }
    div.track {
        display: flex;
        align-items: center;
        justify-content: space-between;
        &:nth-child(odd) {
            background-color: oklch(from var(--fill) max(calc(l - 0.4), 0.3) c h);
        }
        background-color: oklch(from var(--fill) max(calc(l - 0.5), 0.2) c h);
    }
    input.search-input {
        width: 100%;
        margin-top: 1.5rem;
        margin-bottom: 1rem;
        position: sticky;
        top: 0;
        box-shadow: 0 0 16px 16px var(--background);
    }
    span.name {
        font-weight: bold;
    }
    span.artist {
        color: var(--text-darker-2);
    }

    .cover {
        display: inline-block;
        width: 2rem;
        height: 2rem;
        vertical-align: middle;
    }

    @media screen and (width <= 600px) {
        div.container {
            padding: 0.5rem;
        }
    }
</style>
