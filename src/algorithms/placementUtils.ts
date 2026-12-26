
import type {
  PlacedItem,
  Position,
} from "../types/packing.types";

// Generate candidate positions using the edges
// of an already placed item.
export function generateCandidatePositions(
  item: PlacedItem
): Position[] {
  const { x, y, z } = item.position;

  const rightX = x + item.length;
  const nextY = y + item.width;
  const topZ = z + item.height;

  const candidates: Position[] = [
    // Individual edges
    { x: rightX, y, z },
    { x, y: nextY, z },
    { x, y, z: topZ },

    // X and Y combinations
    { x: rightX, y: nextY, z },

    // X and Z combinations
    { x: rightX, y, z: topZ },

    // Y and Z combinations
    { x, y: nextY, z: topZ },

    // X, Y and Z combinations
    { x: rightX, y: nextY, z: topZ },

    // Additional floor-level corner positions
    { x: rightX, y: 0, z: 0 },
    { x: 0, y: nextY, z: 0 },
  ];

  // Remove duplicate positions
  const uniquePositions = new Map<string, Position>();

  for (const position of candidates) {
    const key = `${position.x}-${position.y}-${position.z}`;
    uniquePositions.set(key, position);
  }

  return Array.from(uniquePositions.values());
}

// Initial truck floor position
export function getInitialPosition(): Position {
  return {
    x: 0,
    y: 0,
    z: 0,
  };
}
