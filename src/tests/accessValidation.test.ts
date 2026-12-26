import { describe, it, expect } from "vitest";
import { isRearAccessBlocked } from "../algorithms/accessValidation";
import type { PlacedItem } from "../types/packing.types";

const candidate: PlacedItem = {
  instanceId: "A-1",
  itemId: "A",
  name: "Candidate",
  position: { x: 7000, y: 0, z: 0 },
  length: 1000,
  width: 1000,
  height: 1000,
  weightKg: 100,
  canStackOnTop: true,
};

const existingItem: PlacedItem = {
  instanceId: "B-1",
  itemId: "B",
  name: "Existing",
  position: { x: 7500, y: 0, z: 0 },
  length: 1000,
  width: 1000,
  height: 1000,
  weightKg: 100,
  canStackOnTop: true,
};

describe("isRearAccessBlocked", () => {
  it("should detect an item blocking the rear loading path", () => {
    expect(
      isRearAccessBlocked(candidate, [existingItem], 13000)
    ).toBe(true);
  });

  it("should allow loading when no item blocks the path", () => {
    const clearItem = {
      ...existingItem,
      position: { x: 5000, y: 1500, z: 0 },
    };

    expect(
      isRearAccessBlocked(candidate, [clearItem], 13000)
    ).toBe(false);
  });

  it("should not consider items outside the candidate width", () => {
    const sideItem = {
      ...existingItem,
      position: { x: 9000, y: 1500, z: 0 },
    };

    expect(
      isRearAccessBlocked(candidate, [sideItem], 13000)
    ).toBe(false);
  });

  it("should not consider items above the candidate loading path", () => {
    const upperItem = {
      ...existingItem,
      position: { x: 9000, y: 0, z: 1500 },
    };

    expect(
      isRearAccessBlocked(candidate, [upperItem], 13000)
    ).toBe(false);
  });
});