# TRUXE – Mixed Load Planner

## 1. Project Overview

TRUXE Mixed Load Planner is a React and TypeScript application that helps plan and visualize how shipment items can be loaded into a truck.

The application processes three different shipment loads and determines:
- Which items can be loaded.
- Where each item should be placed.
- Which items must be left behind and why.
- Whether truck loading constraints are satisfied.
- The order in which items should be loaded.

## 2. Tech Stack

- React
- TypeScript
- Vite
- CSS
- Lucide React
- Vitest

## 3. Truck Specifications

 Property | Value |

Length | 13,000 mm |
Width | 2,400 mm |
Height | 2,600 mm |
 Maximum Weight | 24,000 kg |

Coordinates are measured from the front-left floor corner:
- X: Front to rear.
- Y: Across the truck width.
- Z: Height above the floor.

## 4. Getting Started

### Prerequisites

- Node.js
- npm

### Installation

Clone the repository and navigate to the project directory.

```bash
npm install
```

### Start Development Server

```bash
npm run dev
```

Open the local URL displayed in the terminal.

### Run Tests

```bash
npm run test
```

### Production Build

```bash
npm run build
```

### Lint

```bash
npm run lint
```

## 5. Packing Algorithm Approach

The packing logic is separated from the React UI to make it reusable and independently testable.
It uses a volume-first, first-fit heuristic for simplicity and predictable results; it does not guarantee an optimal packing.

To try another load, add an object with the same structure to `src/data/loads.json`. Item IDs must be unique within the load. Truck dimensions and capacity and item dimensions must be positive finite numbers; item weights must be non-negative and finite, and quantities must be non-negative safe integers. Invalid inputs cause an explicit error. A zero quantity adds no items.

### Processing Steps

1. Expand item quantities into individual item instances.
2. Sort items by descending volume.
3. Generate possible placement positions based on already placed items.
4. Try the original and floor-rotated orientations.
5. Validate each candidate position.
6. Place valid items inside the truck.
7. Record rejected items with a reason.
8. Generate the loading sequence and packing summary.

### Placement Validation Rules

The algorithm checks:

- Items must remain within truck boundaries.
- Items must not overlap.
- Total loaded weight must not exceed the truck's maximum weight.
- Items can only be rotated on the floor by swapping length and width.
- At least 80% of an item's base must be supported by the floor or items directly below it.
- Items cannot be stacked on top of an item whose `canStackOnTop` property is false.
- Items must have a clear straight loading path from the rear doors.
- Every item directly underneath another must be loaded first, including supports beyond the minimum 80%.
- Items that cannot be placed are skipped so that subsequent items can still be considered.

### Rejection Reasons

| Reason | Description |
|---|---|
| TOO_BIG | Item dimensions exceed truck dimensions. |
| OVER_WEIGHT | Adding the item exceeds the truck weight limit. |
| NO_SPACE | No valid candidate placement was found. |

## 6. Project Structure

```text
src/
├── algorithms/
│   ├── packingAlgorithm.ts
│   ├── packingEngine.ts
│   ├── placementUtils.ts
│   ├── placementValidation.ts
│   ├── supportValidation.ts
│   ├── weightValidation.ts
│   ├── accessValidation.ts
│   └── loadingSequenceValidation.ts
├── components/
│   ├── layout/
│   ├── planner/
│   ├── sequence/
│   └── left-behind/
├── data/
│   ├── loads.json
│   └── loadData.ts
├── tests/
├── types/
├── utils/
├── App.tsx
└── main.tsx
```

## 7. Test Results

The current automated test suite contains 53 passing tests across 9 test files.

Test coverage includes:
- Geometry and boundary validation.
- Item overlap detection.
- Weight validation.
- Support percentage validation.
- Rear-door access validation.
- Candidate position generation.
- Packing algorithm.
- Loading sequence validation.
- Upright orientation for all three finished plans, malformed inputs, and a separate fourth-load scenario.

## 8. Shipment Results

Results from the current packing algorithm execution:

| Shipment | Loaded Items | Left Behind | Loaded Weight | Volume Used |

|Hardware store restock | 110 | 0 | 11,170 kg | 53.34% |
| Building site delivery | 29 | 58 | 23,985 kg | 22.02% |
| Steel framing delivery | 56 | 21 | 13,940 kg | 45.56% |

### Observations

**Load 1 – Hardware store restock**

All 110 item instances were successfully placed.

**Load 2 – Building site delivery**

29 item instances were placed. The remaining 58 were rejected because adding them would exceed the truck's maximum weight.

**Load 3 – Steel framing delivery**

56 item instances were placed. One roof beam was rejected because its length exceeds the truck length. The other 20 items were rejected because the current algorithm could not find valid candidate positions.

Note: NO_SPACE indicates that the current heuristic did not find a valid position. It does not prove that no feasible arrangement exists.

**Hardest load**

Load 3 was the hardest because long, different-sized steel packs compete for the same rear-to-cab corridor while items must satisfy size, support, stacking, access, and weight constraints together.

## 9. Current Limitations and Future Improvements

- Improve candidate-position generation to explore more possible placements.
- Evaluate alternative packing strategies and compare results.
- Improve space utilization for complex shipments.
- Add manual item positioning and replanning.
- Add a more detailed 3D visualization.

## 10. Design Decisions

- Packing logic is independent of the UI.
- TypeScript interfaces define the domain models.
- The same packing function is reused for all shipment loads.
- Individual item instances are tracked using unique instance IDs.
- Validation logic is separated into independent modules.
- Automated tests are used to verify important packing constraints.

## 11. Additional Shipment Validation – Load 4

I added one more sample shipment (Load 4) to check whether the packing algorithm works correctly with new input data.

| Metric | Result 

Total items : 13 
Loaded items : 12 
 Left-behind items : 1 
|Loaded weight : 3,000 kg 
Volume utilization : 14.20% 
Rejected item :C-1 – Oversized beam 
Rejection reason : `TOO_BIG` 
Plan checks :Passed 

*Validation result:*

The algorithm successfully loaded 12 items into the truck. One item was left behind because the beam length is 13,500 mm, while the maximum truck length is 13,000 mm. So, the item could not fit inside the truck.

This test helped me verify that the algorithm can handle new shipment data, load the items that fit, and leave oversized items behind with the correct rejection reason.

## 12. Conclusion

The TRUXE Mixed Load Planner provides a reusable heuristic-based packing solution with truck constraint validation, shipment summaries, rejected-item explanations, and loading-sequence visualization.
