"use client";

import { useState } from "react";
import Link from "next/link";
import Dialog from "@/components/Dialog";
import { Icon } from "@/components/Brand";
import X402DemoWidget from "@/components/X402DemoWidget";
import { api } from "@/lib/api";
import { useChain } from "@/lib/chainContext";
import { useChainData } from "@/lib/useChainData";
import { shortAddress } from "@/lib/format";
import { DetailsList, LoadNotice, PageHeading, PoolMetrics, Utilization, showRate, showUSDC } from "../MarketPanels";
import RateChart from "./RateChart";

export default function MarketTab({ walletAddress, requestWallet, setInteractionBusy }) {
  const { activeChain, activeChainKey, ready, registryError } = useChain();
  const [detail, setDetail] = useState(null);
  const [paymentBusy, setPaymentBusy] = useState(false);
  const overview = useChainData(() => api.getMarketOverview(), [activeChainKey],
    { enabled: ready, pollMs: 30_000, retryMs: 5_000 });
  const pool = useChainData(() => api.getPoolStats(), [activeChainKey],
    { enabled: ready, pollMs: 15_000, retryMs: 5_000 });
  const agents = useChainData(() => api.getAgents(), [activeChainKey],
    { enabled: ready && detail === "reserves", retryMs: 8_000 });
  const stats = pool.data ?? overview.data?.pool;
  const rateCurves = overview.data?.rate_curves;
  const rates = rateCurves?.curves ?? [];
  const details = overview.data;
  const canUseDemo = activeChain?.isTestnet && Boolean(activeChain?.contracts?.X402PaymentRouter);

  function openPaymentDemo() {
    requestWallet(() => setDetail("payments"));
  }

  return (
    <>
      <PageHeading title="Credit markets"
        description={`Explore lending liquidity, rates and credit conditions${activeChain ? " on " + activeChain.name : " across CreditGraph networks"}.`} />
      {ready && <LoadNotice label={pool.loading ? "Loading market data…" : "Market data"} error={pool.error}
        loading={pool.loading} retry={pool.refetch} stale={Boolean(stats)} />}
      <PoolMetrics stats={stats} loading={(!ready && !registryError) || pool.loading} />
      <div className="bodygrid">
        <section className="card market-analytics">
          <div className="cardhead"><h2>Borrow rates</h2><span className="badge neutral">By credit tier</span></div>
          <p>Borrow APR across pool utilization levels.</p>
          {rates.length > 0
            ? <RateChart curves={rateCurves} utilizationBps={stats?.utilization_bps ?? 0} />
            : <LoadNotice label="Rate curve" loading={ready && overview.loading} error={overview.error} retry={overview.refetch} />}
        </section>
        <Utilization stats={stats} />
      </div>
      <section className="card ledger topgap">
        <div className="cardhead">
          <h2>Lending markets</h2>
          {activeChain && <span className={`badge ${activeChain.isTestnet ? "neutral" : "amber"}`}>{activeChain.isTestnet ? "Testnet" : "Mainnet"}</span>}
        </div>
        <div className="tablewrap">
          <table>
            <thead><tr>{["Asset", "Supplied", "Borrowed", "Available", "Supply APR", "Details"].map((label) => <th key={label} scope="col">{label}</th>)}</tr></thead>
            <tbody><tr>
              <td><div className="asset"><span className="coin" aria-hidden="true">$</span>
                <span><span className="tdtitle">USD Coin</span><span className="tdsub">USDC{activeChain && " · " + activeChain.name}</span></span>
              </div></td>
              <td>{showUSDC(stats?.total_assets_usdc)}</td><td>{showUSDC(stats?.total_borrowed_usdc)}</td>
              <td>{showUSDC(stats?.available_liquidity_usdc)}</td><td className="green">{showRate(stats?.supply_apr_bps)}</td>
              <td><Link className="btn subtle" href="/dashboard/pool">View pool <Icon name="arrow" /></Link></td>
            </tr></tbody>
          </table>
        </div>
      </section>
      <div className="bodygrid">
        <section className="card">
          <h2>Borrow rates &amp; tier limits</h2><p>Compare borrowing costs and base limits by tier.</p>
          <div className="actions topgap">
            <button className="btn subtle" onClick={() => setDetail("rates")}>Inspect rate tiers</button>
            <Link className="btn subtle" href="/docs/rates">Rate model <Icon name="link" /></Link>
          </div>
        </section>
        <section className="card">
          <h2>Protocol reserves &amp; underwriters</h2><p>Inspect the insurance fund, treasury allocations and underwriting agents.</p>
          <div className="actions topgap"><button className="btn subtle" onClick={() => setDetail("reserves")}>View protocol details</button></div>
        </section>
      </div>
      {detail === "rates" && (
        <Dialog title="Borrow rates & tier limits" onClose={() => setDetail(null)}>
          <p>Base rates before utilization adjustments.</p>
          <LoadNotice label="Market data" loading={overview.loading} error={overview.error} retry={overview.refetch} />
          {rates.length > 0 && <DetailsList rows={rates.map((tier) => [
            `Tier ${tier.tier}`,
            `${showRate(tier.base_bps)} APR · ${showUSDC(details?.tier_base_limits_usdc?.[tier.tier - 1])}`,
          ])} />}
          <div className="actions topgap"><Link className="btn subtle" href="/docs/rates">Read the rate model</Link></div>
        </Dialog>
      )}
      {detail === "reserves" && (
        <Dialog title="Protocol reserves & underwriters" onClose={() => setDetail(null)}>
          <LoadNotice label="Protocol overview" loading={overview.loading} error={overview.error} retry={overview.refetch} />
          <DetailsList rows={[
            ["Insurance balance", showUSDC(details?.insurance?.balance_usdc)],
            ["Lifetime claims covered", showUSDC(details?.insurance?.total_covered_usdc)],
            ["Treasury to insurance", showRate(details?.treasury?.insurance_bps)],
            ["Treasury to operations", showRate(details?.treasury?.operations_bps)],
            ["Treasury to agents", showRate(details?.treasury?.agent_rewards_bps)],
          ]} />
          <LoadNotice label="Underwriter data" loading={agents.loading} error={agents.error} retry={agents.refetch} />
          {agents.data?.agents?.length > 0 && <DetailsList rows={agents.data.agents.map((agent) => [
            shortAddress(agent.address), `${agent.active ? "Active" : "Offline"} · ${showUSDC(agent.stake_usdc)} staked`,
          ])} />}
          <Link className="btn subtle topgap" href="/docs/agents">About underwriter agents <Icon name="link" /></Link>
          {canUseDemo && <button className="btn subtle topgap" onClick={openPaymentDemo}>
            {walletAddress ? "Open x402 demo" : "Connect wallet for x402 demo"}
          </button>}
        </Dialog>
      )}
      {detail === "payments" && canUseDemo && walletAddress && (
        <Dialog title="x402 payment demo" busy={paymentBusy} onClose={() => setDetail(null)}>
          <X402DemoWidget chainKey={activeChainKey} onBusyChange={(busy) => { setPaymentBusy(busy); setInteractionBusy(busy); }} />
        </Dialog>
      )}
    </>
  );
}
