
import { describe, it, expect } from "vitest";
import {
  getTotalWeight,
  canAddItemByWeight,
} from "../algorithms/weightValidation";
import type { PlacedItem, Truck } from "../types/packing.types";

const truck: Truck = {
  length: 13000,
  width: 2400,
  height: 2600,
  maxWeightKg: 24000,
};

const createItem = (
  instanceId: string,
  weightKg: number
): PlacedItem => ({
  instanceId,
  itemId: instanceId,
  name: "Test Item",
  position: { x: 0, y: 0, z: 0 },
  length: 1000,
  width: 500,
  height: 400,
  weightKg,
  canStackOnTop: true,
});

describe("Weight Validation", () => {
  it("should calculate total weight", () => {
    const items = [
      createItem("A-1", 500),
      createItem("B-1", 700),
    ];

    expect(getTotalWeight(items)).toBe(1200);
  });

  it("should return zero for empty items", () => {
    expect(getTotalWeight([])).toBe(0);
  });

  it("should allow item within weight limit", () => {
    const existing = [createItem("A-1", 20000)];
    const candidate = createItem("B-1", 3000);

    expect(
      canAddItemByWeight(candidate, existing, truck)
    ).toBe(true);
  });

  it("should allow item exactly at weight limit", () => {
    const existing = [createItem("A-1", 23000)];
    const candidate = createItem("B-1", 1000);

    expect(
      canAddItemByWeight(candidate, existing, truck)
    ).toBe(true);
  });

  it("should reject item exceeding weight limit", () => {
    const existing = [createItem("A-1", 23500)];
    const candidate = createItem("B-1", 600);

    expect(
      canAddItemByWeight(candidate, existing, truck)
    ).toBe(false);
  });
});
