
import { describe, it, expect } from "vitest";
import {
  expandItems,
  sortItemsByVolume,
} from "../algorithms/packingAlgorithm";
import type { Item } from "../types/packing.types";

const items: Item[] = [
  {
    id: "A",
    name: "Paint Tins",
    length: 1200,
    width: 1000,
    height: 1100,
    weightKg: 320,
    qty: 3,
    canStackOnTop: true,
  },
  {
    id: "B",
    name: "Door Handles",
    length: 400,
    width: 300,
    height: 300,
    weightKg: 9,
    qty: 2,
    canStackOnTop: true,
  },
];

describe("Packing Algorithm", () => {
  it("expands item quantities", () => {
    expect(expandItems(items)).toHaveLength(5);
  });

  it("creates unique instance IDs", () => {
    const result = expandItems(items);
    expect(result.map((item) => item.instanceId)).toEqual([
      "A-1", "A-2", "A-3", "B-1", "B-2",
    ]);
  });

  it("preserves original item IDs", () => {
    const result = expandItems(items);
    expect(result.every((item) => item.itemId === item.id)).toBe(true);
  });

  it("sets expanded quantity to one", () => {
    expect(expandItems(items).every((item) => item.qty === 1)).toBe(true);
  });

  it("sorts items by descending volume", () => {
    const result = sortItemsByVolume(expandItems(items));
    expect(result[0].itemId).toBe("A");
    expect(result[result.length - 1].itemId).toBe("B");
  });
});
