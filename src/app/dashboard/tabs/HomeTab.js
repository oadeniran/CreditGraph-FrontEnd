"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import NetworkArt from "@/components/NetworkArt";
import { Icon } from "@/components/Brand";
import { useChain } from "@/lib/chainContext";
import { bpsToPct, formatCountdown, usdc } from "@/lib/format";
import { DetailsList, LoadNotice, showUSDC } from "../MarketPanels";

export default function HomeTab({ dash, walletAddress, requestWallet }) {
  const { activeChain } = useChain();
  const { user, loading, error, refetch, working, setActiveModal, setAmount, setSelectedLoan } = dash;
  const hasIdentity = Boolean(user?.has_identity);
  const pending = user?.pending_score;
  const pendingUntil = pending && !pending.finalized ? pending.finalize_after : null;
  const [remaining, setRemaining] = useState(null);

  useEffect(() => {
    if (!pendingUntil) return;
    const update = () => setRemaining(Math.max(0, pendingUntil - Math.floor(Date.now() / 1000)));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [pendingUntil]);

  function openBorrow() {
    setAmount("");
    setActiveModal("borrow");
  }

  return (
    <>
      <section className="feature accounthero">
        <div>
          {activeChain && <span className={`badge ${activeChain.isTestnet ? "neutral" : "amber"}`}>{activeChain.name}</span>}
          <h1>My credit</h1>
          <p>{hasIdentity ? `${usdc(user.headroom_usdc)} available to borrow.` : "View your credit line, manage borrowing and track repayment."}</p>
          <div className="actions">
            {!walletAddress && <button className="btn primary" onClick={() => requestWallet()}>Connect wallet</button>}
            {hasIdentity && <button className="btn primary" onClick={openBorrow} disabled={working || !user.headroom_usdc}>Borrow USDC</button>}
            {user?.has_identity === false && <Link className="btn primary" href="/dashboard/identity">Create identity <Icon name="arrow" /></Link>}
            <Link className="btn subtle" href="/docs/borrow">Borrower guide <Icon name="link" /></Link>
            <Link className="btn subtle" href="/docs/underwriting">How underwriting works <Icon name="link" /></Link>
          </div>
        </div>
        <div className="ring" aria-hidden="true"><NetworkArt /></div>
      </section>
      {walletAddress && <LoadNotice label="Credit profile" loading={loading} error={error} retry={refetch} stale={hasIdentity} />}
      <div className="bodygrid">
        <section className="card">
          <h2>Credit line</h2>
          <DetailsList rows={[
            ["Borrowing headroom", showUSDC(user?.headroom_usdc)],
            ["Credit limit", showUSDC(user?.available_limit_usdc)],
            ["Score and tier", user?.credit_score?.score ? `${user.credit_score.score} · Tier ${user.credit_score.tier}` : "—"],
            ["Wallet balance", showUSDC(user?.usdc_balance)],
          ]} />
          {hasIdentity && <div className="actions topgap">
            <button className="btn subtle" onClick={dash.handleRefreshScore} disabled={working}>Refresh score</button>
            {activeChain?.isTestnet && <button className="btn subtle" onClick={dash.handleFaucet} disabled={working}>Get test USDC</button>}
          </div>}
        </section>
        <section className="card">
          <h2>Score progress</h2>
          {pendingUntil ? <>
            <p>Score {pending.score} · Tier {pending.tier}</p>
            <p>{remaining === null ? "Checking the challenge window…" : remaining > 0 ? `Finalizes in ${formatCountdown(remaining)}` : "Ready to finalize."}</p>
            <button className="btn primary topgap" onClick={dash.handleFinalizeScore} disabled={working || remaining !== 0}>Finalize score</button>
          </> : <>
            <p>{user?.graduation?.streak != null
              ? `${user.graduation.streak} consecutive on-time repayments.`
              : "Review scoring factors and progress from Identity."}</p>
            <Link className="btn subtle topgap" href="/dashboard/identity">View identity <Icon name="arrow" /></Link>
          </>}
        </section>
      </div>
      <section className="card ledger topgap">
        <div className="cardhead"><h2>Active loans</h2><Link className="btn subtle" href="/dashboard/activity">View activity <Icon name="arrow" /></Link></div>
        {user?.active_loans?.length > 0 ? (
          <div className="tablewrap">
            <table>
              <thead><tr>{["Loan", "Outstanding", "APR", "Status", "Action"].map((name) => <th key={name} scope="col">{name}</th>)}</tr></thead>
              <tbody>{user.active_loans.map((loan) => {
                const outstanding = loan.outstanding_total_usdc ?? loan.outstanding_principal_usdc;
                return <tr key={loan.loan_id}>
                  <td>#{loan.loan_id}</td><td>{showUSDC(outstanding)}</td><td>{bpsToPct(loan.apr_bps)}</td>
                  <td><span className={`badge ${loan.state === "Late" ? "amber" : "neutral"}`}>{loan.state}</span></td>
                  <td><button className="btn primary" disabled={working} onClick={() => {
                    setSelectedLoan(loan.loan_id);
                    setAmount(Number.isFinite(outstanding) ? String(Math.floor(outstanding * 1e6) / 1e6) : "");
                    setActiveModal("repay");
                  }}>Repay loan</button></td>
                </tr>;
              })}</tbody>
            </table>
          </div>
        ) : <p>{walletAddress ? (loading ? "Loading your loans…" : "No active loans to display.") : "Your open loans will appear here after you connect."}</p>}
      </section>
    </>
  );
}
