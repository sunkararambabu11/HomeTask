
// Individual item details from loads.json
export interface Item {
  id: string;
  name: string;
  length: number;
  width: number;
  height: number;
  weightKg: number;
  qty: number;
  canStackOnTop: boolean;

}

// Truck dimensions and weight capacity
export interface Truck {
  length: number;
  width: number;
  height: number;
  maxWeightKg: number;
}

// One shipment/load
export interface Load {
  name: string;
  truck: Truck;
  items: Item[];
}

// Item position inside the truck
export interface Position {
  x: number;
  y: number;
  z: number;
}

// An individual item successfully placed in the truck
export interface PlacedItem {
  canStackOnTop: boolean;
  instanceId: string;
  itemId: string;
  name: string;
  position: Position;
  length: number;
  width: number;
  height: number;
  weightKg: number;
}

// Reasons for items left behind
export type RejectionReason = |"TOO_BIG"| "OVER_WEIGHT"| "NO_SPACE";

// An item that could not be loaded
export interface LeftBehindItem {
  instanceId: string;
  itemId: string;
  name: string;
  weightKg: number;
  reason: RejectionReason;
  details: string;
}

// Final output from packing algorithm
export interface PackingResult {
  loadedItems: PlacedItem[];
  leftBehindItems: LeftBehindItem[];
  totalLoadedWeight: number;
  usedVolume: number;
  volumeUsedPercentage: number;
  loadingSequence: PlacedItem[];
}

export type PackingStrategy =
  | "largest-volume"
  | "heaviest-first"
  | "longest-first";

export interface BestPackingResult {
  result: PackingResult;
  strategy: PackingStrategy;
}
