import { useState } from "react";

type Mode = "average" | "percentiles";

// A realistic right-skewed latency distribution: most requests are fast,
// with a long tail of slow ones. Counts are bucketed by response time (ms).
const BUCKETS = [
  { ms: 10, count: 20 },
  { ms: 30, count: 45 },
  { ms: 50, count: 70 },
  { ms: 70, count: 90 },
  { ms: 90, count: 100 },
  { ms: 110, count: 85 },
  { ms: 130, count: 60 },
  { ms: 150, count: 35 },
  { ms: 170, count: 20 },
  { ms: 190, count: 12 },
  { ms: 220, count: 8 },
  { ms: 260, count: 5 },
  { ms: 320, count: 3 },
  { ms: 420, count: 2 },
];

const TOTAL = BUCKETS.reduce((sum, b) => sum + b.count, 0);
const AVERAGE_MS = Math.round(BUCKETS.reduce((sum, b) => sum + b.count * b.ms, 0) / TOTAL);

function percentileIndex(p: number) {
  const target = (p / 100) * TOTAL;
  let cumulative = 0;
  for (let i = 0; i < BUCKETS.length; i++) {
    cumulative += BUCKETS[i].count;
    if (cumulative >= target) return i;
  }
  return BUCKETS.length - 1;
}

const P50_INDEX = percentileIndex(50);
const P95_INDEX = percentileIndex(95);
const P99_INDEX = percentileIndex(99);

const CHART_LEFT = 20;
const CHART_WIDTH = 560;
const BASELINE_Y = 170;
const MAX_BAR_HEIGHT = 130;
const GAP = 4;
const BAR_WIDTH = (CHART_WIDTH - GAP * (BUCKETS.length - 1)) / BUCKETS.length;
const MAX_COUNT = Math.max(...BUCKETS.map((b) => b.count));

function barX(i: number) {
  return CHART_LEFT + i * (BAR_WIDTH + GAP);
}

function barCenterX(i: number) {
  return barX(i) + BAR_WIDTH / 2;
}

export default function LatencyDistributionDiagram() {
  const [mode, setMode] = useState<Mode>("average");
  const isPercentiles = mode === "percentiles";

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Response time view">
        <button
          type="button"
          role="tab"
          aria-selected={!isPercentiles}
          className={`diagram-toggle${!isPercentiles ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("average")}
        >
          Average
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isPercentiles}
          className={`diagram-toggle${isPercentiles ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("percentiles")}
        >
          Percentiles
        </button>
      </div>

      <svg viewBox="0 0 600 220" width="100%" role="img" aria-label={isPercentiles ? "Response time percentiles" : "Average response time"}>
        <line x1={CHART_LEFT} y1={BASELINE_Y} x2={CHART_LEFT + CHART_WIDTH} y2={BASELINE_Y} stroke="var(--diagram-border)" strokeWidth={1} />

        {BUCKETS.map((b, i) => {
          const height = (b.count / MAX_COUNT) * MAX_BAR_HEIGHT;
          const inTail = i >= P95_INDEX;
          const fill = isPercentiles && inTail ? "var(--diagram-state-warning)" : "var(--diagram-text-muted)";
          return (
            <rect
              key={b.ms}
              x={barX(i)}
              y={BASELINE_Y - height}
              width={BAR_WIDTH}
              height={height}
              fill={fill}
              opacity={isPercentiles ? 1 : 0.55}
              rx={1.5}
            />
          );
        })}

        {!isPercentiles ? (
          <g>
            <line
              x1={barCenterX(P50_INDEX)}
              y1={20}
              x2={barCenterX(P50_INDEX)}
              y2={BASELINE_Y}
              stroke="var(--diagram-state-healthy)"
              strokeWidth={1.5}
              strokeDasharray="4 4"
            />
            <text x={barCenterX(P50_INDEX)} y={14} textAnchor="middle" fill="var(--diagram-state-healthy)" fontFamily="var(--font-mono)" fontSize="12">
              avg: {AVERAGE_MS}ms
            </text>
          </g>
        ) : (
          <>
            {[
              { index: P50_INDEX, label: "p50", value: BUCKETS[P50_INDEX].ms, color: "var(--diagram-state-healthy)" },
              { index: P95_INDEX, label: "p95", value: BUCKETS[P95_INDEX].ms, color: "var(--diagram-text)" },
              { index: P99_INDEX, label: "p99", value: BUCKETS[P99_INDEX].ms, color: "var(--diagram-state-warning)" },
            ].map((marker) => (
              <g key={marker.label}>
                <line
                  x1={barCenterX(marker.index)}
                  y1={20}
                  x2={barCenterX(marker.index)}
                  y2={BASELINE_Y}
                  stroke={marker.color}
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                />
                <text x={barCenterX(marker.index)} y={14} textAnchor="middle" fill={marker.color} fontFamily="var(--font-mono)" fontSize="12">
                  {marker.label}: {marker.value}ms
                </text>
              </g>
            ))}
          </>
        )}

        <text x={CHART_LEFT + CHART_WIDTH} y={196} textAnchor="end" fill="var(--diagram-text-muted)" fontFamily="var(--font-sans)" fontSize="11">
          response time →
        </text>
      </svg>

      <p style={{ fontFamily: "var(--font-sans)", fontSize: "var(--text-sm)", color: "var(--diagram-text-muted)", margin: "8px 0 0" }}>
        {isPercentiles
          ? "The p99 marker sits deep in the tail — your slowest 1% of requests are more than double the median, even though the distribution looks fine at a glance."
          : `The average (${AVERAGE_MS}ms) sits right in the thick of the distribution and looks perfectly healthy — it tells you nothing about the long tail of slow requests hiding to the right.`}
      </p>
    </div>
  );
}
