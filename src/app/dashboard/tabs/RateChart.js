import { bpsToPct } from "@/lib/format";

export default function RateChart({ curves, utilizationBps }) {
  const W = 320;
  const H = 180;
  const PAD_L = 32;
  const PAD_R = 12;
  const PAD_T = 12;
  const PAD_B = 28;

  const kinkBps = curves.kink_bps || 8000;
  const tierCurves = curves.curves || [];

  // Find max APR for Y scale
  let maxAprBps = 0;
  tierCurves.forEach((c) => {
    const baseUtil = c.base_bps + c.slope1_bps;
    const fullUtil = baseUtil + c.slope2_bps;
    if (fullUtil > maxAprBps) maxAprBps = fullUtil;
  });
  if (maxAprBps === 0) maxAprBps = 20000;
  // Round up to nearest 5000 bps for clean grid
  maxAprBps = Math.ceil(maxAprBps / 5000) * 5000;

  const innerW = W - PAD_L - PAD_R;
  const innerH = H - PAD_T - PAD_B;

  const xForBps = (bps) => PAD_L + (bps / 10000) * innerW;
  const yForApr = (bps) => PAD_T + innerH - (bps / maxAprBps) * innerH;

  // Compute curve path: from 0..kink linearly to base+slope1, then to base+slope1+slope2 at 10000
  const curvePath = (c) => {
    const p0 = `M ${xForBps(0)} ${yForApr(c.base_bps)}`;
    const p1 = `L ${xForBps(kinkBps)} ${yForApr(c.base_bps + c.slope1_bps)}`;
    const p2 = `L ${xForBps(10000)} ${yForApr(c.base_bps + c.slope1_bps + c.slope2_bps)}`;
    return `${p0} ${p1} ${p2}`;
  };

  const colors = ["#1d4eae", "#2a64c7", "#6576b6", "#46788a", "#568dc1"];

  return (
    <div>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: 400 }}>
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((p) => (
          <line
            key={p}
            x1={PAD_L}
            x2={W - PAD_R}
            y1={PAD_T + innerH * p}
            y2={PAD_T + innerH * p}
            stroke="#e5e7eb"
            strokeWidth="0.5"
          />
        ))}

        {/* Y axis labels */}
        {[0, 0.5, 1].map((p) => (
          <text
            key={p}
            x={PAD_L - 4}
            y={PAD_T + innerH * (1 - p) + 4}
            fontSize="9"
            textAnchor="end"
            fill="var(--text-muted)"
          >
            {(maxAprBps * p / 100).toFixed(0)}%
          </text>
        ))}

        {/* X axis labels */}
        {[0, 50, 80, 100].map((p) => (
          <text
            key={p}
            x={xForBps(p * 100)}
            y={H - 10}
            fontSize="9"
            textAnchor="middle"
            fill="var(--text-muted)"
          >
            {p}%
          </text>
        ))}

        {/* Kink line */}
        <line
          x1={xForBps(kinkBps)}
          x2={xForBps(kinkBps)}
          y1={PAD_T}
          y2={PAD_T + innerH}
          stroke="#9ca3af"
          strokeWidth="0.5"
          strokeDasharray="3 3"
        />

        {/* Tier curves */}
        {tierCurves.map((c, i) => (
          <path
            key={i}
            d={curvePath(c)}
            fill="none"
            stroke={colors[i] || "#666"}
            strokeWidth="1.5"
          />
        ))}

        {/* Current utilization marker */}
        <line
          x1={xForBps(utilizationBps)}
          x2={xForBps(utilizationBps)}
          y1={PAD_T}
          y2={PAD_T + innerH}
          stroke="var(--primary)"
          strokeWidth="1.5"
        />
        <circle
          cx={xForBps(utilizationBps)}
          cy={PAD_T + 4}
          r="3"
          fill="var(--primary)"
        />
      </svg>

      {/* Legend */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
          marginTop: 8,
          fontSize: 11,
        }}
      >
        {tierCurves.map((c, i) => (
          <div
            key={i}
            style={{ display: "flex", alignItems: "center", gap: 4 }}
          >
            <div
              style={{
                width: 10,
                height: 2,
                background: colors[i] || "#666",
              }}
            />
            <span style={{ color: "var(--text-muted)" }}>Tier {c.tier}</span>
          </div>
        ))}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            marginLeft: "auto",
          }}
        >
          <div
            style={{
              width: 10,
              height: 2,
              background: "var(--primary)",
            }}
          />
          <span style={{ color: "var(--text-muted)" }}>Current util</span>
        </div>
      </div>
    </div>
  );
}