<script lang="ts">
    import { fromKebabToPascalCase } from "$lib/string";
    import { getTag } from "$lib/user_data.svelte";
    import LucideIcon from "../atoms/LucideIcon.svelte";
    import TagOptions from "../atoms/TagOptions.svelte";

    /*
    Copyright (c) 2025 Charly Schmidt aka Picorims (picorims.contact@gmail.com), all rights reserved.
    
    This Source Code Form is subject to the terms of the Mozilla Public
    License, v. 2.0. If a copy of the MPL was not distributed with this
    file, You can obtain one at https://mozilla.org/MPL/2.0/.
    */

    interface Props {
        label: string;
        defaultValue: string;
        nullable?: boolean;
        onchange?: (value: string) => void;
    }

    let {label, nullable = false, defaultValue, onchange = () => {}}: Props = $props();
    let value = $state(defaultValue);

    function onValueChange(v: string) {
        value = v;
        onchange(v);
    }
</script>

<label
    >{label}:
    <select {defaultValue} onchange={(e) => onValueChange(e.currentTarget.value)}>
        {#if nullable}
            <option value="">--none--</option>
        {/if}
        <TagOptions />
    </select>
    <LucideIcon name={fromKebabToPascalCase(getTag(value)?.lucideIcon ?? "")} class="tag-categ-icon" style={`--color: ${getTag(value)?.colorHex ?? ""}`} />
</label>

<style>
    label {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
    }
    label :global(svg.tag-categ-icon) {
        stroke: var(--color, var(--text-darker-6));
    }
</style>