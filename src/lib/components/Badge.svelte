<script lang="ts">
    import type { Snippet } from 'svelte';

    import type { BadgeTone } from '../types';

    interface Props {
        /**
         * Semantic meaning, never decoration: neutral = plain classification;
         * info = managed by an integration; success = healthy/complete;
         * warning = degraded/incomplete; danger = error or missing requirement;
         * accent = pending action or transition.
         */
        tone?: BadgeTone;
        /**
         * Use the monospace face only for literal technical identifiers or versions
         * (preserves case). Human-readable status/classification labels stay sans.
         */
        mono?: boolean;
        children: Snippet;
    }

    let { tone = 'neutral', mono = false, children }: Props = $props();
</script>

<span class={`tr-badge tr-badge--${tone} ${mono ? 'tr-badge--mono' : ''}`}>{@render children()}</span>

<style>
    .tr-badge {
        box-sizing: border-box;
        display: inline-block;
        height: 21px;
        padding: 0 6px;
        vertical-align: middle;
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius-sm);
        background: var(--tr-bg-muted);
        color: var(--tr-muted);
        font-family: inherit;
        font-size: 10px;
        font-weight: 550;
        letter-spacing: 0.035em;
        line-height: 1;
        text-align: center;
        text-transform: uppercase;
        white-space: nowrap;
        align-content: center;
        text-box-trim: trim-both;
        text-box-edge: cap alphabetic;
        text-rendering: geometricPrecision;
    }

    .tr-badge--accent {
        border-color: color-mix(in srgb, var(--tr-accent) 35%, var(--tr-line));
        background: var(--tr-accent-soft);
        color: var(--tr-accent);
    }

    .tr-badge--success {
        border-color: color-mix(in srgb, var(--tr-success) 35%, var(--tr-line));
        background: var(--tr-success-soft);
        color: var(--tr-success);
    }

    .tr-badge--warning {
        border-color: color-mix(in srgb, var(--tr-warning) 35%, var(--tr-line));
        background: var(--tr-warning-soft);
        color: var(--tr-warning);
    }

    .tr-badge--danger {
        border-color: color-mix(in srgb, var(--tr-danger) 35%, var(--tr-line));
        background: var(--tr-danger-soft);
        color: var(--tr-danger);
    }

    .tr-badge--info {
        border-color: color-mix(in srgb, var(--tr-info) 35%, var(--tr-line));
        background: var(--tr-info-soft);
        color: var(--tr-info);
    }

    .tr-badge--mono {
        font-family: var(--tr-font-mono);
        font-size: 10.5px;
        letter-spacing: 0.01em;
        text-transform: none;
    }
</style>
