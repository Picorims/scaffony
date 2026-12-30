/*
Copyright (c) 2025 Charly Schmidt aka Picorims (picorims.contact@gmail.com), all rights reserved.

This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/

import { requestPlay, setWaitList } from "./playback";
import { getConfig, getFilteredEntries, getPlaylist, type LibraryEntry } from "./user_data.svelte";

let running = $state(false);
let lastJson = $state({
    time: -1,
    music: "",
    gameMode: null,
    biome: null,
    isRaining: false,
    isThundering: false,
});
let timeout = $state(-1);

const soundEventToMcLink: Record<string, string> = {
    "music.menu": "mc_link:menu",
    "music.end": "mc_link:the_end",
    "music.credits": "mc_link:credits",
    "music.dragon": "mc_link:dragon",
    "music.nether.basalt_deltas": "mc_link:basalt_deltas",
    "music.nether.crimson_forest": "mc_link:crimson_forest",
    "music.nether.nether_wastes": "mc_link:nether_wastes",
    "music.nether.soul_sand_valley": "mc_link:soul_sand_valley",
    "music.nether.warped_forest": "mc_link:warped_forest",    
    "music.underwater": "mc_link:underwater",
    "music.creative": "mc_link:creative",
    "music.overworld.underwater": "mc_link:underwater",
    "music.overworld.desert": "mc_link:desert",
    "music.overworld.sparse_jungle": "mc_link:sparse_jungle",
    "music.overworld.jungle": "mc_link:jungle",
    "music.overworld.bamboo_jungle": "mc_link:bamboo_jungle",
    "music.overworld.swamp": "mc_link:swamp",
    "music.overworld.cherry_grove": "mc_link:cherry_grove",
    "music.overworld.forest": "mc_link:forest",
    "music.overworld.flower_forest": "mc_link:flower_forest",
    "music.overworld.old_growth_taiga": "mc_link:old_growth_taiga",
    "music.overworld.badlands": "mc_link:badlands",
    "music.overworld.frozen_peaks": "mc_link:frozen_peaks",
    "music.overworld.grove": "mc_link:grove",
    "music.overworld.jagged_peaks": "mc_link:jagged_peaks",
    "music.overworld.meadow": "mc_link:meadow",
    "music.overworld.snowy_slopes": "mc_link:snowy_slopes",
    "music.overworld.stony_peaks": "mc_link:stony_peaks",
    "music.overworld.lush_cave": "mc_link:lush_cave",
    "music.overworld.deep_dark": "mc_link:deep_dark",
    "music.overworld.dripstone_caves": "mc_link:dripstone_caves",
}

export function MCLinkRunning() {
    return running;
}

export function toggleMCLinkRunning() {
    running = !running;
    if (running) {
        playNext();
    } else {
        clearTimeout(timeout);
    }
}

async function playNext() {
    const onFail = () => {
        console.warn("Failed to fetch next MC track. Stopping.");
        running = false;
    }

    const response = await fetch("http://localhost:9953/music");
    if (response.status !== 200) {
        onFail();
        return;
    }
    const text = await response.text();
    if (text === "") {
        onFail();
        return;
    }
    const json = JSON.parse(text);
    lastJson = json;
    console.log(json);

    const eventPlaylistName = getConfig().mcLink.playlistBindings[soundEventToMcLink[json.music]];
    const eventPlaylist = getPlaylist(eventPlaylistName);
    let timePlaylist = null;
    if (json.time !== -1) {
        if (json.time >= 23000 || json.time <= 2000) {
            timePlaylist = getPlaylist(getConfig().mcLink.playlistBindings["mc_link:morning"]);
        } else if (json.time >= 2000 || json.time <= 10000) {
            timePlaylist = getPlaylist(getConfig().mcLink.playlistBindings["mc_link:day"]);
        } else if (json.time >= 10000 || json.time <= 13000) {
            timePlaylist = getPlaylist(getConfig().mcLink.playlistBindings["mc_link:evening"]);
        } else if (json.time >= 13000 || json.time <= 23000) {
            timePlaylist = getPlaylist(getConfig().mcLink.playlistBindings["mc_link:night"]);
        }
    }
    let weatherPlaylist = null;
    if (json.isThundering) {
        weatherPlaylist = getPlaylist(getConfig().mcLink.playlistBindings["mc_link:thunder"]);
    } else if (json.isRaining) {
        weatherPlaylist = getPlaylist(getConfig().mcLink.playlistBindings["mc_link:rain"]);
    }
    const overworldPlaylist = getPlaylist(getConfig().mcLink.playlistBindings["mc_link:overworld"]);

    // stop when the first filter returns something. Keep trying otherwise.
    let entries: LibraryEntry[] = [];
    if (weatherPlaylist !== null && timePlaylist !== null && eventPlaylist !== null) {
        entries = getFilteredEntries(getConfig().library, [{
            type: "all",
            children: [
                {
                    type: "includes_playlist",
                    playlist: weatherPlaylist.name,
                },
                {
                    type: "includes_playlist",
                    playlist: timePlaylist.name,
                },
                {
                    type: "includes_playlist",
                    playlist: eventPlaylist.name,
                },
            ]
        }]);

        if (entries.length > 0) {
            console.log(`Picking MC music from weather + time + event ${json.music}`);
            pickAndScheduleNext(entries, json.music);
            return;
        }
    }

    if (weatherPlaylist !== null && eventPlaylist !== null) {
        entries = getFilteredEntries(getConfig().library, [{
            type: "all",
            children: [
                {
                    type: "includes_playlist",
                    playlist: weatherPlaylist.name,
                },
                {
                    type: "includes_playlist",
                    playlist: eventPlaylist.name,
                },
            ]
        }]);

        if (entries.length > 0) {
            console.log(`Picking MC music from weather + event ${json.music}`);
            pickAndScheduleNext(entries, json.music);
            return;
        }
    }

    if (timePlaylist !== null && eventPlaylist !== null) {
        entries = getFilteredEntries(getConfig().library, [{
            type: "all",
            children: [
                {
                    type: "includes_playlist",
                    playlist: timePlaylist.name,
                },
                {
                    type: "includes_playlist",
                    playlist: eventPlaylist.name,
                },
            ]
        }]);

        if (entries.length > 0) {
            console.log(`Picking MC music from time + event ${json.music}`);
            pickAndScheduleNext(entries, json.music);
            return;
        }
    }

    if (eventPlaylist !== null) {
        entries = getFilteredEntries(getConfig().library, [{
            type: "all",
            children: [
                {
                    type: "includes_playlist",
                    playlist: eventPlaylist.name,
                },
            ]
        }]);

        if (entries.length > 0) {
            console.log(`Picking MC music from event ${json.music}`);
            pickAndScheduleNext(entries, json.music);
            return;
        }
    }

    if (json.music.startsWith("music.overworld") && overworldPlaylist !== null && timePlaylist !== null && weatherPlaylist !== null) {
        entries = getFilteredEntries(getConfig().library, [{
            type: "all",
            children: [
                {
                    type: "includes_playlist",
                    playlist: timePlaylist.name,
                },
                {
                    type: "includes_playlist",
                    playlist: weatherPlaylist.name,
                },
                {
                    type: "includes_playlist",
                    playlist: overworldPlaylist.name,
                },
            ]
        }]);

        if (entries.length > 0) {
            console.log("Picking MC music from weather + time + overworld");
            pickAndScheduleNext(entries, json.music);
            return;
        }
    }

    if (json.music.startsWith("music.overworld") && overworldPlaylist !== null && weatherPlaylist !== null) {
        entries = getFilteredEntries(getConfig().library, [{
            type: "all",
            children: [
                {
                    type: "includes_playlist",
                    playlist: weatherPlaylist.name,
                },
                {
                    type: "includes_playlist",
                    playlist: overworldPlaylist.name,
                },
            ]
        }]);

        if (entries.length > 0) {
            console.log("Picking MC music from weather + overworld");
            pickAndScheduleNext(entries, json.music);
            return;
        }
    }

    if (json.music.startsWith("music.overworld") && overworldPlaylist !== null && timePlaylist !== null) {
        entries = getFilteredEntries(getConfig().library, [{
            type: "all",
            children: [
                {
                    type: "includes_playlist",
                    playlist: timePlaylist.name,
                },
                {
                    type: "includes_playlist",
                    playlist: overworldPlaylist.name,
                },
            ]
        }]);

        if (entries.length > 0) {
            console.log("Picking MC music from time + overworld");
            pickAndScheduleNext(entries, json.music);
            return;
        }
    }

    console.log("No suitable MC music found for status: " + text);
    timeout = setTimeout(playNext, 30);
}

function pickAndScheduleNext(entries: LibraryEntry[], musicEvent: string) {
    let random = Math.floor(Math.random() * entries.length);
    if (random < 0) {
        random = 0;
    }
    if (random > entries.length - 1) {
        random = entries.length - 1;
    }
    setWaitList([entries[random]]);
    requestPlay();
    const delay = musicEvent === "music.menu" ? getConfig().mcLink.menuDelayS : getConfig().mcLink.worldDelayS;
    timeout = setTimeout(playNext, (entries[random].metadata?.duration ?? 150) + delay);
}