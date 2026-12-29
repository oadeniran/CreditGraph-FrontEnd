import { bpsToPct, usdc } from "@/lib/format";

const unavailable = "—";

export const showUSDC = (value) => Number.isFinite(value) ? usdc(value) : unavailable;
export const showRate = (value) => Number.isFinite(value) ? bpsToPct(value) : unavailable;

export function PageHeading({ title, description, children }) {
  return (
    <div className="title">
      {children && <div className="section-kicker">{children}</div>}
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
  );
}

export function LoadNotice({ label, error, retry, loading, stale }) {
  if (error) {
    return (
      <div className="hint warn public-error" role="status">
        <span>{stale ? `${label} could not refresh. Showing the last successful read.` : `${label} is temporarily unavailable.`}</span>
        {retry && <button type="button" className="btn subtle" onClick={retry}>Retry</button>}
      </div>
    );
  }
  if (loading) {
    return <div className="status" role="status"><span className="spin" aria-hidden="true" />{label}</div>;
  }
  return null;
}

export function PoolMetrics({ stats, loading }) {
  return (
    <div className="metrics stats-placeholder" aria-busy={loading}>
      {[
        ["Total supplied", showUSDC(stats?.total_assets_usdc)],
        ["Total borrowed", showUSDC(stats?.total_borrowed_usdc)],
        ["Available liquidity", showUSDC(stats?.available_liquidity_usdc)],
        ["Est. supply APR", showRate(stats?.supply_apr_bps)],
      ].map(([label, value], index) => (
        <div className="metric" key={label}>
          <small>{label}</small>
          {loading ? <div className="skeleton" aria-hidden="true" /> : <strong className={index === 3 ? "green" : undefined}>{value}</strong>}
        </div>
      ))}
    </div>
  );
}

export function DetailsList({ rows }) {
  return (
    <dl className="value-list">
      {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
  );
}

export function Utilization({ stats }) {
  const available = Number.isFinite(stats?.utilization_bps);
  const utilization = available ? Math.max(0, Math.min(100, stats.utilization_bps / 100)) : 0;
  return (
    <section className="card">
      <div className="cardhead">
        <h2>Pool utilization</h2>
        <span className="badge neutral">{available ? utilization.toFixed(1) + "%" : unavailable}</span>
      </div>
      <p>Share of supplied USDC currently borrowed.</p>
      <div className="bar" role="img" aria-label={available ? `${utilization.toFixed(1)}% borrowed` : "Utilization unavailable"}>
        <i style={{ width: utilization + "%" }} />
      </div>
      <div className="legend"><span><i className="dot" /> Borrowed</span><span>Available liquidity</span></div>
      <div className="split"><a className="green" href="/docs/rates">How utilization affects rates ↗</a></div>
    </section>
  );
}
