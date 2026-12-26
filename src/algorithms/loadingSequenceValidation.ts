
import type { PlacedItem } from "../types/packing.types";
import { isRearAccessBlocked } from "./accessValidation";
import { hasEnoughSupport } from "./supportValidation";
import { isDirectlyBelow } from "../utils/geometryUtils";

// Validate rear-door access and support dependency order.
export function isLoadingSequenceValid(
  loadingSequence: PlacedItem[],
  truckLength: number
): boolean {
  const alreadyLoaded: PlacedItem[] = [];

  for (const item of loadingSequence) {
    if (alreadyLoaded.some((above) => isDirectlyBelow(item, above))) {
      return false;
    }
    // Rule 7: Check whether previously loaded items
    // block the current item's entry path.
    if (
      isRearAccessBlocked(
        item,
        alreadyLoaded,
        truckLength
      )
    ) {
      return false;
    }

    // Rule 4: Check whether the item has enough
    // support from items already loaded.
    if (!hasEnoughSupport(item, alreadyLoaded)) {
      return false;
    }

    alreadyLoaded.push(item);
  }

  return true;
}
