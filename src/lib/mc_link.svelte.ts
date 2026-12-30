/*
Copyright (c) 2025 Charly Schmidt aka Picorims (picorims.contact@gmail.com), all rights reserved.

This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/

let running = $state(false);

export function MCLinkRunning() {
    return running;
}

export function toggleMCLinkRunning() {
    running = !running;
    if (running) {
        playNext();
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
    console.log(json);
}