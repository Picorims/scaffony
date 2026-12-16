<script lang="ts">
	/*
    Copyright (c) 2025 Charly Schmidt aka Picorims (picorims.contact@gmail.com), all rights reserved.
    
    This Source Code Form is subject to the terms of the Mozilla Public
    License, v. 2.0. If a copy of the MPL was not distributed with this
    file, You can obtain one at https://mozilla.org/MPL/2.0/.
    */
	import { onMount, type Snippet } from 'svelte';

	interface Props {
		title?: string;
		children?: Snippet;
		buttons?: Snippet;
		/**
		 * Use bind:dialog to get the dialog element reference.
		 */
		dialog: HTMLDialogElement;
		stickyButtons?: boolean;
		onOpen?: () => void;
	}

	let {
		title = 'Default Title',
		children,
		buttons,
		dialog = $bindable(),
		stickyButtons = false,
		onOpen = () => {},
	}: Props = $props();

	let renderChildren = $state(false);

	function onToggle() {
		renderChildren = dialog.open;
		if (dialog.open) {
			onOpen();
		}
	}

	onMount(() => {
		dialog.addEventListener('toggle', onToggle);
		return () => {
			dialog.removeEventListener('toggle', onToggle);
		};
	});
</script>

<dialog bind:this={dialog} class="modal">
	<h2 class="title">{title}</h2>

	{#if renderChildren}
		{@render children?.()}
	{/if}

	<div class="buttons-container" class:sticky={stickyButtons}>
		{@render buttons?.()}
	</div>
</dialog>

<style>
	dialog.modal::backdrop {
		background-color: rgba(0, 0, 0, 0.5);
		transition: background-color 0.25s ease;
	}

	@starting-style {
		dialog.modal::backdrop {
			background-color: rgba(0, 0, 0, 0);
		}
	}

	dialog.modal {
		position: fixed;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		padding: 1rem;
		margin: 0;
		min-width: 300px;
		max-height: 90vh;
		overflow-y: auto;
		color: var(--text);
        background-color: var(--background);
		border: none;
        border-radius: 4px;

		&:has(.sticky) {
			padding-bottom: 0;
		}
	}

	.title {
		text-align: center;
	}

	.buttons-container {
		width: 100%;
		display: flex;
		justify-content: center;
		margin-top: 1rem;
        gap: 0.5rem;

		&.sticky {
			padding-bottom: 1rem;
			margin-top: 2rem;
			position: sticky;
			bottom: -0.1rem;
			background-color: var(--background);
			box-shadow: 0 1rem 1rem 2rem var(--background);
		}
	}

	@media screen and (width < 620px) {
		dialog.modal {
			padding: 0.5rem 0.25rem;
			min-width: 95vw;
		}
	}
</style>
