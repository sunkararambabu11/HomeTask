
import { describe, it, expect } from "vitest";

import {
  getItemVolume,
  isInsideTruck,
  isOverlapping,
} from "../utils/geometryUtils";

import type { PlacedItem, Truck } from "../types/packing.types";

const truck: Truck = {
  length: 13000,
  width: 2400,
  height: 2600,
  maxWeightKg: 24000,
};

const createItem = (
  x: number,
  y: number,
  z: number,
  length: number,
  width: number,
  height: number
): PlacedItem => ({
  instanceId: "A-1",
  itemId: "A",
  name: "Test Item",
  position: { x, y, z },
  length,
  width,
  height,
  weightKg: 100,
  canStackOnTop: true,
});

describe("Geometry Utilities", () => {
  it("should calculate item volume", () => {
    expect(getItemVolume(1200, 1000, 1100))
      .toBe(1320000000);
  });

  it("should identify item inside truck", () => {
    const item = createItem(0, 0, 0, 1200, 1000, 1100);

    expect(isInsideTruck(item, truck)).toBe(true);
  });

  it("should reject item outside truck", () => {
    const item = createItem(12500, 0, 0, 1200, 1000, 1100);

    expect(isInsideTruck(item, truck)).toBe(false);
  });

  it("should detect overlapping items", () => {
    const itemA = createItem(0, 0, 0, 1200, 1000, 1100);
    const itemB = createItem(500, 500, 500, 1000, 800, 800);

    expect(isOverlapping(itemA, itemB)).toBe(true);
  });

  it("should allow non-overlapping items", () => {
    const itemA = createItem(0, 0, 0, 1200, 1000, 1100);
    const itemB = createItem(1200, 0, 0, 1000, 800, 800);

    expect(isOverlapping(itemA, itemB)).toBe(false);
  });
});
