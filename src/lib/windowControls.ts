interface WindowControlsOverlayLike {
    visible: boolean;
    addEventListener(type: 'geometrychange', listener: () => void): void;
}

let tracking = false;

/**
 * Track whether the installed PWA shown with `window-controls-overlay` currently draws
 * the platform controls inside the window. The root `data-wco` flag lets `AppLayout`
 * turn its topbar into a draggable custom title bar only while the overlay is visible.
 */
export function trackWindowControls(): void {
    if (tracking || typeof document === 'undefined') return;
    tracking = true;
    const overlay = (
        navigator as Navigator & { windowControlsOverlay?: WindowControlsOverlayLike }
    ).windowControlsOverlay;

    if (!overlay) {
        document.documentElement.dataset.wco = '0';
        return;
    }

    const apply = (): void => {
        document.documentElement.dataset.wco = overlay.visible ? '1' : '0';
    };
    apply();
    overlay.addEventListener('geometrychange', apply);
}
