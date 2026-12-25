export interface LayerPosition {
    left: number;
    width: number | null;
    placement: 'top' | 'bottom';
    offset: number;
    maxHeight: number;
}

export interface LayerOptions {
    align?: 'start' | 'end' | 'center';
    matchWidth?: boolean;
    width?: number;
    minWidth?: number;
    gap?: number;
    margin?: number;
    maxHeight?: number;
    /** Measured natural height of the layer, used to prefer below when it actually fits. */
    contentHeight?: number;
    viewportWidth?: number;
    viewportHeight?: number;
}

/**
 * Position a fixed layer against an anchor rectangle, flipping above the anchor when
 * there is not enough room below. Shared by Popover, SelectMenu and anchored menus.
 */
export function computeLayerPosition(anchor: DOMRect, options: LayerOptions = {}): LayerPosition {
    const vw = options.viewportWidth ?? window.innerWidth;
    const vh = options.viewportHeight ?? window.innerHeight;
    const gap = options.gap ?? 4;
    const margin = options.margin ?? 8;
    const align = options.align ?? 'start';
    const maxHeightOption = options.maxHeight ?? 320;

    const requestedWidth =
        options.width ?? (options.matchWidth ? Math.max(anchor.width, options.minWidth ?? 0) : null);
    const usableWidth = Math.max(80, vw - margin * 2);
    const width = requestedWidth != null ? Math.min(Math.max(requestedWidth, options.minWidth ?? 0), usableWidth) : null;

    let left = anchor.left;
    if (align === 'end') left = anchor.right - (width ?? anchor.width);
    else if (align === 'center') left = anchor.left + anchor.width / 2 - (width ?? anchor.width) / 2;
    if (width != null) left = Math.max(margin, Math.min(left, vw - width - margin));
    else left = Math.max(margin, Math.min(left, vw - margin - 200));

    const spaceBelow = vh - anchor.bottom - gap - margin;
    const spaceAbove = anchor.top - gap - margin;
    const preferredHeight = Math.max(
        80,
        Math.min(maxHeightOption, options.contentHeight ?? maxHeightOption)
    );
    const fitsBelow = spaceBelow >= preferredHeight;
    const fitsAbove = spaceAbove >= preferredHeight;
    const placement: 'top' | 'bottom' = fitsBelow
        ? 'bottom'
        : fitsAbove || spaceAbove > spaceBelow
          ? 'top'
          : 'bottom';
    const available = Math.max(80, placement === 'bottom' ? spaceBelow : spaceAbove);

    return {
        left,
        width,
        placement,
        offset: placement === 'bottom' ? anchor.bottom + gap : vh - anchor.top + gap,
        maxHeight: Math.max(80, Math.min(maxHeightOption, available)),
    };
}
