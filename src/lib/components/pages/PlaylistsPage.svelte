<script lang="ts">
    /*
    Copyright (c) 2025 Charly Schmidt aka Picorims (picorims.contact@gmail.com), all rights reserved.
    
    This Source Code Form is subject to the terms of the Mozilla Public
    License, v. 2.0. If a copy of the MPL was not distributed with this
    file, You can obtain one at https://mozilla.org/MPL/2.0/.
    */

    import { addPlaylist, deletePlaylist, editPlaylist, getCategoryByName, getConfig, getPlaylistLibraryEntries, getTagCategories, type Filter, type FilterExcludesCategory, type FilterExcludesTag, type FilterIncludesCategory, type FilterIncludesTag, type PlaylistEntry } from "$lib/user_data.svelte";
    import { ListVideo, Pencil, Trash } from "@lucide/svelte";
    import IconButton from "../atoms/IconButton.svelte";
    import Modal from "../atoms/Modal.svelte";
    import { getRandomIcon, ICON_NAMES_KEBAB } from "$lib/lucide";
    import Button from "../atoms/Button.svelte";
    import LucideIcon from "../atoms/LucideIcon.svelte";
    import { fromKebabToPascalCase, hourMinutesLetters } from "$lib/string";
    import { navigateTo } from "$lib/app_state.svelte";
    import Filters from "../molecules/Filters.svelte";
    import IconPicker from "../atoms/IconPicker.svelte";

    let dialog = $state<HTMLDialogElement>(document.createElement('dialog'));
    let dialogMode = $state<"add" | "edit">("add");
    let editedPlaylist = $state<PlaylistEntry | null>(null);
</script>

<div class="container">
    <div class="header">
        <Button variant="accent" text="Add Playlist" onclick={() => {
            editedPlaylist = {
                name: "",
                colorHex: "#000000",
                lucideIcon: getRandomIcon(),
                filters: [],
                PinAsFilterTemplate: false,
                isTemplateDefault: false,
            };
            dialogMode = "add";
            dialog.showModal();
        }} />
    </div>

    {#each getConfig().playlists as playlist}
        {@const entries = getPlaylistLibraryEntries(playlist.name)}
        <div class="playlist-entry">
            <div class="meta">
                <span class="cover-and-name">
                    <div class="cover" style:--color={playlist.colorHex}>
                        <LucideIcon name={fromKebabToPascalCase(playlist.lucideIcon)} />
                    </div>
                    <span>{playlist.name}</span>
                </span>
                <span class="tracks-extra">
                    <span class="tracks-info"><strong>{entries.length}</strong> tracks</span>
                    <span class="tracks-info">~ {hourMinutesLetters(entries.reduce<number>((acc, e) => {
                        acc += e.metadata?.duration ?? 150;
                        return acc;
                    }, 0))}</span>
                </span>
            </div>

            <div class="playlist-actions">
                <IconButton onClick={() => {
                    navigateTo("playlist", playlist.name);
                }}>
                    <ListVideo />
                </IconButton>
                <IconButton onClick={() => {
                    // global search ISSUE_PLAYLIST_SPREAD_OPERATOR
                    editedPlaylist = {...playlist};
                    editedPlaylist.filters = [...playlist.filters];
                    dialogMode = "edit";
                    dialog.showModal();
                }}>
                    <Pencil />
                </IconButton>
                <IconButton onClick={async () => {
                    // In Tauri, native box functions are asynchronous (return a Promise):
                    // https://github.com/tauri-apps/tauri/issues/12576
                    if (await confirm(`Are you sure you want to delete the playlist "${playlist.name}"? This action cannot be undone.`)) {
                        deletePlaylist(playlist.name);
                    }
                }}>
                    <Trash />
                </IconButton>
            </div>
        </div>
    {/each}
</div>

<Modal bind:dialog title={dialogMode === "add" ? "Add Playlist" : editedPlaylist ? `Edit Playlist: ${editedPlaylist.name}` : "Edit Playlist"} stickyButtons>
    {#if editedPlaylist}
        <label class="modal-field">
            Name:
            <input id="playlist-dialog-text" type="text" value={editedPlaylist.name ?? ""} />
        </label>

        <label class="modal-field">
            Color:
            <input id="playlist-dialog-color" type="color" value={editedPlaylist.colorHex ?? "#000000"} />
        </label>
        
        <label class="modal-field">
            Icon:
            <input id="playlist-dialog-icon" type="text" value={editedPlaylist.lucideIcon ?? getRandomIcon()} list="playlist-dialog-icons-list" />
            <IconPicker onPicked={(icon) => {if (editedPlaylist) editedPlaylist.lucideIcon = icon}} />
        </label>
        
        <datalist id="playlist-dialog-icons-list">
            {#each ICON_NAMES_KEBAB as iconName}
                <option value={iconName}></option>
            {/each}
        </datalist>
        
        <label class="modal-field">
            Use as filter template:
            <input id="playlist-dialog-use-as-template" type="checkbox" checked={editedPlaylist.PinAsFilterTemplate} />
        </label>
        <label class="modal-field">
            Is default filter:
            <input id="playlist-dialog-is-template-default" type="checkbox" checked={editedPlaylist.isTemplateDefault} />
        </label>

        <Filters selectId="filters-select" mutableFiltersList={editedPlaylist.filters} editedPlaylist={editedPlaylist.name} />
    {/if}

    {#snippet buttons()}
        <Button variant="secondary" text="Cancel" onclick={() => {
            editedPlaylist = null;
            dialog.close();
        }} />
        <Button variant="primary" text="Save" onclick={() => {
            const oldName = editedPlaylist?.name;
            const nameInput = document.getElementById("playlist-dialog-text") as HTMLInputElement;
            const colorInput = document.getElementById("playlist-dialog-color") as HTMLInputElement
            const iconInput = document.getElementById("playlist-dialog-icon") as HTMLInputElement;
            const useAsTemplateInput = document.getElementById("playlist-dialog-use-as-template") as HTMLInputElement;
            const isTemplateDefaultInput = document.getElementById("playlist-dialog-is-template-default") as HTMLInputElement;

            if (oldName !== undefined) {
                const newPlaylist: PlaylistEntry = {
                    name: nameInput.value,
                    colorHex: colorInput.value,
                    lucideIcon: iconInput.value,
                    filters: editedPlaylist?.filters ?? [],
                    PinAsFilterTemplate: useAsTemplateInput.checked,
                    isTemplateDefault: isTemplateDefaultInput.checked,
                };
                if (dialogMode === "add") {
                    addPlaylist(newPlaylist);
                } else if (dialogMode === "edit") {
                    editPlaylist(oldName, newPlaylist);
                }
            }
            editedPlaylist = null;
            dialog.close();
        }} />
    {/snippet}
</Modal>




<style>
    div.container {
        display: flex;
        flex-direction: column;
        flex-wrap: nowrap;
        width: 100%;
        min-width: 0;
        height: 100%;
        overflow-x: hidden;
        overflow-y: auto;
    }

    div.header {
        flex: 0 0 auto;
        margin-top: 1rem;
        margin-bottom: 1rem;
        margin-left: 1rem;
    }

    div.playlist-entry {
        padding: 0.25rem 1rem;
        display: flex;
        flex-direction: row;
        flex-wrap: nowrap;
        gap: 0.5rem;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid var(--background-lighter-2);
    }
    div.playlist-entry:nth-child(odd) {
        background-color: var(--background-lighter-1);
    }
    div.playlist-entry:nth-child(2) {
        border-top: 1px solid var(--background-lighter-2);
    }

    div.meta {
        flex: 1 1 auto;
        width: max-content;
        display: flex;
        flex-direction: row;
        flex-wrap: nowrap;
        gap: 0.5rem;
        align-items: center;
    }
    span.cover-and-name {
        display: inline-flex;
        gap: 0.5rem;
        align-items: center;
    }
    div.cover {
        flex: 0 0 auto;
        width: 2rem;
        height: 2rem;
        display: flex;
        justify-content: center;
        align-items: center;
        background-color: var(--background-darker-2);
        border-radius: 2px;
    }
    div.cover > :global(svg) {
        width: 1.5rem;
        height: 1.5rem;
        stroke: var(--color);
    }

    span.tracks-extra {
        display: inline-flex;
    }
    span.tracks-info {
        flex: 0 0 auto;
        margin-top: 0.1em;
        margin-left: 1em;
        font-size: 0.9rem;
        color: var(--text-darker-4);
    }

    div.playlist-actions {
        flex: 0 0 auto;
        display: flex;
        flex-direction: row;
        flex-wrap: nowrap;
        gap: 0.5rem;
    }

    label.modal-field {
        display: flex;
        flex-direction: column;
        margin-bottom: 1em;
        gap: 0.25em;
    }

    @media screen and (width < 640px) {
        div.meta {
            justify-content: space-between;
        }
        span.tracks-extra {
            flex-direction: column;

            & > * {
                flex: 0 0 auto;
                text-wrap: nowrap;
            }
        }
    }
</style>