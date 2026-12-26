
import { describe, it, expect } from "vitest";
import { validatePlacement } from "../algorithms/placementValidation";
import type { PlacedItem, Truck } from "../types/packing.types";

const truck: Truck = {
    length: 13000,
    width: 2400,
    height: 2600,
    maxWeightKg: 24000,
};

const createItem = (
    instanceId: string,
    position: { x: number; y: number; z: number },
    canStackOnTop = true
): PlacedItem => ({
    instanceId,
    itemId: instanceId,
    name: "Test Item",
    position,
    length: 1000,
    width: 500,
    height: 400,
    weightKg: 100,
    canStackOnTop,
});

describe("Placement Validation", () => {
    it("should allow valid placement", () => {
        const item = createItem("A-1", { x: 0, y: 0, z: 0 });

        expect(validatePlacement(item, item.position, truck, [])).toBe(true);
    });

    it("should reject placement outside truck", () => {
        const item = createItem("A-1", { x: 12500, y: 0, z: 0 });

        expect(validatePlacement(item, item.position, truck, [])).toBe(false);
    });

    it("should reject overlapping items", () => {
        const existing = createItem("A-1", { x: 0, y: 0, z: 0 });
        const candidate = createItem("B-1", { x: 500, y: 0, z: 0 });

        expect(
            validatePlacement(candidate, candidate.position, truck, [existing])
        ).toBe(false);
    });

    it("should allow items without overlap", () => {
        const existing = createItem("A-1", { x: 0, y: 0, z: 0 });
        const candidate = createItem("B-1", { x: 1000, y: 0, z: 0 });

        expect(
            validatePlacement(candidate, candidate.position, truck, [existing])
        ).toBe(true);
    });

    it("should reject placement on top of a non-stackable item", () => {
        const existing = createItem("A-1", { x: 0, y: 0, z: 0 }, false);
        const candidate = createItem("B-1", { x: 0, y: 0, z: 400 });

        expect(
            validatePlacement(candidate, candidate.position, truck, [existing])
        ).toBe(false);
    });

    it("should reject a later support beneath an item already loaded", () => {
        const upper = createItem("upper", { x: 0, y: 0, z: 400 });
        const lateSupport = createItem("late", { x: 0, y: 0, z: 0 });
        expect(validatePlacement(lateSupport, lateSupport.position, truck, [upper])).toBe(false);
    });

    it("should allow placement on top of a stackable item", () => {
        const existing = createItem("A-1", { x: 0, y: 0, z: 0 }, true);
        const candidate = createItem("B-1", { x: 0, y: 0, z: 400 });

        expect(
            validatePlacement(candidate, candidate.position, truck, [existing])
        ).toBe(true);
    });

    it("should reject placement when rear loading path is blocked", () => {
        const existing = createItem("A-1", {
            x: 9000,
            y: 0,
            z: 0,
        });

        const candidate = createItem("B-1", {
            x: 7000,
            y: 0,
            z: 0,
        });

        expect(
            validatePlacement(
                candidate,
                candidate.position,
                truck,
                [existing]
            )
        ).toBe(false);
    });

    it("should allow placement when rear loading path is clear", () => {
        const existing = createItem("A-1", {
            x: 5000,
            y: 0,
            z: 0,
        });

        const candidate = createItem("B-1", {
            x: 7000,
            y: 0,
            z: 0,
        });

        expect(
            validatePlacement(
                candidate,
                candidate.position,
                truck,
                [existing]
            )
        ).toBe(true);
    });
});
