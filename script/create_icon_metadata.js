/*
Copyright (c) 2025 Charly Schmidt aka Picorims (picorims.contact@gmail.com), all rights reserved.

This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/

import fs from "node:fs";
import path from "node:path"

const args = process.argv;
args.splice(0, 2);

if (args.length !== 1) {
    console.error("syntax: create_icon_metadata.js <directory>")
    process.exit(1);
}

const inPath = args[0];
if (!fs.existsSync(inPath)) {
    console.error(`${inPath} does not exist.`);
    process.exit(1);
}

if (!fs.statSync(inPath).isDirectory()) {
    console.error(`${inPath} is not a directory`);
    process.exit(1);
}

console.log("Scanning...");
const entries = fs.readdirSync(inPath).filter(n => n.endsWith(".json"));
const data = {};
let i = 0;
for (const entry of entries) {
    try {
        const text = fs.readFileSync(path.join(inPath, entry));
        const json = JSON.parse(text);
        const key = entry.replace(".json", "");
        if (json.deprecated) {
            continue;
        }
        data[key] = json;
        if (data[key].aliases) {
            delete data[key].aliases;
        }
    } catch (e) {
        console.error("Failed to process " + entry);
    }
    i++;
    if (i % 100 === 0) {
        console.log(`${i} icons processed.`);
    }
}

console.log("Writing to file...");
let dataStr = JSON.stringify(data, null, 4);
const interfaceStr = "{\"$schema\": string, contributors: string[], \"use-cases\": string[], tags: string[], categories: string[]}";
dataStr = `export const LUCIDE_DB: Record<string, ${interfaceStr}> = ${dataStr};\n`;
const outPath = "../src/lib/lucide_db.ts";
if (fs.existsSync(outPath)) {
    fs.rmSync(outPath);
}
fs.writeFileSync(outPath, dataStr, "utf-8");
console.log("Done.");