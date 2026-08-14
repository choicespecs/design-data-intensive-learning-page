import { useState } from "react";
import { Node } from "./primitives/Node";
import { Arrow } from "./primitives/Arrow";
import { Timeline } from "./primitives/Timeline";

type Mode = "batch" | "stream";

export default function BatchStreamDiagram() {
  const [mode, setMode] = useState<Mode>("batch");
  const isBatch = mode === "batch";

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Processing model">
        <button
          type="button"
          role="tab"
          aria-selected={isBatch}
          className={`diagram-toggle${isBatch ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("batch")}
        >
          Batch
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!isBatch}
          className={`diagram-toggle${!isBatch ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("stream")}
        >
          Stream
        </button>
      </div>

      <svg viewBox="0 0 700 190" width="100%" role="img" aria-label={`${isBatch ? "Batch" : "Stream"} processing dataflow`}>
        {isBatch ? (
          <>
            <Node x={0} y={70} width={110} label="Input files" sublabel="bounded" />
            <Arrow x1={110} y1={94} x2={165} y2={94} label="map" />
            <Node x={165} y={70} width={110} label="Map" state="healthy" />
            <Arrow x1={275} y1={94} x2={345} y2={94} label="shuffle" />
            <Node x={345} y={70} width={110} label="Reduce" state="healthy" />
            <Arrow x1={455} y1={94} x2={575} y2={94} label="write" />
            <Node x={575} y={70} width={115} label="Output files" />
          </>
        ) : (
          <>
            <Node x={0} y={70} width={130} label="Event producer" sublabel="unbounded" />
            <Arrow x1={130} y1={94} x2={215} y2={94} label="publish" />
            <Node x={215} y={70} width={130} label="Message log" state="healthy" sublabel="e.g. Kafka" />
            <Arrow x1={345} y1={94} x2={430} y2={94} label="consume" />
            <Node x={430} y={70} width={140} label="Stream processor" state="healthy" />
            <Arrow x1={570} y1={94} x2={625} y2={94} label="update" state="healthy" />
            <Node x={630} y={70} width={65} height={48} label="View" state="healthy" />
          </>
        )}
      </svg>

      {isBatch ? (
        <svg viewBox="0 0 700 60" width="100%" role="img" aria-hidden="true">
          <Timeline
            width={680}
            y={30}
            events={[
              { t: 0, label: "run @ 2am", state: "healthy" },
              { t: 0.5, label: "run @ 2am +1d", state: "healthy" },
              { t: 1, label: "run @ 2am +2d", state: "healthy" },
            ]}
            axisLabel="time →"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 700 60" width="100%" role="img" aria-hidden="true">
          <Timeline
            width={680}
            y={30}
            events={[
              { t: 0, label: "event", state: "healthy" },
              { t: 0.2, label: "event", state: "healthy" },
              { t: 0.45, label: "event", state: "healthy" },
              { t: 0.7, label: "event", state: "healthy" },
              { t: 0.95, label: "event", state: "healthy" },
            ]}
            axisLabel="continuous →"
          />
        </svg>
      )}

      <p style={{ fontFamily: "var(--font-sans)", fontSize: "var(--text-sm)", color: "var(--diagram-text-muted)", margin: "8px 0 0" }}>
        {isBatch
          ? "Batch jobs run on a bounded, known dataset on a schedule — high throughput, simple reasoning about correctness, but results are only ever as fresh as the last run."
          : "Stream processors consume an unbounded, continuously arriving sequence of events — results update in near real time, at the cost of much harder reasoning about ordering, late-arriving events, and exactly-once semantics."}
      </p>
    </div>
  );
}
