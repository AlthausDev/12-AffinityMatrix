export interface CategoryMenuPlacement {
  readonly above: boolean;
  readonly left: number;
  readonly width: number;
  readonly maxHeight: number;
}

/** Keep the floating list anchored to its card and within the available viewport. */
export function placeCategoryMenu(
  anchor: Pick<DOMRect, 'left' | 'top' | 'bottom' | 'width'>,
  viewportWidth: number,
  viewportHeight: number,
): CategoryMenuPlacement {
  const edge = 12;
  const gap = 6;
  const width = Math.max(0, Math.min(Math.max(anchor.width, 340), viewportWidth - edge * 2));
  // A wider menu on the right half extends inward, rather than outside the grid.
  const preferredLeft = anchor.left + anchor.width / 2 > viewportWidth / 2
    ? anchor.left + anchor.width - width : anchor.left;
  const left = Math.max(edge, Math.min(preferredLeft, viewportWidth - edge - width)) - anchor.left;
  const below = Math.max(0, viewportHeight - anchor.bottom - edge - gap);
  const above = Math.max(0, anchor.top - edge - gap);
  const opensAbove = below < 440 && above > below;
  return { above: opensAbove, left, width, maxHeight: opensAbove ? above : below };
}
