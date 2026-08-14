import { useState } from "react";
import { Node } from "./primitives/Node";
import { Arrow } from "./primitives/Arrow";

type Mode = "strong" | "weak";

const CONFIGS: Record<Mode, { w: number[]; r: number[]; label: string }> = {
  strong: { w: [0, 1], r: [1, 2], label: "W = 2, R = 2, N = 3  (W + R > N)" },
  weak: { w: [0], r: [2], label: "W = 1, R = 1, N = 3  (W + R ≤ N)" },
};

const REPLICA_X = [30, 220, 410];

export default function QuorumDiagram() {
  const [mode, setMode] = useState<Mode>("strong");
  const cfg = CONFIGS[mode];
  const overlap = cfg.w.filter((i) => cfg.r.includes(i));

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Quorum configuration">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "strong"}
          className={`diagram-toggle${mode === "strong" ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("strong")}
        >
          Strong quorum
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "weak"}
          className={`diagram-toggle${mode === "weak" ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("weak")}
        >
          Weak quorum
        </button>
      </div>

      <svg viewBox="0 0 580 220" width="100%" role="img" aria-label={cfg.label}>
        <Node x={230} y={0} width={140} label="Client write" sublabel={`to ${cfg.w.length} replicas`} state="healthy" />
        <Node x={230} y={176} width={140} label="Client read" sublabel={`from ${cfg.r.length} replicas`} state="healthy" />

        {REPLICA_X.map((x, i) => {
          const isW = cfg.w.includes(i);
          const isR = cfg.r.includes(i);
          const isOverlap = overlap.includes(i);
          const role = [isW && "write", isR && "read"].filter(Boolean).join(" + ") || "idle";
          return (
            <g key={i}>
              {isW ? <Arrow x1={300} y1={48} x2={x + 70} y2={70} state={isOverlap ? "healthy" : "neutral"} /> : null}
              {isR ? <Arrow x1={x + 70} y1={118} x2={300} y2={176} state={isOverlap ? "healthy" : "neutral"} /> : null}
              <Node
                x={x}
                y={70}
                width={140}
                label={`Replica ${i}`}
                sublabel={role}
                state={isOverlap ? "healthy" : "neutral"}
              />
            </g>
          );
        })}
      </svg>

      <p style={{ fontFamily: "var(--font-sans)", fontSize: "var(--text-sm)", color: "var(--diagram-text-muted)", margin: "8px 0 0" }}>
        {overlap.length > 0
          ? `${cfg.label} — the write set and read set are guaranteed to overlap, so at least one replica you read from has the latest write.`
          : `${cfg.label} — no overlap is guaranteed between the write and read sets, so a read can land entirely on replicas that never received the latest write.`}
      </p>
    </div>
  );
}
