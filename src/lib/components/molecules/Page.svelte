<script module lang="ts">
    /*
    Copyright (c) 2025 Charly Schmidt aka Picorims (picorims.contact@gmail.com), all rights reserved.
    
    This Source Code Form is subject to the terms of the Mozilla Public
    License, v. 2.0. If a copy of the MPL was not distributed with this
    file, You can obtain one at https://mozilla.org/MPL/2.0/.
    */
    
    export type PageType = "library" | "playlists" | "tags" | "classify" | "tag" | "playlist" | "waitlist" | "stats" | "logs" | "home" | "mc_link" | "siblings";
</script>

<script lang="ts">
    import { appState } from "$lib/app_state.svelte";

    import ClassifyPage from "../pages/ClassifyPage.svelte";
    import HomePage from "../pages/HomePage.svelte";

    import LibraryPage from "../pages/LibraryPage.svelte";
    import LogsPage from "../pages/LogsPage.svelte";
    import MCLinkPage from "../pages/MCLinkPage.svelte";
    import PlaylistsPage from "../pages/PlaylistsPage.svelte";
    import SiblingsPage from "../pages/SiblingsPage.svelte";
    import StatsPage from "../pages/StatsPage.svelte";
    import TagPlaylistPage from "../pages/TagPlaylistPage.svelte";
    import TagsPage from "../pages/TagsPage.svelte";
    import WaitListPage from "../pages/WaitListPage.svelte";

    interface IProps {
        activePage: PageType;
        subPage: string | null;
    }
    const { activePage, subPage }: IProps = $props();
</script>

<div class="page" class:with-menu={appState.menuVisible}>
    {#if activePage === "home"}
        <HomePage />
    {:else if activePage === "library"}
        <LibraryPage />
    {:else if activePage === "playlists"}
        <PlaylistsPage />
    {:else if activePage === "tags"}
        <TagsPage />
    {:else if activePage === "classify"}
        <ClassifyPage />
    {:else if activePage === "tag" }
        <TagPlaylistPage type="tag" name={subPage ?? "Unknown Tag"} />
    {:else if activePage === "playlist" }
        <TagPlaylistPage type="playlist" name={subPage ?? "Unknown Playlist"} />
    {:else if activePage === "siblings" }
        <SiblingsPage />
    {:else if activePage === "waitlist" }
        <WaitListPage />
    {:else if activePage === "stats" }
        <StatsPage />
    {:else if activePage === "logs" }
        <LogsPage />
    {:else if activePage === "mc_link" }
        <MCLinkPage />
    {/if}
</div>

<style>
    div.page {
        flex: 1;
        width: 100%;
        max-width: 100%;
        height: 100%;

        transition: 0.5s var(--menu-bezier);
        transition-property: max-width;

        @media screen and (width > 420px) {
            &.with-menu {
                max-width: calc(100% - var(--menu-width));
            }
        }
    }
</style>