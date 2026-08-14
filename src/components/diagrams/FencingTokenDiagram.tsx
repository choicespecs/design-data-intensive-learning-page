import { useState } from "react";
import { Node } from "./primitives/Node";
import { Arrow } from "./primitives/Arrow";

type Mode = "unfenced" | "fenced";

export default function FencingTokenDiagram() {
  const [mode, setMode] = useState<Mode>("unfenced");
  const isFenced = mode === "fenced";

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Fencing">
        <button
          type="button"
          role="tab"
          aria-selected={!isFenced}
          className={`diagram-toggle${!isFenced ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("unfenced")}
        >
          Without fencing
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isFenced}
          className={`diagram-toggle${isFenced ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("fenced")}
        >
          With fencing tokens
        </button>
      </div>

      <svg viewBox="0 0 600 220" width="100%" role="img" aria-label={isFenced ? "Fencing tokens reject the stale leader" : "Both leaders write without fencing"}>
        <Node x={10} y={10} width={190} label="Old leader" sublabel="token=1, GC-paused → resumes" state="warning" />
        <Node x={400} y={10} width={190} label="New leader" sublabel="token=2, elected while paused" state="healthy" />

        <Node
          x={205}
          y={140}
          width={190}
          label="Storage"
          sublabel={isFenced ? "rejects token < 2" : "accepted both writes"}
          state={isFenced ? "healthy" : "warning"}
        />

        <Arrow
          x1={100}
          y1={58}
          x2={260}
          y2={140}
          label={isFenced ? "write (token=1) — rejected" : "write (token=1)"}
          state="warning"
          dashed={isFenced}
        />
        <Arrow x1={500} y1={58} x2={350} y2={140} label="write (token=2)" state="healthy" />
      </svg>

      <p style={{ fontFamily: "var(--font-sans)", fontSize: "var(--text-sm)", color: "var(--diagram-text-muted)", margin: "8px 0 0" }}>
        {isFenced
          ? "Every write carries the token issued with the writer's leadership lease. Storage remembers the highest token it has seen and rejects anything lower — so the old leader's write, even though it genuinely believes it's still in charge, is safely refused."
          : "The old leader was paused long enough for the cluster to correctly elect a new one — but when it resumes, it still believes it's the leader and writes anyway. Storage has no way to tell the two writes apart, and accepts both."}
      </p>
    </div>
  );
}
