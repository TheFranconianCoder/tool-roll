<script lang="ts">
    import { icons, type IconName } from '../icons';

    interface Props {
        name: IconName;
        size?: number;
        strokeWidth?: number;
        class?: string;
    }

    let { name, size = 16, strokeWidth = 1.8, class: className = '' }: Props = $props();
</script>

<svg
    class="tr-icon {className}"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width={strokeWidth}
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
>
    {@html icons[name]}
</svg>

<style>
    .tr-icon {
        display: block;
        flex: none;
        shape-rendering: geometricPrecision;
    }
</style>
