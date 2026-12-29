"use client";

import { useState } from "react";
import Link from "next/link";
import Dialog from "@/components/Dialog";
import { Icon } from "@/components/Brand";
import { api } from "@/lib/api";
import { useChain } from "@/lib/chainContext";
import { useChainData } from "@/lib/useChainData";
import { shortAddress } from "@/lib/format";
import { DetailsList, LoadNotice, PageHeading, showUSDC } from "../MarketPanels";

export default function ProfileTab({ walletAddress, dash, requestWallet, disconnectWallet }) {
  const { activeChain } = useChain();
  const [reasonHash, setReasonHash] = useState(null);
  const [showCreation, setShowCreation] = useState(false);
  const [showAdvice, setShowAdvice] = useState(false);
  const { user, loading, error, refetch, working } = dash;
  const currentReason = user?.credit_score?.reason_hash;
  const reasonOpen = Boolean(reasonHash && reasonHash === currentReason);
  const reason = useChainData(() => api.getScoreReason(reasonHash), [reasonHash], { enabled: reasonOpen });
  const graduation = user?.graduation;
  const hasIdentity = Boolean(user?.has_identity);

  return (
    <>
      <PageHeading title="Identity" description={`Manage your network-specific credit profile${activeChain ? " on " + activeChain.name : ""}.`} />
      {walletAddress && <LoadNotice label="Credit identity" loading={loading} error={error} retry={refetch} stale={hasIdentity} />}
      <div className="bodygrid">
        <section className="card">
          <h2>Credit identity</h2>
          {hasIdentity ? <>
            <div className="asset topgap">
              <span className="logo"><Icon name="identity" /></span>
              <span><span className="tdtitle">CreditGraph #{user.token_id}</span><span className="tdsub">{shortAddress(walletAddress)} · {activeChain?.name}</span></span>
            </div>
            <DetailsList rows={[
              ["Current score", user.credit_score?.score ?? "—"],
              ["Credit tier", user.credit_score?.tier ? "Tier " + user.credit_score.tier : "—"],
              ["Total limit", showUSDC(user.available_limit_usdc)],
              ["Attestation weight", showUSDC(user.attestation_weight_usdc)],
            ]} />
            <div className="actions topgap">
              {currentReason && <button className="btn primary" onClick={() => setReasonHash(currentReason)}>Score breakdown</button>}
              <button className="btn subtle" disabled={working} onClick={disconnectWallet}>Disconnect wallet</button>
            </div>
          </> : <>
            <p>{user?.has_identity === false
              ? `No identity found for this wallet on ${activeChain?.name}. Create an identity to request an initial score.`
              : "Connect a wallet to check for an existing identity on this network."}</p>
            <div className="actions topgap">
              {!walletAddress && <button className="btn primary" onClick={() => requestWallet()}>Connect wallet</button>}
              {user?.has_identity === false && <button className="btn primary" disabled={working} onClick={() => setShowCreation(true)}>Create identity</button>}
            </div>
          </>}
        </section>
        <section className="card">
          <h2>{hasIdentity ? "Graduation progress" : "About your identity"}</h2>
          {graduation ? <DetailsList rows={[
            ["On-time streak", graduation.streak],
            ["Lifetime on-time", graduation.lifetime_on_time],
            ["Lifetime defaults", graduation.lifetime_defaults],
          ]} /> : <p>A CreditGraph identity is a non-transferable NFT. Credit limits, attestations and repayment history belong to the selected network.</p>}
          {graduation?.to_next_tier > 0 && <p className="topgap">{graduation.to_next_tier} more on-time repayments to the next tier.</p>}
        </section>
      </div>
      <section className="card topgap">
        <h2>Understand your score</h2>
        <p>Review how scoring, repaying loans and eligible vouches can affect your borrowing capacity.</p>
        <div className="actions topgap">
          <Link className="btn subtle" href="/docs/identity">Credit identity guide <Icon name="link" /></Link>
          <Link className="btn subtle" href="/docs/scoring">Scoring inputs and limitations <Icon name="link" /></Link>
          {hasIdentity && <button className="btn subtle" onClick={() => setShowAdvice(true)}>Build credit</button>}
        </div>
      </section>
      {reasonOpen && <Dialog title="Score breakdown" onClose={() => setReasonHash(null)}>
        <LoadNotice label="Score explanation" loading={reason.loading} error={reason.error} retry={reason.refetch} />
        {reason.data && <>
          {reason.data.explainer && <p>{reason.data.explainer}</p>}
          {Object.entries(reason.data.components ?? {}).map(([name, item]) => (
            <section className="split" key={name}>
              <h3>{name.replace(/_/g, " ")}</h3>
              <p>{Math.round(item.value * 100)}% · {Math.round(item.weight * 100)}% weighting</p>
              <p className="minor">{item.note}</p>
            </section>
          ))}
        </>}
      </Dialog>}
      {showCreation && user?.has_identity === false && <Dialog title="Create credit identity" onClose={() => setShowCreation(false)} busy={working}>
        <p className="hint">{activeChain.name} · {activeChain.isTestnet ? "Testnet" : "Mainnet"}</p>
        <p>A non-transferable identity will be minted for {shortAddress(walletAddress)}. CreditGraph will then request an initial underwriting score.</p>
        <button className="btn primary topgap" disabled={working} onClick={async () => {
          await dash.handleCreateIdentityHere();
          setShowCreation(false);
        }}>{working ? "Creating identity…" : "Create identity"}</button>
      </Dialog>}
      {showAdvice && <Dialog title="Build credit" onClose={() => setShowAdvice(false)}>
        <p>Repay loans on time and review your score breakdown to understand the contributing credit signals. Eligible vouches can affect your borrowing limit.</p>
        <Link className="btn subtle topgap" href="/docs/identity">Read the credit guide</Link>
      </Dialog>}
    </>
  );
}
