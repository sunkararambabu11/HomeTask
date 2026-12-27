
import { describe, it, expect } from "vitest";
import { packItems, packItemsBest } from "../algorithms/packingEngine";
import type { Item, Truck } from "../types/packing.types";
import { loads } from "../data/loadData";
import { isLoadingSequenceValid } from "../algorithms/loadingSequenceValidation";
import { isInsideTruck, isOverlapping } from "../utils/geometryUtils";
import { hasEnoughSupport } from "../algorithms/supportValidation";

const truck: Truck = {
  length: 2000,
  width: 500,
  height: 500,
  maxWeightKg: 200,
};

const items: Item[] = [
  {
    id: "A",
    name: "Box A",
    length: 200,
    width: 200,
    height: 100,
    weightKg: 20,
    qty: 2,
    canStackOnTop: true,
  },
];

describe("Packing Engine", () => {
  it("compares packing strategies and returns a best plan", () => {
    const best = packItemsBest(items, truck);
    expect(["largest-volume", "heaviest-first", "longest-first"]).toContain(
      best.strategy
    );
    expect(best.result.loadedItems.length).toBeGreaterThan(0);
  });
  it("should pack items inside the truck", () => {
    const result = packItems(items, truck);

    expect(result.loadedItems.length).toBe(2);
    expect(result.leftBehindItems.length).toBe(0);
  });

  it("should not exceed truck weight", () => {
    const result = packItems(items, truck);

    expect(result.totalLoadedWeight).toBeLessThanOrEqual(
      truck.maxWeightKg
    );
  });

  it("should calculate used volume", () => {
    const result = packItems(items, truck);

    expect(result.usedVolume).toBe(8000000);
  });

  describe("Actual Shipment Packing", () => {
    it("should process all three loads", () => {
      expect(loads.length).toBe(3);

      loads.forEach((load) => {
        const result = packItems(load.items, load.truck);

        // Validate truck weight limit
        expect(result.totalLoadedWeight).toBeLessThanOrEqual(
          load.truck.maxWeightKg
        );

        result.loadedItems.forEach((item, itemIndex) => {
          const source = load.items.find((entry) => entry.id === item.itemId);
          expect(source).toBeDefined();
          if (!source) throw new Error(`Unknown item type: ${item.itemId}`);
          expect(item.height).toBe(source.height);
          expect(
            (item.length === source.length && item.width === source.width) ||
            (item.length === source.width && item.width === source.length)
          ).toBe(true);
          // Finished-plan boundary test (loading rule 1)
          expect(isInsideTruck(item, load.truck)).toBe(true);

          // Finished-plan overlap test (loading rule 1)
          for (
            let otherIndex = itemIndex + 1;
            otherIndex < result.loadedItems.length;
            otherIndex++
          ) {
            expect(
              isOverlapping(item, result.loadedItems[otherIndex])
            ).toBe(false);
          }

          // Finished-plan stacking and support tests
          // (loading rules 4 and 5)
          const supportingItems = result.loadedItems.filter(
            (other) => other.instanceId !== item.instanceId
          );

          expect(hasEnoughSupport(item, supportingItems)).toBe(true);

          if (item.position.z > 0) {
            for (const below of supportingItems) {
              const isDirectlyBelow =
                below.position.z + below.height === item.position.z &&
                below.position.x <
                  item.position.x + item.length &&
                below.position.x + below.length >
                  item.position.x &&
                below.position.y <
                  item.position.y + item.width &&
                below.position.y + below.width >
                  item.position.y;

              if (isDirectlyBelow) {
                expect(below.canStackOnTop).toBe(true);
              }
            }
          }
        });

        // Validate rear-door loading sequence
        expect(
          isLoadingSequenceValid(
            result.loadingSequence,
            load.truck.length
          )
        ).toBe(true);

        console.log(`\n${load.name}`);
        console.log("Loaded:", result.loadedItems.length);
        console.log("Left behind:", result.leftBehindItems.length);
        console.log("Weight:", result.totalLoadedWeight);

        console.log(
          "Volume utilization:",
          result.volumeUsedPercentage.toFixed(2) + "%"
        );

        const reasonCounts = result.leftBehindItems.reduce(
          (counts, item) => {
            counts[item.reason] = (counts[item.reason] || 0) + 1;
            return counts;
          },
          {} as Record<string, number>
        );

        console.log("Rejection reasons:", reasonCounts);

        console.log(
          "Left behind details:",
          result.leftBehindItems.map((item) => ({
            name: item.name,
            reason: item.reason,
            weightKg: item.weightKg,
            details: item.details,
          }))
        );

        console.log(
          "Left behind item weights:",
          result.leftBehindItems.map((item) => ({
            name: item.name,
            reason: item.reason,
            weightKg: load.items.find(
              (sourceItem) => sourceItem.id === item.itemId
            )?.weightKg,
          }))
        );
      });
    });
  });

  it("should maintain loading sequence in placement order", () => {
    const sequenceItems: Item[] = [
      {
        id: "A",
        name: "Item A",
        length: 1000,
        width: 500,
        height: 400,
        weightKg: 100,
        qty: 2,
        canStackOnTop: true,
      },
    ];

    const result = packItems(sequenceItems, truck);

    console.log("Loaded items:", result.loadedItems);
    console.log("Left behind items:", result.leftBehindItems);

    expect(result.loadingSequence).toHaveLength(2);

    expect(result.loadingSequence[0].instanceId).toBe("A-1");
    expect(result.loadingSequence[1].instanceId).toBe("A-2");

    expect(
      isLoadingSequenceValid(
        result.loadingSequence,
        truck.length
      )
    ).toBe(true);
  });

  it("rejects malformed inputs rather than silently changing the load", () => {
    for (const qty of [-2, 1.5, NaN]) {
      expect(() => packItems([{ ...items[0], qty }], truck)).toThrow(/qty/);
    }
    expect(() => packItems([{ ...items[0], length: 0 }], truck)).toThrow(/length/);
    expect(() => packItems([{ ...items[0], weightKg: -1 }], truck)).toThrow(/weightKg/);
    expect(() => packItems(items, { ...truck, width: 0 })).toThrow(/width/);
    expect(() => packItems([items[0], items[0]], truck)).toThrow(/Duplicate item ID/);
  });

  it("packs a different load, rotates upright items and skips rejected items", () => {
    const fourthLoad: Item[] = [
      { ...items[0], id: "rotated", length: 400, width: 1000, qty: 1, weightKg: 50 },
      { ...items[0], id: "oversized", length: 3000, width: 600, qty: 1 },
      { ...items[0], id: "heavy", length: 100, width: 100, qty: 1, weightKg: 300 },
      { ...items[0], id: "small", length: 100, width: 100, qty: 1, weightKg: 10 },
      { ...items[0], id: "zero", qty: 0 },
    ];
    const result = packItems(fourthLoad, truck);
    const rotated = result.loadedItems.find((item) => item.itemId === "rotated");
    expect(rotated).toMatchObject({ length: 1000, width: 400, height: 100 });
    expect(result.loadedItems.some((item) => item.itemId === "small")).toBe(true);
    expect(result.leftBehindItems).toEqual(expect.arrayContaining([
      expect.objectContaining({ itemId: "oversized", reason: "TOO_BIG" }),
      expect.objectContaining({ itemId: "heavy", reason: "OVER_WEIGHT" }),
    ]));
    expect(result.loadedItems.length + result.leftBehindItems.length).toBe(4);
    expect(isLoadingSequenceValid(result.loadingSequence, truck.length)).toBe(true);
  });
});
