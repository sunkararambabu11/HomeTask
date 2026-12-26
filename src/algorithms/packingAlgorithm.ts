
import type { Item } from "../types/packing.types";

export interface ExpandedItem extends Item {
  instanceId: string;
  itemId: string;
}

// Convert quantities into individual instances
export function expandItems(items: Item[]): ExpandedItem[] {
  return items.flatMap((item) =>
    Array.from({ length: item.qty }, (_, index) => ({
      ...item,
      itemId: item.id,
      instanceId: `${item.id}-${index + 1}`,
      qty: 1,
    }))
  );
}

// Calculate item volume
function calculateVolume(item: Item): number {
  return item.length * item.width * item.height;
}

// Sort items by descending volume
export function sortItemsByVolume(
  items: ExpandedItem[]
): ExpandedItem[] {
  return [...items].sort(
    (a, b) => calculateVolume(b) - calculateVolume(a)
  );
}
