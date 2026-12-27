import { useMemo, useState } from "react";
import "./App.css";
import { loads } from "./data/loadData";
import { packItemsBest } from "./algorithms/packingEngine";
import TruckVisualization from "./planner/TruckVisualization";
import LoadingSequence from "./sequence/LoadingSequence";
import { isLoadingSequenceValid } from "./algorithms/loadingSequenceValidation";
import type { Item } from "./types/packing.types";
import {
  Truck,
  Package,
  CheckCircle2,
  AlertTriangle,
  Weight,
  Box,
  Layers,
  ArrowUpRight,
  Container,
} from "lucide-react";

function App() {
  const [selectedLoadIndex, setSelectedLoadIndex] = useState(0);

  const selectedLoad = loads[selectedLoadIndex];
  const [draftItems, setDraftItems] = useState<Item[]>(selectedLoad.items);
  const [plannedItems, setPlannedItems] = useState<Item[]>(selectedLoad.items);
  const [packingError, setPackingError] = useState<string | null>(null);

  const bestPacking = useMemo(
    () => packItemsBest(plannedItems, selectedLoad.truck),
    [plannedItems, selectedLoad.truck]
  );
  const packingResult = bestPacking.result;
  const packingStrategyLabels = {
    "largest-volume": "Largest Volume",
    "heaviest-first": "Heaviest First",
    "longest-first": "Longest First",
  };

  const handleLoadChange = (index: number) => {
    const load = loads[index];
    setSelectedLoadIndex(index);
    setDraftItems(load.items.map((item) => ({ ...item })));
    setPlannedItems(load.items.map((item) => ({ ...item })));
    setPackingError(null);
  };

  const updateDraftItem = (
    itemIndex: number,
    field: keyof Item,
    value: string | number | boolean
  ) => {
    setDraftItems((items) =>
      items.map((item, index) =>
        index === itemIndex ? { ...item, [field]: value } : item
      )
    );
  };

  const removeDraftItem = (itemIndex: number) => {
    setDraftItems((items) => items.filter((_, index) => index !== itemIndex));
  };

  const addDraftItem = () => {
    setDraftItems((items) => {
      const usedIds = new Set(items.map((item) => item.id));
      let nextNumber = 1;
      let nextId = `NEW-${nextNumber}`;
      while (usedIds.has(nextId)) {
        nextNumber += 1;
        nextId = `NEW-${nextNumber}`;
      }

      return [
        ...items,
        {
          id: nextId,
          name: "New item",
          length: 100,
          width: 100,
          height: 100,
          weightKg: 10,
          qty: 1,
          canStackOnTop: true,
        },
      ];
    });
  };

  const planAgain = () => {
    try {
      packItemsBest(draftItems, selectedLoad.truck);
      setPlannedItems(draftItems.map((item) => ({ ...item })));
      setPackingError(null);
    } catch (error) {
      setPackingError(
        error instanceof Error ? error.message : "The item data is invalid."
      );
    }
  };



  const isSequenceValid = isLoadingSequenceValid(
    packingResult.loadingSequence,
    selectedLoad.truck.length
  );

  const totalItems = plannedItems.reduce(
    (total, item) => total + item.qty,
    0
  );

  const loadedCount = packingResult.loadedItems.length;
  const leftBehindCount = packingResult.leftBehindItems.length;
  const loadedWeight = packingResult.totalLoadedWeight;
  const maxWeight = selectedLoad.truck.maxWeightKg;
  const volumeUtilization = packingResult.volumeUsedPercentage;
  const weightUtilization = (loadedWeight / maxWeight) * 100;

  const getReasonClass = (reason: string) => {
    switch (reason) {
      case "TOO_BIG":
        return "reason-too-big";
      case "OVER_WEIGHT":
        return "reason-over-weight";
      case "NO_SPACE":
        return "reason-no-space";
      default:
        return "";
    }
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <Container size={23} />
          </div>
          <div>
            <h1>TRUXE</h1>
            <span>LOAD PLANNER</span>
          </div>
        </div>

        <div className="header-right">
          <span className="system-status">
            <span className="status-dot" />
            Planning System Active
          </span>
        </div>
      </header>

      <div className="dashboard">
        <section className="page-heading">
          <div>
            <span className="eyebrow">LOGISTICS MANAGEMENT</span>
            <h2>Mixed Load Planner</h2>
            <p>
              Optimize truck space, manage cargo and plan loading sequences.
            </p>
          </div>

          <div className="load-picker">
            <label htmlFor="load-select">SELECT SHIPMENT</label>
            <select
              id="load-select"
              value={selectedLoadIndex}
              onChange={(event) => handleLoadChange(Number(event.target.value))}
            >
              {loads.map((load, index) => (
                <option key={load.name} value={index}>
                  Load {index + 1} - {load.name}
                </option>
              ))}
            </select>
          </div>
        </section>

        <section className="shipment-panel">
          <div className="shipment-title">
            <div className="section-icon">
              <Truck size={21} />
            </div>
            <div>
              <span className="eyebrow">CURRENT SHIPMENT</span>
              <h3>{selectedLoad.name}</h3>
            </div>
          </div>

          <div className="truck-specs">
            <div className="spec-item">
              <span>Length</span>
              <strong>{selectedLoad.truck.length.toLocaleString()} mm</strong>
            </div>
            <div className="spec-item">
              <span>Width</span>
              <strong>{selectedLoad.truck.width.toLocaleString()} mm</strong>
            </div>
            <div className="spec-item">
              <span>Height</span>
              <strong>{selectedLoad.truck.height.toLocaleString()} mm</strong>
            </div>
            <div className="spec-item">
              <span>Max Capacity</span>
              <strong>{maxWeight.toLocaleString()} kg</strong>
            </div>
            <div className="spec-item">
              <span>Item Types</span>
              <strong>{plannedItems.length}</strong>
            </div>
          </div>
        </section>

        <section className="content-panel item-editor-panel">
          <div className="panel-heading">
            <div className="panel-icon">
              <Package size={20} />
            </div>
            <div>
              <h3>Edit Shipment Items</h3>
              <p>Change quantities or dimensions, then run the planner again.</p>
            </div>
            <div className="item-editor-actions">
              <button type="button" className="secondary-button" onClick={addDraftItem}>
                Add Item
              </button>
              <button type="button" className="primary-button" onClick={planAgain}>
                Plan Again
              </button>
            </div>
          </div>

          {packingError && (
            <div className="packing-error" role="alert">
              {packingError}
            </div>
          )}

          <div className="item-editor-table">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>ID</th>
                  <th>Length mm</th>
                  <th>Width mm</th>
                  <th>Height mm</th>
                  <th>Weight kg</th>
                  <th>Qty</th>
                  <th>Stackable</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {draftItems.map((item, index) => (
                  <tr key={item.id}>
                    <td>
                      <input
                        aria-label={`${item.id} name`}
                        value={item.name}
                        onChange={(event) =>
                          updateDraftItem(index, "name", event.target.value)
                        }
                      />
                    </td>
                    <td>
                      <span className="instance-id">{item.id}</span>
                    </td>
                    {(["length", "width", "height"] as const).map((field) => (
                      <td key={field}>
                        <input
                          aria-label={`${item.id} ${field}`}
                          type="number"
                          min="1"
                          value={item[field]}
                          onChange={(event) =>
                            updateDraftItem(index, field, Number(event.target.value))
                          }
                        />
                      </td>
                    ))}
                    <td>
                      <input
                        aria-label={`${item.id} weight`}
                        type="number"
                        min="0"
                        value={item.weightKg}
                        onChange={(event) =>
                          updateDraftItem(index, "weightKg", Number(event.target.value))
                        }
                      />
                    </td>
                    <td>
                      <input
                        aria-label={`${item.id} quantity`}
                        type="number"
                        min="0"
                        step="1"
                        value={item.qty}
                        onChange={(event) =>
                          updateDraftItem(index, "qty", Number(event.target.value))
                        }
                      />
                    </td>
                    <td>
                      <input
                        aria-label={`${item.id} can stack on top`}
                        type="checkbox"
                        checked={item.canStackOnTop}
                        onChange={(event) =>
                          updateDraftItem(index, "canStackOnTop", event.target.checked)
                        }
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="remove-item-button"
                        onClick={() => removeDraftItem(index)}
                        aria-label={`Remove ${item.name}`}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="summary-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">PERFORMANCE OVERVIEW</span>
              <h3>Packing Summary</h3>
            </div>
            <span className="strategy-badge">
              Best Plan: {packingStrategyLabels[bestPacking.strategy]}
            </span>
          </div>

          <div className="summary-grid">
            <SummaryCard
              title="Total Items"
              value={totalItems.toLocaleString()}
              subtitle="Items in shipment"
              icon={<Package size={21} />}
              color="blue"
            />
            <SummaryCard
              title="Loaded Items"
              value={loadedCount.toLocaleString()}
              subtitle="Successfully placed"
              icon={<CheckCircle2 size={21} />}
              color="green"
            />
            <SummaryCard
              title="Left Behind"
              value={leftBehindCount.toLocaleString()}
              subtitle="Items not loaded"
              icon={<AlertTriangle size={21} />}
              color="orange"
            />
            <SummaryCard
              title="Loaded Weight"
              value={`${loadedWeight.toLocaleString()} kg`}
              subtitle={`Maximum ${maxWeight.toLocaleString()} kg`}
              icon={<Weight size={21} />}
              color="purple"
            />
          </div>
        </section>

        <section className="utilization-grid">
          <UtilizationCard
            title="Weight Utilization"
            value={weightUtilization}
            detail={`${loadedWeight.toLocaleString()} / ${maxWeight.toLocaleString()} kg`}
            icon={<Weight size={19} />}
          />
          <UtilizationCard
            title="Volume Utilization"
            value={volumeUtilization}
            detail="Truck cargo volume used"
            icon={<Box size={19} />}
          />
        </section>

        <section className="content-panel visualization-panel">
          <div className="panel-heading">
            <div className="panel-icon">
              <Layers size={20} />
            </div>
            <div>
              <h3>Truck Visualization</h3>
              <p>Visual overview of loaded cargo positions</p>
            </div>
          </div>

          <div className="visualization-content">
            <TruckVisualization
              truck={selectedLoad.truck}
              items={packingResult.loadedItems}
              itemTypes={plannedItems}
            />
          </div>
        </section>

        <section className="content-panel sequence-panel">
          <div className="panel-heading">
            <div className="panel-icon">
              <ArrowUpRight size={20} />
            </div>
            <div>
              <h3>Loading Sequence</h3>
              <p>Step-by-step cargo loading instructions</p>
            </div>
            <span
              className={`validation-badge ${
                isSequenceValid ? "valid" : "invalid"
              }`}
            >
              {isSequenceValid ? "Sequence Valid" : "Sequence Invalid"}
            </span>
          </div>

          <div className="sequence-content">
            <LoadingSequence
              key={selectedLoad.name}
              truck={selectedLoad.truck}
              sequence={packingResult.loadingSequence}
              itemTypes={plannedItems}
            />
          </div>
        </section>

        <section className="content-panel left-behind-panel">
          <div className="panel-heading">
            <div className="panel-icon warning-icon">
              <AlertTriangle size={20} />
            </div>
            <div>
              <h3>Left Behind Items</h3>
              <p>Items that could not be placed in this truck</p>
            </div>
            <span className="count-badge">{leftBehindCount} items</span>
          </div>

          {packingResult.leftBehindItems.length === 0 ? (
            <div className="empty-state">
              <CheckCircle2 size={30} />
              <strong>All items successfully loaded!</strong>
              <span>No items were left behind.</span>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Item Name</th>
                    <th>Instance ID</th>
                     <th>Weight (kg)</th>
                    <th>Rejection Reason</th>
                    <th>Details</th>
                  </tr>
                </thead>
                
<tbody>
  {packingResult.leftBehindItems.map((item) => (
    <tr key={item.instanceId}>
      <td className="item-name">{item.name}</td>

      <td>
        <span className="instance-id">
          {item.instanceId}
        </span>
      </td>

      <td className="weight-cell">
        {item.weightKg.toLocaleString("en-IN")} kg
      </td>

      <td>
        <span
          className={`reason-badge ${getReasonClass(item.reason)}`}
        >
          {item.reason.replace("_", " ")}
        </span>
      </td>

      <td className="details-cell">{item.details}</td>
    </tr>
  ))}
</tbody>

              </table>
            </div>
          )}
        </section>

        <footer className="app-footer">
          <span>TRUXE Mixed Load Planner</span>
          <span>Smart Cargo Planning & Optimization</span>
        </footer>
      </div>
    </main>
  );
}

function SummaryCard({
  title,
  value,
  subtitle,
  icon,
  color,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <article className={`summary-card ${color}`}>
      <div className="card-top">
        <span>{title}</span>
        <div className="card-icon">{icon}</div>
      </div>
      <strong className="card-value">{value}</strong>
      <span className="card-subtitle">{subtitle}</span>
    </article>
  );
}

function UtilizationCard({
  title,
  value,
  detail,
  icon,
}: {
  title: string;
  value: number;
  detail: string;
  icon: React.ReactNode;
}) {
  const safeValue = Math.max(0, Math.min(value, 100));

  return (
    <article className="utilization-card">
      <div className="utilization-heading">
        <div className="utilization-title">
          <span className="utilization-icon">{icon}</span>
          <strong>{title}</strong>
        </div>
        <strong className="utilization-value">{value.toFixed(2)}%</strong>
      </div>

      <div
        className="progress-track"
        role="progressbar"
        aria-label={title}
        aria-valuenow={safeValue}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="progress-fill"
          style={{ width: `${safeValue}%` }}
        />
      </div>
      <span className="utilization-detail">{detail}</span>
    </article>
  );
}

export default App;
