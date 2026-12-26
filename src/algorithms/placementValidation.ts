
import type {
    PlacedItem,
    Position,
    Truck,
} from "../types/packing.types";
import { hasEnoughSupport } from "./supportValidation";
import {
    isInsideTruck,
    isOverlapping,
    isDirectlyBelow,
} from "../utils/geometryUtils";
import { canAddItemByWeight } from "./weightValidation";
import { isRearAccessBlocked } from "./accessValidation";
export function validatePlacement(
    item: PlacedItem,
    position: Position,
    truck: Truck,
    placedItems: PlacedItem[]
): boolean {
    const candidate: PlacedItem = {
        ...item,
        position,
    };

    // Rule 1: Check truck boundaries
    if (!isInsideTruck(candidate, truck)) {
        return false;
    }

    // Rule 2: Check overlap
    for (const existingItem of placedItems) {
        if (isOverlapping(candidate, existingItem)) {
            return false;
        }
    }

    // Rule 3: Check stacking restriction
    for (const existingItem of placedItems) {
        if (isDirectlyBelow(existingItem, candidate) && !existingItem.canStackOnTop) {
            return false;
        }
        if (isDirectlyBelow(candidate, existingItem)) {
            return false;
        }
    }
    // Rule 4: Check minimum 80% support
    if (!hasEnoughSupport(candidate, placedItems)) {
        return false;
    }
   // Rule 5: Check maximum truck weight
    if (!canAddItemByWeight(candidate, placedItems, truck)) {
    return false;
    }

    // Rule 6: Check rear-door loading access
    if (
    isRearAccessBlocked(candidate, placedItems, truck.length)
    ) {
    return false;
    }

return true;
}
