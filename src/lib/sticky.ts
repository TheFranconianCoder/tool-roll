/** Adds `is-stuck` while content scrolls behind a sticky header. */
export function stickyFade(node: HTMLElement): () => void {
    function findScrollParent(start: HTMLElement): HTMLElement | null {
        let parent = start.parentElement;
        while (parent) {
            const style = window.getComputedStyle(parent);
            if (/(auto|scroll|overlay)/.test(style.overflowY)) return parent;
            parent = parent.parentElement;
        }
        return null;
    }

    const scrollParent = findScrollParent(node);
    if (!scrollParent) return () => {};

    let frame = 0;

    function update(): void {
        frame = 0;
        const containerRect = scrollParent!.getBoundingClientRect();
        const containerPadding = Number.parseFloat(
            window.getComputedStyle(scrollParent!).paddingTop
        );
        const stickyTop = Number.parseFloat(window.getComputedStyle(node).top) || 0;
        const borderTop =
            Number.parseFloat(window.getComputedStyle(scrollParent!).borderTopWidth) || 0;
        const nodeRect = node.getBoundingClientRect();
        const pinnedTop =
            containerRect.top +
            borderTop +
            (Number.isNaN(containerPadding) ? 0 : containerPadding) +
            stickyTop;
        // Only fade while actually pinned: once the sticky header is pushed away
        // by following content (its top moves above the pin line), drop the fade.
        const stuck = scrollParent!.scrollTop > 0 && Math.abs(nodeRect.top - pinnedTop) <= 0.5;
        node.classList.toggle('is-stuck', stuck);
    }

    function schedule(): void {
        if (frame) return;
        frame = window.requestAnimationFrame(update);
    }

    scrollParent.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();

    return () => {
        scrollParent.removeEventListener('scroll', schedule);
        window.removeEventListener('resize', schedule);
        if (frame) window.cancelAnimationFrame(frame);
    };
}
