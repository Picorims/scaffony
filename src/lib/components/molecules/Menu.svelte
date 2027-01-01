<script lang="ts">
    import { ChartNoAxesCombined, Copy, Home, House, Icon, LibraryBig, ListMusic, ListOrdered, PanelTopDashed, ScrollText, Shapes, Tags } from "@lucide/svelte";
    import MenuEntry from "../atoms/MenuEntry.svelte";
    import type { PageType } from "./Page.svelte";
    import { appState, navigateTo } from "$lib/app_state.svelte";
    import { platform } from "@tauri-apps/plugin-os";

    interface IProps {
        onnavigate?: (page: PageType) => void;
    }

    const { onnavigate = () => {} }: IProps = $props();

    function navigateToPage(p: PageType) {
        if (platform() === "android") {
            appState.menuVisible = false;
        }
        navigateTo(p, null);
        onnavigate(p);
    }

    /*
    Copyright (c) 2025 Charly Schmidt aka Picorims (picorims.contact@gmail.com), all rights reserved.
    
    This Source Code Form is subject to the terms of the Mozilla Public
    License, v. 2.0. If a copy of the MPL was not distributed with this
    file, You can obtain one at https://mozilla.org/MPL/2.0/.
    */
    const entries: Array<{ text: string; Icon: typeof Icon; page: PageType }> = [
        { text: "Home", Icon: House, page: "home" },
        { text: "Library", Icon: LibraryBig, page: "library" },
        { text: "Playlists", Icon: ListMusic, page: "playlists" },
        { text: "Tags", Icon: Tags, page: "tags" },
        { text: "Siblings", Icon: Copy, page: "siblings" },
        { text: "Classify", Icon: Shapes, page: "classify" },
        { text: "Wait List", Icon: ListOrdered, page: "waitlist" },
        { text: "Stats", Icon: ChartNoAxesCombined, page: "stats" },
        { text: "Logs", Icon: ScrollText, page: "logs" },
    ];
    if (platform() !== "android") {
        entries.push({text: "MC Link", Icon: PanelTopDashed, page: "mc_link"});
    }
</script>

<nav class:hidden = {!appState.menuVisible}>
    {#each entries as entry}
        <MenuEntry
            text={entry.text}
            Icon={entry.Icon}
            active={appState.activePage === entry.page}
            onclick={() => {navigateToPage(entry.page);}}
        />
    {/each}
</nav>

<style>
    nav {
        --width: var(--menu-width);
        position: relative;
        width: var(--width);
        min-width: min-content;
        padding-top: 0.5rem;
        height: 100%;
        display: flex;
        flex-direction: column;
        background-color: var(--background-lighter-1);
        box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
        transition: 0.5s var(--menu-bezier);
        transition-behavior: allow-discrete;
        overflow-y: auto;

        &.hidden {
            margin-left: calc(-1 * var(--width));
        }
        &::after {
            --gap-size: 2rem;
            content: "";
            position: absolute;
            width: var(--gap-size);
            height: 100%;
            background-color: var(--background-lighter-1);
            left: calc(-1 * var(--gap-size));
            top: 0;
        }

    }
    @media screen and (width < 420px) {
        nav {
            position: absolute;
            z-index: 5;
        }
    }

</style>
