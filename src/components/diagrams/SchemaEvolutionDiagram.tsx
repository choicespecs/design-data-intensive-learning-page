import { useState } from "react";
import { Node } from "./primitives/Node";
import { Arrow } from "./primitives/Arrow";

type Mode = "compatible" | "breaking";

export default function SchemaEvolutionDiagram() {
  const [mode, setMode] = useState<Mode>("compatible");
  const isBreaking = mode === "breaking";

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Schema change type">
        <button
          type="button"
          role="tab"
          aria-selected={!isBreaking}
          className={`diagram-toggle${!isBreaking ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("compatible")}
        >
          Compatible change
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isBreaking}
          className={`diagram-toggle${isBreaking ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("breaking")}
        >
          Breaking change
        </button>
      </div>

      <svg viewBox="0 0 720 240" width="100%" role="img" aria-label={isBreaking ? "Reused field tag breaks old code" : "New optional field stays compatible"}>
        <Node x={20} y={10} width={170} label="New code (v2)" sublabel="writes the message" state="healthy" />
        <Node
          x={270}
          y={90}
          width={190}
          label="Message on the wire"
          sublabel={isBreaking ? "tag 4: reused ⚠" : "tag 4: promo_code (new)"}
          state={isBreaking ? "warning" : "healthy"}
        />
        <Node
          x={20}
          y={170}
          width={170}
          label="Old code (v1)"
          sublabel={isBreaking ? "misreads tag 4" : "ignores tag 4 safely"}
          state={isBreaking ? "warning" : "healthy"}
        />

        <Arrow x1={105} y1={58} x2={330} y2={90} label="encodes" state="healthy" />
        <Arrow x1={330} y1={138} x2={105} y2={170} label="decodes" state={isBreaking ? "warning" : "healthy"} />

        <Node
          x={560}
          y={90}
          width={140}
          label={isBreaking ? "notes field" : "still v1 shape"}
          sublabel={isBreaking ? "used to be tag 4" : "unaffected"}
          state="neutral"
        />
        {isBreaking ? <Arrow x1={560} y1={114} x2={460} y2={114} dashed label="tag collides" state="warning" /> : null}
      </svg>

      <p style={{ fontFamily: "var(--font-sans)", fontSize: "var(--text-sm)", color: "var(--diagram-text-muted)", margin: "8px 0 0" }}>
        {isBreaking
          ? "Tag 4 used to mean a 'notes' string that was deleted and forgotten. Reusing tag 4 for the new 'promo_code' field makes old code decode a promo code as if it were leftover notes text — silent, hard-to-trace corruption."
          : "Tag 4 has never been used before. Old code (v1) simply doesn't know about it and skips it — new code (v2) reads it fine. Nothing breaks in either direction during the rollout."}
      </p>
    </div>
  );
}
