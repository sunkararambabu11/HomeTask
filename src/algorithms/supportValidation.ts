
import type { PlacedItem } from "../types/packing.types";


const MIN_SUPPORT_RATIO = 0.8;

interface Rectangle {
  x1: number;
  x2: number;
  y1: number;
  y2: number;
}

export function getSupportPercentage(
  candidate: PlacedItem,
  placedItems: PlacedItem[]
): number {
  // Items directly below the candidate
  const supportingItems = placedItems.filter(
    (item) =>
      item.position.z + item.height === candidate.position.z
  );

  if (candidate.position.z === 0) {
    return 100;
  }

  const base: Rectangle = {
    x1: candidate.position.x,
    x2: candidate.position.x + candidate.length,
    y1: candidate.position.y,
    y2: candidate.position.y + candidate.width,
  };

  const rectangles: Rectangle[] = supportingItems
    .map((item) => ({
      x1: Math.max(base.x1, item.position.x),
      x2: Math.min(base.x2, item.position.x + item.length),
      y1: Math.max(base.y1, item.position.y),
      y2: Math.min(base.y2, item.position.y + item.width),
    }))
    .filter(
      (rect) => rect.x2 > rect.x1 && rect.y2 > rect.y1
    );

  // Collect X coordinates for area calculation
  const xCoordinates = [
    ...new Set([
      base.x1,
      base.x2,
      ...rectangles.flatMap((rect) => [rect.x1, rect.x2]),
    ]),
  ].sort((a, b) => a - b);

  let supportedArea = 0;

  // Calculate union of support rectangles without double counting
  for (let i = 0; i < xCoordinates.length - 1; i++) {
    const x1 = xCoordinates[i];
    const x2 = xCoordinates[i + 1];

    const intervals = rectangles
      .filter((rect) => rect.x1 < x2 && rect.x2 > x1)
      .map((rect) => [rect.y1, rect.y2] as [number, number])
      .sort((a, b) => a[0] - b[0]);

    let coveredWidth = 0;
    let currentStart = -1;
    let currentEnd = -1;

    for (const [start, end] of intervals) {
      if (start > currentEnd) {
        coveredWidth += Math.max(0, currentEnd - currentStart);
        currentStart = start;
        currentEnd = end;
      } else {
        currentEnd = Math.max(currentEnd, end);
      }
    }

    coveredWidth += Math.max(0, currentEnd - currentStart);
    supportedArea += (x2 - x1) * coveredWidth;
  }

  const baseArea = candidate.length * candidate.width;

  return (supportedArea / baseArea) * 100;
}

export function hasEnoughSupport(
  candidate: PlacedItem,
  placedItems: PlacedItem[]
): boolean {
  return getSupportPercentage(candidate, placedItems) >=
    MIN_SUPPORT_RATIO * 100;
}
