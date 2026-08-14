import { useState } from "react";
import { Node } from "./primitives/Node";
import { Arrow } from "./primitives/Arrow";
import { InfoPanel } from "./primitives/InfoPanel";

const NODE_INFO: Record<string, string> = {
  Input: `"the cat sat." / "the dog ran." — split across workers`,
  "Map A": 'emits (the,1) (cat,1) (sat,1)',
  "Map B": 'emits (the,1) (dog,1) (ran,1)',
  Shuffle: "groups by key across the cluster: the:[1,1], cat:[1], sat:[1], dog:[1], ran:[1]",
  "Reduce A": "sums: the → 2, cat → 1",
  "Reduce B": "sums: dog → 1, ran → 1, sat → 1",
  Output: "the:2, cat:1, sat:1, dog:1, ran:1",
};

export default function MapReduceDiagram() {
  const [selected, setSelected] = useState<string | null>(null);
  const handleClick = (label: string) => () => setSelected(label);

  return (
    <div>
      <svg viewBox="0 0 660 220" width="100%" role="img" aria-label="MapReduce word count pipeline">
        <Node x={0} y={86} width={80} label="Input" onClick={handleClick("Input")} />

        <Arrow x1={80} y1={100} x2={130} y2={64} />
        <Arrow x1={80} y1={112} x2={130} y2={148} />
        <Node x={130} y={40} width={110} label="Map A" state="healthy" onClick={handleClick("Map A")} />
        <Node x={130} y={124} width={110} label="Map B" state="healthy" onClick={handleClick("Map B")} />

        <Arrow x1={240} y1={64} x2={290} y2={100} />
        <Arrow x1={240} y1={148} x2={290} y2={112} />
        <Node x={290} y={86} width={110} label="Shuffle" state="healthy" onClick={handleClick("Shuffle")} />

        <Arrow x1={400} y1={100} x2={450} y2={64} />
        <Arrow x1={400} y1={112} x2={450} y2={148} />
        <Node x={450} y={40} width={110} label="Reduce A" state="healthy" onClick={handleClick("Reduce A")} />
        <Node x={450} y={124} width={110} label="Reduce B" state="healthy" onClick={handleClick("Reduce B")} />

        <Arrow x1={560} y1={64} x2={600} y2={100} />
        <Arrow x1={560} y1={148} x2={600} y2={112} />
        <Node x={580} y={86} width={80} label="Output" onClick={handleClick("Output")} />
      </svg>

      <InfoPanel label={selected} content={selected ? NODE_INFO[selected] : null} hint="Click a stage for the concrete word-count data flowing through it." />

      <p style={{ fontFamily: "var(--font-sans)", fontSize: "var(--text-sm)", color: "var(--diagram-text-muted)", margin: "8px 0 0" }}>
        Map tasks run fully in parallel with no coordination; only the shuffle step moves data between workers.
      </p>
    </div>
  );
}
