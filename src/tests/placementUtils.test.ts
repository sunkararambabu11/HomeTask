
import { describe, it, expect } from "vitest";
import {
  generateCandidatePositions,
  getInitialPosition,
} from "../algorithms/placementUtils";
import type { PlacedItem } from "../types/packing.types";

const placedItem: PlacedItem = {
  instanceId: "A-1",
  itemId: "A",
  name: "Item A",
  position: { x: 0, y: 0, z: 0 },
  length: 1000,
  width: 500,
  height: 400,
  weightKg: 100,
  canStackOnTop: true,
};

describe("Placement Utilities", () => {
  it("should generate seven candidate positions", () => {
    const result = generateCandidatePositions(placedItem);
    expect(result).toHaveLength(7);
  });

  it("should generate correct positive X-axis position", () => {
    const result = generateCandidatePositions(placedItem);
    expect(result[0]).toEqual({ x: 1000, y: 0, z: 0 });
  });

  it("should generate correct positive Y-axis position", () => {
    const result = generateCandidatePositions(placedItem);
    expect(result[1]).toEqual({ x: 0, y: 500, z: 0 });
  });

  it("should generate correct positive Z-axis position", () => {
    const result = generateCandidatePositions(placedItem);
    expect(result[2]).toEqual({ x: 0, y: 0, z: 400 });
  });

  it("should generate combined X and Y edge position", () => {
    const result = generateCandidatePositions(placedItem);
    expect(result[3]).toEqual({ x: 1000, y: 500, z: 0 });
  });

  it("should generate combined X, Y and Z edge position", () => {
    const result = generateCandidatePositions(placedItem);
    expect(result[6]).toEqual({ x: 1000, y: 500, z: 400 });
  });

  it("should return initial truck position", () => {
    expect(getInitialPosition()).toEqual({
      x: 0,
      y: 0,
      z: 0,
    });
  });
});
