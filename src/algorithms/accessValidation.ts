
import type { PlacedItem } from "../types/packing.types";

// Check whether an already-loaded item blocks
// the candidate item's straight path from rear doors.
export function isRearAccessBlocked(
  candidate: PlacedItem,
  placedItems: PlacedItem[],
  truckLength: number
): boolean {
  const candidateRear =
    candidate.position.x + candidate.length;

  return placedItems.some((existingItem) => {
    const existingFront = existingItem.position.x;

    const existingRear =
      existingItem.position.x + existingItem.length;

    // Check whether the existing item intersects
    // the corridor between candidate and rear doors.
    const blocksX =
      existingFront < truckLength &&
      existingRear > candidateRear;

    // Check width overlap.
    const overlapsY =
      candidate.position.y <
        existingItem.position.y + existingItem.width &&
      candidate.position.y + candidate.width >
        existingItem.position.y;

    // Check height overlap.
    const overlapsZ =
      candidate.position.z <
        existingItem.position.z + existingItem.height &&
      candidate.position.z + candidate.height >
        existingItem.position.z;

    return blocksX && overlapsY && overlapsZ;
  });
}
