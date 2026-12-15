<script lang="ts">
    import { fromKebabToPascalCase } from "$lib/string";
    import { getActiveTagKeysWithCategorySeparators, getCategoryIcon, getTag, getTagCategory, type LibraryEntry } from "$lib/user_data.svelte";
    import { platform } from "@tauri-apps/plugin-os";
    import LucideIcon from "../atoms/LucideIcon.svelte";
    import ScrollingSpan from "../atoms/ScrollingSpan.svelte";
    import Tag from "../atoms/Tag.svelte";

    /*
    Copyright (c) 2025 Charly Schmidt aka Picorims (picorims.contact@gmail.com), all rights reserved.
    
    This Source Code Form is subject to the terms of the Mozilla Public
    License, v. 2.0. If a copy of the MPL was not distributed with this
    file, You can obtain one at https://mozilla.org/MPL/2.0/.
    */
    interface Props {
        entry: LibraryEntry
    }

    let {entry}: Props = $props();
    let baseTagKeys = $derived(getActiveTagKeysWithCategorySeparators(entry));
    let tagKeys = $derived.by(() => {
        const tagKeys = baseTagKeys;
        if (isAndroid) {
            return tagKeys.slice(0, 8);
        } else {
            return tagKeys;
        }
    });
    const isAndroid = platform() === "android";

    function tagToCategoryToIcon(tag: string) {
        return fromKebabToPascalCase(getCategoryIcon(getTagCategory(tag)));
    }
</script>

{#each tagKeys as tagName, index}
    {#if index === 0}
        <span class="category-icon">
            <LucideIcon name={tagToCategoryToIcon(tagName)} />
        </span>
    {/if}
    {#if tagName !== " " && entry.tags[tagName] === true}
        {@const tagEntry = getTag(tagName)}
        {#if tagEntry !== null}
            <Tag tag={tagEntry} size="normal" shrinkable forceShrink className={"tag-overlap"} />
        {/if}
    {:else if tagName === " "}
        <span class="tag-category-spacing"></span>
        {#if index + 1 < tagKeys.length}
            <span class="category-icon">
                <LucideIcon name={tagToCategoryToIcon(tagKeys[index + 1])} />
            </span>
        {/if}
    {/if}
    {#if index === tagKeys.length - 1 && tagKeys.length < baseTagKeys.length}
        <span>...</span>
    {/if}
{/each}

<style>
    :global(.tag-overlap) {
        margin-left: -0.75rem !important;
    }
    span.category-icon > :global(svg) {
        height: 1.2rem;
        margin-right: 0.25em;
        /* HACK so category and tag icons are aligned */
        transform: translate(0, 0.1em);
        opacity: 0.5;
    }
    span.tag-category-spacing {
        position: relative;
        display: inline-block;
        width: 0.5rem;
        height: 1rem;

        &::after {
            content: "";
            position: absolute;
            top: 0;
            left: 0.3rem;
            width: 0;
            height: 100%;
            border-right: 1px solid var(--background-lighter-5);
        }
    }

    @media screen and (width <= 600px) {
        span.category-icon > :global(svg) {
            margin-right: 0rem;
        }
        span.tag-category-spacing {
            width: 0;

            &::after {
                left: 0;
            }
        }
        :global(.tag-overlap) {
            margin-left: -0.75rem !important;
        }
    }
</style>