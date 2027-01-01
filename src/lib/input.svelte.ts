/**
 * Input capability and layout profile.
 *
 * Touch is an input capability, not a window width. The profile separates:
 * - primary input: coarse touch without hover (`touch`) or a hovering pointer
 * - any touch support: touch screens on otherwise pointer-driven devices
 * - device form factor: phone, tablet or desktop from primary input and the
 *   shortest screen side (never from the current window size)
 * - window size class: compact, medium or expanded from the current viewport
 *
 * The profile is published on the document root as `data-tr-input`,
 * `data-tr-touch`, `data-tr-hover`, `data-tr-form` and `data-tr-size`, so CSS
 * can switch layout and hit targets without coupling them to a breakpoint.
 */

export type InputPrimary = 'touch' | 'pointer';
export type InputFormFactor = 'phone' | 'tablet' | 'desktop';
export type WindowSizeClass = 'compact' | 'medium' | 'expanded';

export interface InputProfile {
    /** Primary pointing input: coarse touch without hover, or a hovering pointer. */
    primary: InputPrimary;
    /** True when any coarse pointer or touch digitizer is present. */
    touch: boolean;
    /** True when the primary input can hover with a fine pointer. */
    hover: boolean;
    /** Device class derived from primary input and screen size, not window width. */
    formFactor: InputFormFactor;
    /** Current viewport size class. */
    size: WindowSizeClass;
}

export type InputProfileOverride = Partial<InputProfile>;

const PHONE_MAX_SHORT_SIDE = 600;
const COMPACT_MAX_WIDTH = 600;
const MEDIUM_MAX_WIDTH = 840;

function defaultProfile(): InputProfile {
    return {
        primary: 'pointer',
        touch: false,
        hover: true,
        formFactor: 'desktop',
        size: 'expanded',
    };
}

/**
 * Phone-shaped user agents are only a tie-breaker for touch-primary devices
 * whose screen metrics can be unreliable (for example Android WebViews that
 * report physical pixels). A pointer desktop never reaches this check.
 */
function isPhoneUserAgent(): boolean {
    if (typeof navigator === 'undefined') return false;
    const uaData = (navigator as Navigator & { userAgentData?: { mobile?: boolean } }).userAgentData;
    if (typeof uaData?.mobile === 'boolean') return uaData.mobile;
    return /iPhone|iPod|Windows Phone|Android.*Mobile/i.test(navigator.userAgent);
}

export function detectInputProfile(): InputProfile {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return defaultProfile();
    }

    const coarsePrimary = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    const anyTouch =
        window.matchMedia('(any-pointer: coarse)').matches ||
        (typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 0);
    const hoverMedia = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const width = window.innerWidth;
    const screenWidth = window.screen?.width ?? width;
    const screenHeight = window.screen?.height ?? window.innerHeight;
    const shortSide = Math.min(screenWidth, screenHeight);
    const phoneUa = isPhoneUserAgent();

    // A phone keeps the touch profile even when the primary-pointer media
    // query is late or reports a mouse/stylus first: touch capability plus a
    // phone-sized screen or phone user agent is enough. A pointer-driven PC
    // with a small window or touchscreen never satisfies both.
    const touchCapable = coarsePrimary || anyTouch;
    const phoneDetected = touchCapable
        ? phoneUa || (coarsePrimary && shortSide < PHONE_MAX_SHORT_SIDE)
        : false;
    const formFactor: InputFormFactor = phoneDetected
        ? 'phone'
        : coarsePrimary && anyTouch
          ? 'tablet'
          : 'desktop';
    const touchPrimary = coarsePrimary || formFactor === 'phone';
    const size: WindowSizeClass =
        width < COMPACT_MAX_WIDTH ? 'compact' : width < MEDIUM_MAX_WIDTH ? 'medium' : 'expanded';

    return {
        primary: touchPrimary ? 'touch' : 'pointer',
        touch: touchCapable,
        hover: hoverMedia && !touchPrimary,
        formFactor,
        size,
    };
}

export const inputProfile = $state<InputProfile>(detectInputProfile());

let override: InputProfileOverride | null = null;
let tracking = false;
let mediaQueries: MediaQueryList[] = [];

function applyInputProfile(): void {
    const next: InputProfile = { ...detectInputProfile(), ...override };
    Object.assign(inputProfile, next);
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.dataset.trInput = next.primary;
    root.dataset.trTouch = next.touch ? '1' : '0';
    root.dataset.trHover = next.hover ? '1' : '0';
    root.dataset.trForm = next.formFactor;
    root.dataset.trSize = next.size;
}

/**
 * Start tracking input capabilities and viewport size on the document root.
 * Safe to call repeatedly: the first call owns the listeners and every call
 * re-applies the profile so shells can resync after mounting or returning from
 * the background.
 */
export function trackInputProfile(): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (!tracking) {
        tracking = true;
        mediaQueries = [
            window.matchMedia('(hover: none) and (pointer: coarse)'),
            window.matchMedia('(any-pointer: coarse)'),
            window.matchMedia('(hover: hover) and (pointer: fine)'),
        ];
        for (const query of mediaQueries) {
            query.addEventListener('change', applyInputProfile);
        }
        window.addEventListener('resize', applyInputProfile, { passive: true });
        window.addEventListener('orientationchange', applyInputProfile);
        window.addEventListener('pageshow', applyInputProfile);
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) applyInputProfile();
        });
        window.screen?.orientation?.addEventListener('change', applyInputProfile);
        // Mobile browsers can settle viewport and screen metrics after the
        // first layout; re-apply once the frame is painted so the shell never
        // waits for a manual refresh.
        window.setTimeout(applyInputProfile, 0);
        if (typeof requestAnimationFrame === 'function') {
            requestAnimationFrame(applyInputProfile);
        }
    }
    applyInputProfile();
}

/**
 * Force or clear parts of the profile for tests, demos and embedded previews.
 * The override is merged over the detected profile; pass `null` to restore
 * automatic detection. Callers forcing `primary: 'touch'` should also supply
 * `formFactor` and `hover` so the simulation stays coherent.
 */
export function setInputProfileOverride(next: InputProfileOverride | null = null): void {
    override = next;
    applyInputProfile();
}

/** Read the profile synchronously when a reactive subscription is not needed. */
export function getInputProfile(): InputProfile {
    return { ...inputProfile };
}

export function inputProfileLabel(profile: InputProfile = inputProfile): string {
    if (profile.primary === 'touch') {
        return profile.formFactor === 'tablet' ? 'Touch tablet' : 'Touch phone';
    }
    return profile.touch ? 'Pointer with touch' : 'Pointer desktop';
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    trackInputProfile();
}
