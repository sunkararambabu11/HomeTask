
import { useState } from "react";
import type {
  Item,
  PlacedItem,
  Truck,
} from "../types/packing.types";
import TruckVisualization from "../planner/TruckVisualization";

interface LoadingSequenceProps {
  truck: Truck;
  sequence: PlacedItem[];
  itemTypes: Item[];
}

function LoadingSequence({
  truck,
  sequence,
  itemTypes,
}: LoadingSequenceProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const visibleItems = sequence.slice(0, currentStep);

  const currentItem = sequence[currentStep];

  const isCompleted = currentStep === sequence.length;

  const handleNext = () => {
    setCurrentStep((step) =>
      Math.min(step + 1, sequence.length)
    );
  };

  const handleBack = () => {
    setCurrentStep((step) =>
      Math.max(step - 1, 0)
    );
  };

  return (
    <section className="loading-sequence">
      <div
        className="sequence-controls"
      >
        <h3>
          Step {currentStep} of {sequence.length}
        </h3>

        <div
          className="sequence-progress-track"
        >
          <div
            className="sequence-progress-fill"
            style={{
              width: `${
                sequence.length === 0
                  ? 0
                  : (currentStep / sequence.length) * 100
              }%`,
            }}
          />
        </div>

        {currentStep === 0 ? (
          <p>Ready to start loading.</p>
        ) : isCompleted ? (
          <p style={{ color: "#16a34a", fontWeight: "bold" }}>
            All items loaded successfully!
          </p>
        ) : currentItem ? (
          <div>
            <h3>Next Item: {currentItem.name}</h3>

            <p>Instance ID: {currentItem.instanceId}</p>

            <p>
              Position: X: {currentItem.position.x} mm,
              Y: {currentItem.position.y} mm,
              Z: {currentItem.position.z} mm
            </p>

            <p>
              Dimensions: {currentItem.length} ×{" "}
              {currentItem.width} × {currentItem.height} mm
            </p>

            <p>Weight: {currentItem.weightKg} kg</p>
          </div>
        ) : null}

        <div
          className="sequence-actions"
        >
          <button
            onClick={handleBack}
            disabled={currentStep === 0}
            className="sequence-back"
          >
            Back
          </button>

          <button
            onClick={handleNext}
            disabled={isCompleted || sequence.length === 0}
            className="sequence-next"
          >
            Next
          </button>
        </div>
      </div>

      {/* Show truck state for current step */}
      <div className="loading-progress">
        <h3>Truck Loading Progress</h3>
        <TruckVisualization
          truck={truck}
          items={visibleItems}
          itemTypes={itemTypes}
        />
      </div>

      <div className="sequence-list">
        <h3>Complete Loading Sequence</h3>
        <ol>
          {sequence.map((item) => (
            <li key={item.instanceId}>
              <div className="sequence-item-heading">
                <strong>{item.name}</strong>
                <span>{item.instanceId}</span>
              </div>
              <p>
                Position: X {item.position.x} mm | Y {item.position.y} mm |
                Z {item.position.z} mm
              </p>
              <p>
                Size: {item.length} × {item.width} × {item.height} mm |
                Weight: {item.weightKg} kg
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default LoadingSequence;
