import { useState } from "react";
import { Node } from "./primitives/Node";
import { Arrow } from "./primitives/Arrow";
import { Timeline } from "./primitives/Timeline";

type Mode = "sync" | "async";

export default function ReplicationDiagram() {
  const [mode, setMode] = useState<Mode>("async");
  const isAsync = mode === "async";

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Replication mode">
        <button
          type="button"
          role="tab"
          aria-selected={!isAsync}
          className={`diagram-toggle${!isAsync ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("sync")}
        >
          Synchronous
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isAsync}
          className={`diagram-toggle${isAsync ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("async")}
        >
          Asynchronous
        </button>
      </div>

      <svg viewBox="0 0 620 238" width="100%" role="img" aria-label={`${isAsync ? "Asynchronous" : "Synchronous"} leader-based replication`}>
        <Node x={10} y={90} width={120} label="Leader" state="healthy" />

        <Arrow x1={140} y1={100} x2={260} y2={44} label="write" state="healthy" />
        <Node x={260} y={20} width={150} label="Follower A" sublabel="acked" state="healthy" />

        <Arrow x1={140} y1={130} x2={260} y2={166} label="write" dashed={isAsync} state={isAsync ? "warning" : "healthy"} />
        <Node
          x={260}
          y={146}
          width={150}
          label="Follower B"
          sublabel={isAsync ? "lagging" : "acked"}
          state={isAsync ? "warning" : "healthy"}
        />

        <Arrow x1={410} y1={35} x2={470} y2={70} state="healthy" />
        {!isAsync ? <Arrow x1={410} y1={165} x2={470} y2={95} state="healthy" /> : null}
        <Node
          x={470}
          y={70}
          width={140}
          label="Client ack"
          sublabel={isAsync ? "immediate" : "waits for both"}
          state="healthy"
        />

        {isAsync ? (
          <Timeline
            width={560}
            y={205}
            events={[
              { t: 0, label: "write", state: "neutral" },
              { t: 0.25, label: "leader acks client", state: "healthy" },
              { t: 1, label: "Follower B catches up", state: "warning" },
            ]}
            axisLabel="time →"
          />
        ) : null}
      </svg>

      <p style={{ fontFamily: "var(--font-sans)", fontSize: "var(--text-sm)", color: "var(--diagram-text-muted)", margin: "8px 0 0" }}>
        {isAsync
          ? "The leader acknowledges the client as soon as it's written locally — writes are fast, but a crashed leader can lose the most recent writes, and reads from Follower B can return stale data during the lag window."
          : "The leader waits for every follower to confirm before acknowledging the client — no data is lost if the leader crashes, but one slow or unreachable follower stalls every write."}
      </p>
    </div>
  );
}
