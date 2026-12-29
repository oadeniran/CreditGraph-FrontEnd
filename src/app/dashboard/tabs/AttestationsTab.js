"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Dialog from "@/components/Dialog";
import { Icon } from "@/components/Brand";
import { txCoordinator } from "@/lib/blockchain";
import { useChain } from "@/lib/chainContext";
import { formatCountdown, relativeTime, shortAddress, usdc } from "@/lib/format";
import { DetailsList, LoadNotice, PageHeading } from "../MarketPanels";

export default function AttestationsTab({ walletAddress, requestWallet, dash }) {
  const { activeChain, activeChainKey } = useChain();
  const [view, setView] = useState("given");
  const [vouchRequested, setVouchRequested] = useState(null);
  const [selected, setSelected] = useState(null);
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));
  const { user, loading, error, refetch, tx, working } = dash;
  const given = user?.attestations_given ?? [];
  const received = user?.attestations_received ?? [];
  const rows = view === "given" ? given : received;
  const selectedBond = selected?.chain === activeChainKey ? given.find((a) => a.attestation_id === selected.id) : null;

  useEffect(() => {
    if (!given.length && !received.length) return;
    const timer = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(timer);
  }, [given.length, received.length]);

  useEffect(() => {
    if (vouchRequested !== walletAddress || !user?.has_identity) return;
    setVouchRequested(null);
    dash.setAmount("");
    dash.setTargetAddress("");
    dash.setActiveModal("vouch");
    // Resume only after the connected walletâ€™s network-specific identity is loaded.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [walletAddress, user?.has_identity, vouchRequested]);

  function startVouch() {
    if (walletAddress && !user?.has_identity) return;
    requestWallet((address) => setVouchRequested(address));
  }

  async function manageBond() {
    const reclaim = selectedBond.revoke_unlock_at > 0;
    const id = selectedBond.attestation_id;
    if (reclaim && selectedBond.revoke_unlock_at > now) return;
    setSelected(null);
    await tx.run({
      title: reclaim ? "Reclaim bond" : "Request revocation",
      needsApproval: false,
      steps: [
        { stage: "signing", fn: () => Promise.resolve() },
        { stage: "confirming", fn: () => reclaim ? txCoordinator.finalizeRevoke(id, walletAddress) : txCoordinator.requestRevoke(id, walletAddress) },
        { stage: "indexing", fn: () => new Promise((resolve) => setTimeout(resolve, 800)) },
      ],
      onSuccess: refetch,
      successMessage: reclaim ? "Eligible bond returned to your wallet." : "The revocation cooldown has started.",
    });
  }

  return (
    <>
      <PageHeading title="Vouches" description={`Back a borrower with a USDC bond and track your attestations${activeChain ? " on " + activeChain.name : ""}.`} />
      {walletAddress && <LoadNotice label="Attestations" loading={loading} error={error} retry={refetch} stale={Boolean(user)} />}
      <div className="metrics">
        {[
          ["Bonded by you", usdc(given.filter((a) => a.active).reduce((total, a) => total + (a.bond_usdc || 0), 0))],
          ["Bonds backing you", usdc(received.filter((a) => a.active).reduce((total, a) => total + (a.bond_usdc || 0), 0))],
          ["Active vouches given", given.filter((a) => a.active).length],
          ["In cooldown", given.filter((a) => a.active && a.revoke_unlock_at > now).length],
        ].map(([label, value]) => <div className="metric" key={label}><small>{label}</small><strong>{user?.has_identity ? value : "â€”"}</strong></div>)}
      </div>
      <div className="bodygrid">
        <section className="card ledger">
          <div className="cardhead"><h2>Your attestations</h2>
            <button className="btn primary" type="button" onClick={startVouch} disabled={working || (Boolean(walletAddress) && !user?.has_identity)}>
              {walletAddress ? "Create vouch" : "Connect wallet"}
            </button>
          </div>
          <div className="seg" aria-label="Attestation direction">
            <button type="button" aria-pressed={view === "given"} onClick={() => setView("given")}>Given</button>
            <button type="button" aria-pressed={view === "received"} onClick={() => setView("received")}>Received</button>
          </div>
          {user?.has_identity === false && <p className="topgap">Create a network identity to vouch. <Link className="green" href="/dashboard/identity">Go to Identity</Link></p>}
          {!rows.length ? <p className="topgap">{walletAddress ? "No attestations in this view." : "Connect to view your bonded attestations."}</p> : (
            <div className="tablewrap topgap">
              <table>
                <thead><tr>{["Wallet", "Bond", "Weight", "Status", "Action"].map((label) => <th key={label} scope="col">{label}</th>)}</tr></thead>
                <tbody>{rows.map((bond) => {
                  const elapsed = Math.max(0, now - bond.created_at);
                  const duration = bond.expires_at - bond.created_at;
                  const weight = duration > 0 && bond.active && now < bond.expires_at ? `${(100 - 50 * Math.min(1, elapsed / duration)).toFixed(0)}%` : "â€”";
                  const status = !bond.active ? "Inactive" : bond.revoke_unlock_at > now ? "Cooldown"
                    : bond.revoke_unlock_at > 0 ? "Reclaimable" : now >= bond.expires_at ? "Expired" : "Active";
                  return <tr key={bond.attestation_id}>
                    <td>{shortAddress(view === "given" ? bond.subject_address : bond.attester_address)}</td>
                    <td>{usdc(bond.bond_usdc)}</td><td>{weight}</td>
                    <td><span className={`badge ${status === "Cooldown" ? "amber" : "neutral"}`}>{status}</span></td>
                    <td>{view === "given" && bond.active && <button className="btn subtle" disabled={working}
                      onClick={() => setSelected({ id: bond.attestation_id, chain: activeChainKey })}>Manage bond</button>}</td>
                  </tr>;
                })}</tbody>
              </table>
            </div>
          )}
        </section>
        <section className="card"><h2>Bond risk</h2>
          <p>A vouch locks USDC. The bond can be slashed if the borrower defaults. Revocation can start a cooldown before an eligible bond becomes reclaimable.</p>
          <Link className="btn subtle topgap" href="/docs/vouches">Read the vouch guide <Icon name="link" /></Link>
        </section>
      </div>
      {selectedBond && <Dialog title="Manage bond" onClose={() => setSelected(null)}>
        <DetailsList rows={[
          ["Bond", usdc(selectedBond.bond_usdc)],
          ["Recipient", shortAddress(selectedBond.subject_address)],
          ["Expiry", relativeTime(selectedBond.expires_at) || "â€”"],
        ]} />
        {selectedBond.revoke_unlock_at > now
          ? <p className="hint warn topgap">Reclaim available in {formatCountdown(selectedBond.revoke_unlock_at - now)}.</p>
          : <button className="btn primary topgap" onClick={manageBond}>
              {selectedBond.revoke_unlock_at > 0 ? "Reclaim bond" : "Request revocation"}
            </button>}
      </Dialog>}
    </>
  );
}
