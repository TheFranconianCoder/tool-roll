const FOCUSABLE_SELECTOR = [
    'a[href]',
    'area[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    'iframe',
    'object',
    'embed',
    '[contenteditable]:not([contenteditable="false"])',
    '[tabindex]:not([tabindex="-1"])',
].join(',');

function isVisible(element: HTMLElement): boolean {
    if (element.hidden || element.closest('[hidden], [inert]')) return false;
    const style = window.getComputedStyle(element);

    return (
        style.display !== 'none' &&
        style.visibility !== 'hidden' &&
        element.getClientRects().length > 0
    );
}

function focusableElements(container: HTMLElement): HTMLElement[] {
    return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        element => element.tabIndex >= 0 && element.matches(':not(:disabled)') && isVisible(element)
    );
}

function topmostModal(): HTMLElement | null {
    const dialogs = document.querySelectorAll<HTMLElement>('[role="dialog"][aria-modal="true"]');
    for (let index = dialogs.length - 1; index >= 0; index -= 1) {
        if (isVisible(dialogs[index])) return dialogs[index];
    }

    return null;
}

/**
 * Keeps Tab and Shift+Tab inside the topmost open modal panel. It works from
 * the initial focus on the panel itself, skips hidden or disabled controls and
 * leaves nested or sibling dialogs to the topmost visible modal.
 */
export function trapModalFocus(container: HTMLElement, event: KeyboardEvent): void {
    if (event.key !== 'Tab' || event.defaultPrevented) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (topmostModal() !== container) return;

    const focusable = focusableElements(container);
    if (focusable.length === 0) {
        event.preventDefault();
        if (document.activeElement !== container) container.focus();

        return;
    }
    const active = document.activeElement;
    const activeIndex = active instanceof HTMLElement ? focusable.indexOf(active) : -1;
    const nextIndex =
        activeIndex === -1
            ? event.shiftKey
                ? focusable.length - 1
                : 0
            : (activeIndex + (event.shiftKey ? -1 : 1) + focusable.length) % focusable.length;
    event.preventDefault();
    focusable[nextIndex].focus();
}
