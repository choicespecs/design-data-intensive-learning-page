import { useState } from "react";
import { Node } from "./primitives/Node";
import { Arrow } from "./primitives/Arrow";

type Mode = "snapshot" | "serializable";

export default function WriteSkewDiagram() {
  const [mode, setMode] = useState<Mode>("snapshot");
  const isSerializable = mode === "serializable";

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Isolation level">
        <button
          type="button"
          role="tab"
          aria-selected={!isSerializable}
          className={`diagram-toggle${!isSerializable ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("snapshot")}
        >
          Snapshot isolation
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isSerializable}
          className={`diagram-toggle${isSerializable ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("serializable")}
        >
          Serializable
        </button>
      </div>

      <svg viewBox="0 0 600 230" width="100%" role="img" aria-label={isSerializable ? "Serializable prevents write skew" : "Snapshot isolation allows write skew"}>
        <Node x={210} y={0} width={180} label="On-call roster" sublabel="2 doctors on call" state="healthy" />

        <Node x={10} y={80} width={170} label="Txn A: Dr. Alice" sublabel="reads: 2 on call" />
        <Node x={420} y={80} width={170} label="Txn B: Dr. Bob" sublabel="reads: 2 on call" />
        <Arrow x1={260} y1={48} x2={100} y2={80} label="read" state="healthy" />
        <Arrow x1={350} y1={48} x2={500} y2={80} label="read" state="healthy" />

        <Node
          x={10}
          y={170}
          width={170}
          label="Alice: off call"
          sublabel="commits"
          state="warning"
        />
        <Node
          x={420}
          y={170}
          width={170}
          label={isSerializable ? "Bob: ABORTED" : "Bob: off call"}
          sublabel={isSerializable ? "must retry" : "commits"}
          state="warning"
        />
        <Arrow x1={95} y1={128} x2={95} y2={170} label="write" state="warning" />
        <Arrow
          x1={505}
          y1={128}
          x2={505}
          y2={170}
          label={isSerializable ? "blocked" : "write"}
          state="warning"
          dashed={isSerializable}
        />
      </svg>

      <p style={{ fontFamily: "var(--font-sans)", fontSize: "var(--text-sm)", color: "var(--diagram-text-muted)", margin: "8px 0 0" }}>
        {isSerializable
          ? "Serializable isolation detects that Bob's transaction depends on data Alice's commit invalidated, and aborts it — Bob retries, re-reads '1 on call', and correctly stays on call. The invariant holds."
          : "Both transactions read '2 on call' from the same snapshot and each independently decides it's safe to go off call. Both commit — the roster silently drops to zero, and no doctor is on call."}
      </p>
    </div>
  );
}
