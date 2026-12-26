
import { describe, it, expect } from "vitest";
import type { PlacedItem } from "../types/packing.types";
import { isLoadingSequenceValid } from "../algorithms/loadingSequenceValidation";

describe("Loading Sequence Validation", () => {
  const createItem = (
    instanceId: string,
    x: number,
    length = 1000
  ): PlacedItem => ({
    instanceId,
    itemId: instanceId,
    name: instanceId,
    position: { x, y: 0, z: 0 },
    length,
    width: 500,
    height: 400,
    weightKg: 100,
    canStackOnTop: true,
  });

  it("should allow valid loading sequence", () => {
    const sequence = [
      createItem("A", 0),
      createItem("B", 1000),
    ];

    expect(
      isLoadingSequenceValid(sequence, 3000)
    ).toBe(true);
  });

  it("should reject sequence when rear access is blocked", () => {
    const sequence = [
      createItem("A", 2000),
      createItem("B", 0),
    ];

    expect(
      isLoadingSequenceValid(sequence, 3000)
    ).toBe(false);
  });

  it("should allow items in separate width lanes", () => {
    const first = createItem("A", 2000);
    const second = {
      ...createItem("B", 0),
      position: { x: 0, y: 600, z: 0 },
    };

    expect(
      isLoadingSequenceValid([first, second], 3000)
    ).toBe(true);
  });

  it("should allow an empty loading sequence", () => {
    expect(
      isLoadingSequenceValid([], 3000)
    ).toBe(true);
  });

  it("rejects adding a second support beneath an already loaded item", () => {
    const firstSupport = { ...createItem("support", 0, 800), height: 100 };
    const upper = {
      ...createItem("upper", 0, 1000),
      position: { x: 0, y: 0, z: 100 },
    };
    const lateSupport = { ...createItem("late", 800, 200), height: 100 };
    expect(isLoadingSequenceValid([firstSupport, upper], 3000)).toBe(true);
    expect(isLoadingSequenceValid([firstSupport, upper, lateSupport], 3000)).toBe(false);
    expect(isLoadingSequenceValid([firstSupport, lateSupport, upper], 3000)).toBe(true);
  });
});
