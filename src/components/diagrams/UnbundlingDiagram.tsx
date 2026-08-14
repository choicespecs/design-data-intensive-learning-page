import { useState } from "react";
import { Node } from "./primitives/Node";
import { Arrow } from "./primitives/Arrow";
import { InfoPanel } from "./primitives/InfoPanel";

const NODE_INFO: Record<string, string> = {
  "App writes": "The application only ever writes to the system of record.",
  "Event log": "Durable, ordered log of every change (e.g. Kafka, or CDC off the primary database).",
  "Search index": "Derived, optimized for full-text queries — rebuildable from the log at any time.",
  "Analytics DB": "Derived, optimized for large aggregate scans — a columnar store like ClickHouse or BigQuery.",
  "Cache / view": "Derived, optimized for low-latency point reads on a hot subset of data.",
};

export default function UnbundlingDiagram() {
  const [selected, setSelected] = useState<string | null>(null);
  const handleClick = (label: string) => () => setSelected(label);

  return (
    <div>
      <svg viewBox="0 0 620 220" width="100%" role="img" aria-label="Unbundling the database around an event log">
        <Node x={245} y={0} width={130} label="App writes" onClick={handleClick("App writes")} />
        <Arrow x1={310} y1={48} x2={310} y2={70} />
        <Node x={225} y={70} width={170} label="Event log" sublabel="system of record" state="healthy" onClick={handleClick("Event log")} />

        <Arrow x1={260} y1={118} x2={130} y2={160} />
        <Arrow x1={310} y1={118} x2={310} y2={160} />
        <Arrow x1={360} y1={118} x2={490} y2={160} />

        <Node x={20} y={160} width={180} label="Search index" onClick={handleClick("Search index")} />
        <Node x={225} y={160} width={170} label="Analytics DB" onClick={handleClick("Analytics DB")} />
        <Node x={420} y={160} width={180} label="Cache / view" onClick={handleClick("Cache / view")} />
      </svg>

      <InfoPanel label={selected} content={selected ? NODE_INFO[selected] : null} />

      <p style={{ fontFamily: "var(--font-sans)", fontSize: "var(--text-sm)", color: "var(--diagram-text-muted)", margin: "8px 0 0" }}>
        Every derived system subscribes to the same log instead of being written to directly — each one is provably reconstructable from it, and none of them can drift into being a second, conflicting source of truth.
      </p>
    </div>
  );
}
