
import type {
  Item,
  Truck,
  PlacedItem,
  LeftBehindItem,
  PackingResult,
  PackingStrategy,
  BestPackingResult,
} from "../types/packing.types";

import {
  expandItems,
  sortItemsByStrategy,
} from "./packingAlgorithm";

import {
  generateCandidatePositions,
  getInitialPosition,
} from "./placementUtils";

import { validatePlacement } from "./placementValidation";

function validateInput(items: Item[], truck: Truck): void {
  if (!truck || typeof truck !== "object") {
    throw new Error("Truck is required.");
  }
  for (const field of ["length", "width", "height", "maxWeightKg"] as const) {
    if (!Number.isFinite(truck[field]) || truck[field] <= 0) {
      throw new Error(`Truck ${field} must be a positive finite number.`);
    }
  }
  if (!Number.isFinite(truck.length * truck.width * truck.height)) {
    throw new Error("Truck volume must be finite.");
  }
  if (!Array.isArray(items)) {
    throw new Error("Items must be an array.");
  }
  const ids = new Set<string>();
  for (const [index, item] of items.entries()) {
    if (!item || typeof item !== "object") {
      throw new Error(`Item ${index + 1} must be an object.`);
    }
    if (typeof item.id !== "string" || !item.id.trim()) {
      throw new Error(`Item ${index + 1} must have a non-empty ID.`);
    }
    if (ids.has(item.id)) {
      throw new Error(`Duplicate item ID: ${item.id}.`);
    }
    ids.add(item.id);
    if (typeof item.name !== "string" || !item.name.trim()) {
      throw new Error(`Item ${item.id} must have a non-empty name.`);
    }
    for (const field of ["length", "width", "height"] as const) {
      if (!Number.isFinite(item[field]) || item[field] <= 0) {
        throw new Error(`Item ${item.id} ${field} must be a positive finite number.`);
      }
    }
    if (!Number.isFinite(item.length * item.width * item.height)) {
      throw new Error(`Item ${item.id} volume must be finite.`);
    }
    if (!Number.isFinite(item.weightKg) || item.weightKg < 0) {
      throw new Error(`Item ${item.id} weightKg must be a non-negative finite number.`);
    }
    if (!Number.isSafeInteger(item.qty) || item.qty < 0) {
      throw new Error(`Item ${item.id} qty must be a non-negative safe integer.`);
    }
    if (typeof item.canStackOnTop !== "boolean") {
      throw new Error(`Item ${item.id} canStackOnTop must be a boolean.`);
    }
  }
}

function createPlacedItem(
  item: Item & { instanceId: string; itemId: string },
  position: PlacedItem["position"],
  rotated: boolean
): PlacedItem {
  return {
    instanceId: item.instanceId,
    itemId: item.itemId,
    name: item.name,
    position,
    length: rotated ? item.width : item.length,
    width: rotated ? item.length : item.width,
    height: item.height,
    weightKg: item.weightKg,
    canStackOnTop: item.canStackOnTop,
  };
}

function getOrientations(item: Item) {
  return [
    { length: item.length, width: item.width, rotated: false },
    { length: item.width, width: item.length, rotated: true },
  ];
}

export function packItems(
  items: Item[],
  truck: Truck,
  strategy: PackingStrategy = "largest-volume"
): PackingResult {
  validateInput(items, truck);
  const expandedItems = sortItemsByStrategy(expandItems(items), strategy);

  const placedItems: PlacedItem[] = [];
  const leftBehindItems: LeftBehindItem[] = [];

  for (const item of expandedItems) {
    let placed = false;

    const orientations = getOrientations(item);

    const candidatePositions =
      placedItems.length === 0
        ? [getInitialPosition()]
        : [
            getInitialPosition(),
            ...placedItems.flatMap(generateCandidatePositions),
          ];

    for (const orientation of orientations) {
      for (const position of candidatePositions) {
        const candidate = createPlacedItem(
          item,
          position,
          orientation.rotated
        );

        if (
          validatePlacement(
            candidate,
            position,
            truck,
            placedItems
          )
        ) {
          placedItems.push(candidate);
          placed = true;
          break;
        }
      }

      if (placed) break;
    }

    if (!placed) {
      const individuallyFits = orientations.some(
        (orientation) =>
          orientation.length <= truck.length &&
          orientation.width <= truck.width &&
          item.height <= truck.height
      );

      const currentWeight = placedItems.reduce(
        (total, placedItem) => total + placedItem.weightKg,
        0
      );

      let reason: LeftBehindItem["reason"] = "NO_SPACE";
      let details = "No valid placement position found.";

      if (!individuallyFits) {
        reason = "TOO_BIG";
        details = "Item dimensions exceed truck dimensions.";
      } else if (currentWeight + item.weightKg > truck.maxWeightKg) {
        reason = "OVER_WEIGHT";
        details = "Adding this item exceeds the truck weight limit.";
      }

      leftBehindItems.push({
        instanceId: item.instanceId,
        itemId: item.itemId,
        name: item.name,
        weightKg: item.weightKg,
        reason,
        details,
      });
    }
  }

  const totalLoadedWeight = placedItems.reduce(
    (total, item) => total + item.weightKg,
    0
  );

  const usedVolume = placedItems.reduce(
    (total, item) =>
      total + item.length * item.width * item.height,
    0
  );

  const truckVolume =
    truck.length * truck.width * truck.height;

  return {
    loadedItems: placedItems,
    leftBehindItems,
    totalLoadedWeight,
    usedVolume,
    volumeUsedPercentage:
      (usedVolume / truckVolume) * 100,
    loadingSequence: [...placedItems],
  };
}

export function packItemsBest(
  items: Item[],
  truck: Truck
): BestPackingResult {
  validateInput(items, truck);
  const strategies: PackingStrategy[] = [
    "largest-volume",
    "heaviest-first",
    "longest-first",
  ];

  const plans = strategies.map((strategy) => ({
    strategy,
    result: packItems(items, truck, strategy),
  }));

  plans.sort((a, b) => {
    const loadedCountDifference =
      b.result.loadedItems.length - a.result.loadedItems.length;
    if (loadedCountDifference !== 0) return loadedCountDifference;

    const weightDifference =
      b.result.totalLoadedWeight - a.result.totalLoadedWeight;
    if (weightDifference !== 0) return weightDifference;

    return b.result.usedVolume - a.result.usedVolume;
  });

  return plans[0];
}
