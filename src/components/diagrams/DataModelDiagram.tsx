import { useState } from "react";
import { Node } from "./primitives/Node";
import { Arrow } from "./primitives/Arrow";

type Mode = "relational" | "document" | "graph";

const LABELS: Record<Mode, string> = {
  relational: "Relational",
  document: "Document",
  graph: "Graph",
};

export default function DataModelDiagram() {
  const [mode, setMode] = useState<Mode>("relational");

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Data model">
        {(Object.keys(LABELS) as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            className={`diagram-toggle${mode === m ? " diagram-toggle--active" : ""}`}
            onClick={() => setMode(m)}
          >
            {LABELS[m]}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 600 220" width="100%" role="img" aria-label={`${LABELS[mode]} model of the same order`}>
        {mode === "relational" ? (
          <>
            <Node x={20} y={30} width={160} label="customers" sublabel="id, name" state="healthy" />
            <Node x={220} y={30} width={160} label="orders" sublabel="id, customer_id" state="healthy" />
            <Node x={420} y={30} width={160} label="line_items" sublabel="order_id, sku, qty" state="healthy" />
            <Arrow x1={220} y1={54} x2={180} y2={54} label="FK" />
            <Arrow x1={420} y1={54} x2={380} y2={54} label="FK" />
          </>
        ) : null}

        {mode === "document" ? (
          <>
            <Node x={140} y={10} width={320} height={190} label="" state="healthy" />
            <text x={300} y={34} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="13">
              order_8891
            </text>
            <Node x={165} y={50} width={270} height={40} label="customer" sublabel="{ name, email }" />
            <Node x={165} y={100} width={125} height={50} label="lineItems[0]" sublabel="TSHIRT-M" />
            <Node x={310} y={100} width={125} height={50} label="lineItems[1]" sublabel="MUG-01" />
          </>
        ) : null}

        {mode === "graph" ? (
          <>
            <Node x={230} y={10} width={140} label="Order #8891" state="healthy" />
            <Node x={30} y={110} width={150} label="Priya Shah" sublabel="customer" state="healthy" />
            <Node x={230} y={140} width={140} label="T-Shirt M" sublabel="line item" />
            <Node x={420} y={110} width={150} label="Mug" sublabel="line item" />
            <Arrow x1={260} y1={58} x2={140} y2={110} label="PLACED_BY" />
            <Arrow x1={300} y1={58} x2={300} y2={140} label="CONTAINS" />
            <Arrow x1={340} y1={58} x2={470} y2={110} label="CONTAINS" />
          </>
        ) : null}
      </svg>

      <p style={{ fontFamily: "var(--font-sans)", fontSize: "var(--text-sm)", color: "var(--diagram-text-muted)", margin: "8px 0 0" }}>
        {mode === "relational"
          ? "Normalized and joinable — great for ad-hoc queries across the data, at the cost of needing a join to reconstruct one order."
          : mode === "document"
            ? "Denormalized into one tree — fast to fetch, natural to model, but a second order referencing the same customer duplicates their data."
            : "Relationships are first-class — traversing from order to customer to other orders they've placed is a direct edge walk, not a join."}
      </p>
    </div>
  );
}
