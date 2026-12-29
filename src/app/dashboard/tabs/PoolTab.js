"use client";

import { useState } from "react";
import Link from "next/link";
import Dialog from "@/components/Dialog";
import { Icon } from "@/components/Brand";
import { api } from "@/lib/api";
import { useChain } from "@/lib/chainContext";
import { txCoordinator } from "@/lib/blockchain";
import { useChainData } from "@/lib/useChainData";
import { toast } from "@/lib/toast";
import { DetailsList, LoadNotice, PageHeading, PoolMetrics, Utilization, showRate, showUSDC } from "../MarketPanels";

export default function PoolTab({ walletAddress, user, tx, refetchUser, requestWallet }) {
  const { activeChain, activeChainKey, ready, registryError } = useChain();
  const [form, setForm] = useState(null);
  const [amount, setAmount] = useState("");
  const mode = form?.chain === activeChainKey && form?.address === walletAddress ? form.action : null;
  const pool = useChainData(() => api.getPoolStats(), [activeChainKey],
    { enabled: ready, pollMs: 15_000, retryMs: 5_000 });
  const position = useChainData(() => api.getPoolBalance(walletAddress), [activeChainKey, walletAddress],
    { enabled: ready && Boolean(walletAddress), pollMs: 15_000, retryMs: 5_000 });
  const stats = pool.data;
  const balance = position.data;
  const walletUSDC = balance?.usdc_balance ?? user?.usdc_balance;
  const withdrawalLimit = (balance && stats) ? Math.min(balance.assets_usdc, stats.available_liquidity_usdc) : null;
  const limit = mode === "supply" ? walletUSDC : withdrawalLimit;
  const shareCount = balance?.shares == null ? "—" : (Number(balance.shares) / 1e6).toLocaleString("en-US", { maximumFractionDigits: 6 });

  function showForm(action) {
    requestWallet((address) => {
      setAmount("");
      setForm({ action, chain: activeChainKey, address });
    });
  }

  async function submit(event) {
    event.preventDefault();
    const value = Number(amount);
    if (!/^(?:\d+\.?\d{0,6}|\.\d{1,6})$/.test(amount) || !Number.isFinite(value) || value <= 0) {
      toast.error("Invalid amount", "Enter a positive USDC amount with up to six decimal places.");
      return;
    }
    if (Number.isFinite(limit) && value > limit) {
      toast.error("Amount exceeds available USDC", `The current maximum is ${showUSDC(limit)}.`);
      return;
    }
    setForm(null);
    const supply = mode === "supply";
    await tx.run({
      title: supply ? "Supply USDC" : "Withdraw USDC",
      needsApproval: supply,
      steps: [
        { stage: supply ? "approving" : "signing", fn: () => Promise.resolve() },
        { stage: "confirming", fn: () => supply ? txCoordinator.supply(walletAddress, value) : txCoordinator.withdraw(walletAddress, value) },
        { stage: "indexing", fn: () => new Promise((resolve) => setTimeout(resolve, 800)) },
      ],
      successMessage: supply ? "USDC added to your position." : "USDC returned to your wallet.",
      onSuccess: () => { pool.refetch(); position.refetch(); refetchUser(); },
    });
  }

  return (
    <>
      <PageHeading title="USDC lending pool" description="Supply liquidity, track pool shares and withdraw when liquidity is available.">
        <div className="asset"><span className="coin" aria-hidden="true">$</span>
          {activeChain && <span className="kicker">{activeChain.name}</span>}
        </div>
      </PageHeading>
      {ready && <LoadNotice label="Pool data" error={pool.error} loading={pool.loading} retry={pool.refetch} stale={Boolean(stats)} />}
      <PoolMetrics stats={stats} loading={(!ready && !registryError) || pool.loading} />
      <div className="bodygrid">
        <Utilization stats={stats} />
        <section className="card">
          <h2>Your position</h2>
          <p>{walletAddress ? `USDC supplied on ${activeChain?.name ?? "the selected network"}.` : "Connect a wallet to view your supplied balance and pool shares."}</p>
          {walletAddress && <LoadNotice label="Pool position" loading={position.loading} error={position.error} retry={position.refetch} stale={Boolean(balance)} />}
          <DetailsList rows={[
            ["Supplied balance", showUSDC(balance?.assets_usdc)],
            ["cgUSDC shares", shareCount],
            ["Wallet balance", showUSDC(walletUSDC)],
          ]} />
          <div className="actions topgap">
            <button className="btn primary" type="button" disabled={!ready} onClick={() => showForm("supply")}>Supply USDC</button>
            <button className="btn subtle" type="button" disabled={!ready || (walletAddress && (!withdrawalLimit || position.error))}
              onClick={() => showForm("withdraw")}>Withdraw</button>
          </div>
        </section>
      </div>
      <div className="bodygrid">
        <section className="card">
          <h2>Pool accounting</h2>
          <p>cgUSDC represents a share of the pool. Withdrawals depend on the amount of unborrowed USDC.</p>
          <DetailsList rows={[
            ["Interest collected", showUSDC(stats?.cumulative_interest_usdc)],
            ["Cumulative losses", showUSDC(stats?.cumulative_losses_usdc)],
          ]} />
          <Link className="btn subtle topgap" href="/docs/supply">Supply and withdraw guide <Icon name="link" /></Link>
        </section>
        <section className="card">
          <h2>Estimated supply rate</h2><div className="chart-amount green">{showRate(stats?.supply_apr_bps)}</div>
          <p>The annualized estimate changes with pool activity and utilization.</p>
        </section>
      </div>
      {mode && (
        <Dialog title={mode === "supply" ? "Supply USDC" : "Withdraw USDC"} onClose={() => setForm(null)}>
          <p className="hint dialog-context">{activeChain.name} · {activeChain.isTestnet ? "Testnet" : "Mainnet"}</p>
          <form onSubmit={submit}>
            <label htmlFor="pool-amount">Amount (USDC)</label>
            <input id="pool-amount" className="field" value={amount} onChange={(event) => setAmount(event.target.value)}
              inputMode="decimal" placeholder="0.00" required />
            {Number.isFinite(limit) && <button type="button" className="ghost" onClick={() => setAmount(limit.toFixed(6))}>
              Max {showUSDC(limit)}
            </button>}
            <p>{mode === "supply" ? "You may be asked to approve USDC before confirming your supply." : "Withdrawals depend on pool liquidity at confirmation."}</p>
            <div className="actions topgap">
              <button type="button" className="btn subtle" onClick={() => setForm(null)}>Cancel</button>
              <button type="submit" className="btn primary">{mode === "supply" ? "Confirm supply" : "Confirm withdrawal"}</button>
            </div>
          </form>
        </Dialog>
      )}
    </>
  );
}
