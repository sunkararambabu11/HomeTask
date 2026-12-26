
import type { PlacedItem, Truck } from "../types/packing.types";

export function getTotalWeight(
  placedItems: PlacedItem[]
): number {
  return placedItems.reduce(
    (total, item) => total + item.weightKg,
    0
  );
}

export function canAddItemByWeight(
  candidate: PlacedItem,
  placedItems: PlacedItem[],
  truck: Truck
): boolean {
  const currentWeight = getTotalWeight(placedItems);

  const newTotalWeight = currentWeight + candidate.weightKg;

  return newTotalWeight <= truck.maxWeightKg;
}
