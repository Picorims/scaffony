<script lang="ts">
    /*
    Copyright (c) 2025 Charly Schmidt aka Picorims (picorims.contact@gmail.com), all rights reserved.
    
    This Source Code Form is subject to the terms of the Mozilla Public
    License, v. 2.0. If a copy of the MPL was not distributed with this
    file, You can obtain one at https://mozilla.org/MPL/2.0/.
    */

    import {
        addTag,
        deleteTag,
        editCategory,
        editCategoryIcon,
        editTag,
        getCategoryIcon,
        getConfig,
        getTagCategories,
        getTagLibraryEntries,
        isCategoryExclusive,
        type TagEntry,
    } from "$lib/user_data.svelte";
    import { ListVideo, Pencil, Regex, Trash } from "@lucide/svelte";
    import IconButton from "../atoms/IconButton.svelte";
    import Tag from "../atoms/Tag.svelte";
    import Modal from "../atoms/Modal.svelte";
    import { getRandomIcon, ICON_NAMES_KEBAB } from "$lib/lucide";
    import Button from "../atoms/Button.svelte";
    import { appState, navigateTo } from "$lib/app_state.svelte";
    import LucideIcon from "../atoms/LucideIcon.svelte";
    import { fromKebabToPascalCase, hourMinutesLetters } from "$lib/string";
    import IconPicker from "../atoms/IconPicker.svelte";

    const VALID_TAG_REGEX = /[a-z]+:[a-z+]/g

    let categories = $state<string[]>([]);
    let tags = $state<TagEntry[]>([]);
    let dialog = $state<HTMLDialogElement>(document.createElement("dialog"));
    let dialogMode = $state<"add" | "edit">("add");
    let editedTag: TagEntry | null = $state<TagEntry | null>(null);
    let editCategories = $state(false);
    let potentialNewTagNameForTest = $state("");
    let validTagName = $derived(new RegExp(VALID_TAG_REGEX).test(potentialNewTagNameForTest));

    $effect(() => {
        categories = getTagCategories();
        tags = getConfig().tags;
    });
</script>

<div class="container">
    <div class="header">
        <Button
            variant="accent"
            text="Add Tag"
            onclick={() => {
                editedTag = {
                    name: "",
                    colorHex: "#000000",
                    lucideIcon: getRandomIcon(),
                };
                potentialNewTagNameForTest = "";
                dialogMode = "add";
                dialog.showModal();
            }}
        />
        <Button
            text={editCategories ? "Stop editing categories" : "Edit categories"}
            variant="primary"
            onclick={() => editCategories = !editCategories}
        />
    </div>

    {#each categories as category (category)}
        <div class="category-header">
            <LucideIcon name={fromKebabToPascalCase(getCategoryIcon(category))} />
            <h2>{category}</h2>
        </div>
        <div class="tag-category">
            {@render tagCategory(category)}
        </div>
    {/each}
</div>

{#snippet tagCategory(category: string)}
    {#if editCategories}
        <label class="category-label">
            Exclusive:
            <input type="checkbox" checked={isCategoryExclusive(category)} oninput={(v) => {editCategory(category, v.currentTarget.checked)}}>
        </label>
        <label class="category-label">
            Icon:
            <input
                type="text"
                value={getCategoryIcon(category) ?? getRandomIcon()}
                list="tag-dialog-icons-list"
                oninput={(v) => editCategoryIcon(category, v.currentTarget.value)}
            />
        </label>
    {/if}
    {#each tags.filter((tag) => tag.name.startsWith(category + ":")) as tag (tag.name)}
        {@const entries = getTagLibraryEntries(tag.name)}
        <div class="tag-entry">
            <!-- force refresh when edited tag value changes -->
            <div class="meta">
                {#key editedTag}
                    <Tag {tag} size="normal" shrinkable={false} />
                {/key}
                <span class="tracks-extra">
                    <span class="tracks-info"><strong>{entries.length}</strong> tracks</span>
                    <span class="tracks-info">~ {hourMinutesLetters(entries.reduce<number>((acc, e) => {
                        acc += e.metadata?.duration ?? 150;
                        return acc;
                    }, 0))}</span>
                </span>
            </div>
            <div class="tag-actions">
                <IconButton onClick={() => {
                    navigateTo("tag", tag.name);
                }}>
                    <ListVideo />
                </IconButton>
                <IconButton
                    onClick={() => {
                        // global search ISSUE_TAG_SPREAD_OPERATOR
                        editedTag = { ...tag };
                        potentialNewTagNameForTest = tag.name;
                        dialogMode = "edit";
                        dialog.showModal();
                    }}
                >
                    <Pencil />
                </IconButton>
                <IconButton
                    onClick={async () => {
                        // In Tauri, native box functions are asynchronous (return a Promise):
                        // https://github.com/tauri-apps/tauri/issues/12576
                        if (
                            await confirm(
                                `Are you sure you want to delete the tag "${tag.name}"? This action cannot be undone.`
                            )
                        ) {
                            deleteTag(tag.name);
                        }
                    }}
                >
                    <Trash />
                </IconButton>
            </div>
        </div>
    {/each}
{/snippet}

<datalist id="tag-dialog-icons-list">
    {#each ICON_NAMES_KEBAB as iconName}
        <option value={iconName}></option>
    {/each}
</datalist>

<Modal
    bind:dialog
    title={dialogMode === "add"
        ? "Add Tag"
        : editedTag
          ? `Edit Tag: ${editedTag.name}`
          : "Edit Tag"}
>
    <label class="modal-field">
        Name:
        <input class:error={!validTagName} id="tag-dialog-text" type="text" value={editedTag?.name ?? ""} oninput={(e) => potentialNewTagNameForTest = e.currentTarget.value} />
        {#if !validTagName}
            <span class="error">Invalid tag name. Must be lowercase letters with a colon ":" between the category and tag name.</span>
        {/if}
    </label>
    <label class="modal-field">
        Color:
        <input
            id="tag-dialog-color"
            type="color"
            value={editedTag?.colorHex ?? "#000000"}
        />
    </label>
    <label class="modal-field">
        Icon:
        <input
            id="tag-dialog-icon"
            type="text"
            value={editedTag?.lucideIcon ?? getRandomIcon()}
            list="tag-dialog-icons-list"
        />
        <IconPicker onPicked={(icon) => {if (editedTag) editedTag.lucideIcon = icon} } />
    </label>

    {#snippet buttons()}
        <Button
            variant="secondary"
            text="Cancel"
            onclick={() => {
                editedTag = null;
                potentialNewTagNameForTest = "";
                dialog.close();
            }}
        />
        <Button
            disabled={!validTagName}
            variant="primary"
            text="Save"
            onclick={() => {
                const oldName = editedTag?.name;
                const nameInput = document.getElementById(
                    "tag-dialog-text"
                ) as HTMLInputElement;
                const colorInput = document.getElementById(
                    "tag-dialog-color"
                ) as HTMLInputElement;
                const iconInput = document.getElementById(
                    "tag-dialog-icon"
                ) as HTMLInputElement;
                if (oldName !== undefined) {
                    const newTag: TagEntry = {
                        name: nameInput.value,
                        colorHex: colorInput.value,
                        lucideIcon: iconInput.value,
                    };
                    if (dialogMode === "add") {
                        addTag(newTag);
                    } else if (dialogMode === "edit") {
                        editTag(oldName, newTag);
                    }
                }
                editedTag = null;
                potentialNewTagNameForTest = "";
                dialog.close();
            }}
        />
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
        margin-top: 1rem;
        margin-left: 1rem;
        flex: 0 0 auto;
        margin-bottom: 1rem;
    }

    div.category-header {
        padding-top: 0.25rem;
        padding-bottom: 0.25rem;
        padding-left: 1rem;
        text-transform: capitalize;
        border-top: 2px solid var(--text-darker-4);
        background-color: var(--background-lighter-2);

        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
    }

    label.category-label {
        display: inline-flex;
        margin: 0.25rem 1rem;
        align-items: center;
        gap: 0.25rem;

        & input[type="checkbox"] {
            width: 1rem;
            height: 1rem;
        }
    }

    div.tag-entry {
        padding: 0.25em;
        display: flex;
        flex-direction: row;
        flex-wrap: nowrap;
        gap: 0.5em;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid var(--background-lighter-2);
    }
    div.tag-entry:nth-child(odd) {
        background-color: var(--background-lighter-1);
    }

    div.meta {
        display: flex;
        align-items: center;
    }
    span.tracks-extra {
        display: inline-flex;
    }
    span.tracks-info {
        margin-left: 1em;
        font-size: 0.9rem;
        color: var(--text-darker-4);
    }

    div.tag-actions {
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

    input.error {
        border: 2px solid var(--error);
    }
    span.error {
        color: oklch(from var(--error) calc(l + 0.1) c h);
    }

    @media screen and (width < 420px) {
        div.meta {
            flex: 1 1 auto;
            justify-content: space-between;
        }
        span.tracks-extra {
            flex-direction: column;
            align-items: flex-end;

            & > * {
                flex: 0 0 auto;
                text-wrap: nowrap;
            }
        }
    }
</style>
