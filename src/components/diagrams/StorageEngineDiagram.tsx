import { useState } from "react";
import { Node } from "./primitives/Node";
import { Arrow } from "./primitives/Arrow";
import { InfoPanel } from "./primitives/InfoPanel";

type Mode = "btree" | "lsm";

const NODE_INFO: Record<string, string> = {
  "Client write": "The application issues a write request.",
  WAL: "Write-ahead log: append-only, ensures durability if the process crashes mid-write.",
  "B-Tree page": "In-place update of a fixed-size page, typically 4 KB — one random disk write per update.",
  Disk: "The final, durable home of the data.",
  Memtable: "In-memory sorted structure holding the most recent writes.",
  "SSTable (new)": "Immutable, sorted file flushed to disk once the memtable fills up.",
  Compaction: "Background process that merges SSTables and discards overwritten or deleted keys.",
};

export default function StorageEngineDiagram() {
  const [mode, setMode] = useState<Mode>("btree");
  const [selected, setSelected] = useState<string | null>(null);

  const selectMode = (m: Mode) => {
    setMode(m);
    setSelected(null);
  };

  const handleClick = (label: string) => () => setSelected(label);

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Storage engine">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "btree"}
          className={`diagram-toggle${mode === "btree" ? " diagram-toggle--active" : ""}`}
          onClick={() => selectMode("btree")}
        >
          B-Tree
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "lsm"}
          className={`diagram-toggle${mode === "lsm" ? " diagram-toggle--active" : ""}`}
          onClick={() => selectMode("lsm")}
        >
          LSM-Tree
        </button>
      </div>

      <svg viewBox="0 0 640 220" width="100%" role="img" aria-label={`${mode === "btree" ? "B-Tree" : "LSM-Tree"} write path`}>
        {mode === "btree" ? (
          <>
            <Node x={10} y={86} width={130} label="Client write" onClick={handleClick("Client write")} />
            <Arrow x1={140} y1={110} x2={225} y2={44} label="append" />
            <Arrow x1={140} y1={110} x2={225} y2={154} label="update" />
            <Node x={225} y={20} width={110} label="WAL" state="healthy" onClick={handleClick("WAL")} />
            <Node x={225} y={130} width={130} label="B-Tree page" state="warning" onClick={handleClick("B-Tree page")} />
            <Arrow x1={280} y1={68} x2={280} y2={130} dashed label="fsync" />
            <Arrow x1={355} y1={110} x2={430} y2={86} />
            <Node x={430} y={62} width={110} label="Disk" onClick={handleClick("Disk")} />
          </>
        ) : (
          <>
            <Node x={10} y={86} width={130} label="Client write" onClick={handleClick("Client write")} />
            <Arrow x1={140} y1={110} x2={225} y2={44} label="append" />
            <Arrow x1={140} y1={110} x2={225} y2={110} label="write" />
            <Node x={225} y={20} width={110} label="WAL" state="healthy" onClick={handleClick("WAL")} />
            <Node x={225} y={86} width={110} label="Memtable" state="healthy" onClick={handleClick("Memtable")} />
            <Arrow x1={335} y1={110} x2={410} y2={110} label="flush (full)" />
            <Node x={410} y={86} width={130} label="SSTable (new)" onClick={handleClick("SSTable (new)")} />
            <Arrow x1={475} y1={134} x2={475} y2={170} dashed label="merges" state="warning" />
            <Node x={410} y={172} width={130} label="Compaction" state="warning" onClick={handleClick("Compaction")} />
          </>
        )}
      </svg>

      <InfoPanel label={selected} content={selected ? NODE_INFO[selected] : null} />

      <p style={{ fontFamily: "var(--font-sans)", fontSize: "var(--text-sm)", color: "var(--diagram-text-muted)", margin: "8px 0 0" }}>
        {mode === "btree"
          ? "Every write updates a page in place — reads stay fast and predictable, but each write costs a random disk access."
          : "Writes only ever append — fast and sequential. The tradeoff is paid later, during background compaction and on reads that must check multiple SSTables."}
      </p>
    </div>
  );
}
