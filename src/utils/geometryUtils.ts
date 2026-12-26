
import type { PlacedItem, Truck } from "../types/packing.types";

// Calculate item volume in cubic millimetres
export function getItemVolume(
  length: number,
  width: number,
  height: number
): number {
  return length * width * height;
}

// Check whether an item is inside truck boundaries
export function isInsideTruck(
  item: PlacedItem,
  truck: Truck
): boolean {
  const { x, y, z } = item.position;

  return (
    x >= 0 &&
    y >= 0 &&
    z >= 0 &&
    x + item.length <= truck.length &&
    y + item.width <= truck.width &&
    z + item.height <= truck.height
  );
}

// Check whether two items overlap
export function isOverlapping(
  a: PlacedItem,
  b: PlacedItem
): boolean {
  const overlapX =
    a.position.x < b.position.x + b.length &&
    a.position.x + a.length > b.position.x;

  const overlapY =
    a.position.y < b.position.y + b.width &&
    a.position.y + a.width > b.position.y;

  const overlapZ =
    a.position.z < b.position.z + b.height &&
    a.position.z + a.height > b.position.z;

  return overlapX && overlapY && overlapZ;
}

export function isDirectlyBelow(below: PlacedItem, above: PlacedItem): boolean {
  return (
    below.position.z + below.height === above.position.z &&
    below.position.x < above.position.x + above.length &&
    below.position.x + below.length > above.position.x &&
    below.position.y < above.position.y + above.width &&
    below.position.y + below.width > above.position.y
  );
}
