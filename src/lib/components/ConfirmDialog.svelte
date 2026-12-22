<script lang="ts">
    import type { Snippet } from 'svelte';

    import Button from './Button.svelte';
    import Dialog from './Dialog.svelte';

    interface Props {
        open: boolean;
        title: string;
        message?: string;
        confirmLabel?: string;
        cancelLabel?: string;
        tone?: 'danger' | 'primary';
        loading?: boolean;
        onConfirm: () => void;
        onClose: () => void;
        children?: Snippet;
    }

    let {
        open,
        title,
        message,
        confirmLabel = 'Confirm',
        cancelLabel = 'Cancel',
        tone = 'danger',
        loading = false,
        onConfirm,
        onClose,
        children,
    }: Props = $props();
</script>

<Dialog {open} {title} {onClose} width="420px">
    {#snippet footer()}
        <Button variant="ghost" onclick={onClose}>{cancelLabel}</Button>
        <Button variant={tone} loading={loading} onclick={onConfirm}>{confirmLabel}</Button>
    {/snippet}
    {#if children}{@render children()}{:else if message}<p class="tr-confirm-message">{message}</p>{/if}
</Dialog>

<style>
    .tr-confirm-message {
        margin: 0;
        color: var(--tr-ink-2);
        line-height: 1.6;
    }
</style>
