
import { describe, it, expect } from "vitest";
import {
  getSupportPercentage,
  hasEnoughSupport,
} from "../algorithms/supportValidation";
import type { PlacedItem } from "../types/packing.types";

const createItem = (
  instanceId: string,
  x: number,
  y: number,
  z: number,
  length: number,
  width: number,
  height: number
): PlacedItem => ({
  instanceId,
  itemId: instanceId,
  name: "Test Item",
  position: { x, y, z },
  length,
  width,
  height,
  weightKg: 100,
  canStackOnTop: true,
});

describe("Support Validation", () => {
  it("should return 100% support for floor placement", () => {
    const candidate = createItem("B-1", 0, 0, 0, 1000, 500, 400);

    expect(getSupportPercentage(candidate, [])).toBe(100);
  });

  it("should return 100% for fully supported item", () => {
    const supporting = createItem("A-1", 0, 0, 0, 1000, 500, 400);
    const candidate = createItem("B-1", 0, 0, 400, 1000, 500, 300);

    expect(getSupportPercentage(candidate, [supporting])).toBe(100);
  });

  it("should return 50% for half supported item", () => {
    const supporting = createItem("A-1", 0, 0, 0, 500, 500, 400);
    const candidate = createItem("B-1", 0, 0, 400, 1000, 500, 300);

    expect(getSupportPercentage(candidate, [supporting])).toBe(50);
  });

  it("should reject support below 80%", () => {
    const supporting = createItem("A-1", 0, 0, 0, 700, 500, 400);
    const candidate = createItem("B-1", 0, 0, 400, 1000, 500, 300);

    expect(hasEnoughSupport(candidate, [supporting])).toBe(false);
  });

  it("should accept exactly 80% support", () => {
    const supporting = createItem("A-1", 0, 0, 0, 800, 500, 400);
    const candidate = createItem("B-1", 0, 0, 400, 1000, 500, 300);

    expect(hasEnoughSupport(candidate, [supporting])).toBe(true);
  });

  it("should combine support from multiple items", () => {
    const first = createItem("A-1", 0, 0, 0, 400, 500, 400);
    const second = createItem("A-2", 400, 0, 0, 400, 500, 400);
    const candidate = createItem("B-1", 0, 0, 400, 1000, 500, 300);

    expect(getSupportPercentage(candidate, [first, second])).toBe(80);
  });
});
