
import type {
  Item,
  PlacedItem,
  Truck,
} from "../types/packing.types";
import Truck3DView from "./Truck3DView";

interface TruckVisualizationProps {
  truck: Truck;
  items: PlacedItem[];
  itemTypes: Item[];
}

function getItemColor(index: number): string {
  const colors = [
    "#34d399",
    "#fbbf24",
    "#f87171",
    "#a78bfa",
    "#22d3ee",
    "#fb923c",
    "#f472b6",
    "#60a5fa",
  ];

  return index < colors.length
    ? colors[index]
    : `hsl(${((index - colors.length) * 137.508) % 360} 65% 48%)`;
}

function TruckVisualization({
  truck,
  items,
  itemTypes,
}: TruckVisualizationProps) {
  const colorById = new Map(
    itemTypes.map((item, index) => [item.id, getItemColor(index)])
  );
  const colorForItem = (itemId: string) => {
    const color = colorById.get(itemId);
    if (!color) throw new Error(`Unknown item type: ${itemId}`);
    return color;
  };
  const scale = 1000 / truck.length;

  const truckWidth = truck.width * scale;
  const truckHeight = truck.height * scale;

  const commonSvgStyle = {
    width: "100%",
    height: "auto",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    backgroundColor: "#f8fafc",
  };

  return (
    <section className="truck-views">
      <div className="visualization-legend">
        <h3>Item types</h3>
        <ul>
          {itemTypes.map((item) => (
            <li key={item.id}>
              <span className="legend-swatch" style={{ backgroundColor: colorForItem(item.id) }} />
              <span>{item.id} — {item.name}</span>
            </li>
          ))}
        </ul>
      </div>
      {/* Top View */}
      <div className="truck-view">
        <div className="truck-view-heading">
          <h3>Top View <span>(X - Y)</span></h3>

          <p>
            Length: {truck.length.toLocaleString()} mm | Width: {truck.width.toLocaleString()} mm
          </p>
        </div>

        <svg
          viewBox={`0 0 1000 ${truckWidth + 40}`}
          style={commonSvgStyle}
          role="img"
          aria-label="Truck top view showing loaded items"
        >
          <rect
            x="0"
            y="20"
            width="1000"
            height={truckWidth}
            fill="#e2e8f0"
            stroke="#334155"
            strokeWidth="3"
          />

          {items.map((item) => {
            const x = item.position.x * scale;
            const y = 20 + item.position.y * scale;
            const width = item.length * scale;
            const height = item.width * scale;

            return (
              <g key={item.instanceId}>
                <rect
                  x={x}
                  y={y}
                  width={width}
                  height={height}
                  fill={colorForItem(item.itemId)}
                  stroke="#1e293b"
                  strokeWidth="1"
                >
                  <title>
                    {item.name} - {item.instanceId}
                  </title>
                </rect>

                {width > 35 && height > 18 && (
                  <text
                    x={x + width / 2}
                    y={y + height / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="12"
                    fill="#111827"
                  >
                    {item.instanceId}
                  </text>
                )}
              </g>
            );
          })}

          <text
            x="500"
            y={truckWidth + 35}
            textAnchor="middle"
            fontSize="13"
            fill="#334155"
          >
            Front (Cab) → Rear Doors
          </text>
        </svg>
      </div>

      {/* Side View */}
      <div className="truck-view">
        <div className="truck-view-heading">
          <h3>Side View <span>(X - Z)</span></h3>

          <p>
            Length: {truck.length.toLocaleString()} mm | Height: {truck.height.toLocaleString()} mm
          </p>
        </div>

        <svg
          viewBox={`0 0 1000 ${truckHeight + 40}`}
          style={commonSvgStyle}
          role="img"
          aria-label="Truck side view showing loaded items"
        >
          <rect
            x="0"
            y="20"
            width="1000"
            height={truckHeight}
            fill="#e2e8f0"
            stroke="#334155"
            strokeWidth="3"
          />

          {items.map((item) => {
            const x = item.position.x * scale;
            const y =
              20 +
              truckHeight -
              (item.position.z + item.height) * scale;

            const width = item.length * scale;
            const height = item.height * scale;

            return (
              <g key={item.instanceId}>
                <rect
                  x={x}
                  y={y}
                  width={width}
                  height={height}
                  fill={colorForItem(item.itemId)}
                  stroke="#1e293b"
                  strokeWidth="1"
                >
                  <title>
                    {item.name} - {item.instanceId}
                  </title>
                </rect>

                {width > 35 && height > 18 && (
                  <text
                    x={x + width / 2}
                    y={y + height / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="12"
                    fill="#111827"
                  >
                    {item.instanceId}
                  </text>
                )}
              </g>
            );
          })}

          <text
            x="500"
            y={truckHeight + 35}
            textAnchor="middle"
            fontSize="13"
            fill="#334155"
          >
            Front (Cab) → Rear Doors
          </text>
        </svg>
      </div>

      <div className="truck-view truck-view-3d">
        <div className="truck-view-heading">
          <h3>3D View</h3>
          <p>Drag to rotate | Scroll to zoom</p>
        </div>
        <Truck3DView
          truck={truck}
          items={items}
          colorByItemId={colorById}
        />
      </div>
    </section>
  );
}

export default TruckVisualization;
