const DISMISS_EVENT = 'tr:dismiss-tooltips';

/**
 * Ask every mounted Tooltip to hide and ignore pointer hover until the pointer
 * moves again. Dialog and Drawer call this when they open or close so a click
 * on a tooltip-wrapped trigger never leaves the hint floating above the modal
 * or reappearing when the overlay unmounts under a stationary pointer.
 */
export function dismissTooltips(): void {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new Event(DISMISS_EVENT));
}

export function onDismissTooltips(handler: () => void): () => void {
    if (typeof window === 'undefined') return () => {};
    const listener = (): void => handler();
    window.addEventListener(DISMISS_EVENT, listener);
    return () => window.removeEventListener(DISMISS_EVENT, listener);
}
