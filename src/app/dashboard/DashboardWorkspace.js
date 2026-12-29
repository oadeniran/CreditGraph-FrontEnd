"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brand, Icon } from "@/components/Brand";
import ChainSwitcher from "@/components/ChainSwitcher";
import NetworkGuard from "@/components/NetworkGuard";
import Dialog from "@/components/Dialog";
import TxModal from "@/components/TxModal";
import BorrowModal from "@/components/modals/BorrowModal";
import RepayModal from "@/components/modals/RepayModal";
import VouchModal from "@/components/modals/VouchModal";
import { useChain } from "@/lib/chainContext";
import { shortAddress } from "@/lib/format";
import { dashboardSections } from "./sections";
import { LoadNotice } from "./MarketPanels";
import { useDashboard } from "./useDashboard";
import useWalletSession from "./useWalletSession";
import HomeTab from "./tabs/HomeTab";
import HistoryTab from "./tabs/HistoryTab";
import PoolTab from "./tabs/PoolTab";
import MarketTab from "./tabs/MarketTab";
import ProfileTab from "./tabs/ProfileTab";
import AttestationsTab from "./tabs/AttestationsTab";

function WorkspaceLinks({ links, current, label }) {
  return <nav className="ux-nav" aria-label={label}>
    {links.map(({ key, label: title, href }) => (
      <Link key={key} href={href} aria-current={key === current ? "page" : undefined}>
        <span className="uicon"><Icon name={key} /></span>{title}
      </Link>
    ))}
  </nav>;
}

export default function DashboardWorkspace({ children }) {
  const pathname = usePathname();
  const { activeChain, activeChainKey, ready, registryError, retryRegistry } = useChain();
  const session = useWalletSession();
  const { walletAddress } = session;
  const dash = useDashboard(walletAddress);
  const [walletDialog, setWalletDialog] = useState(false);
  const [interactionBusy, setInteractionBusy] = useState(false);
  const onConnection = useRef(null);
  const section = dashboardSections.find(({ href }) => href === pathname);
  const current = section?.key;

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("connect") !== "1") return;
    setWalletDialog(true);
    url.searchParams.delete("connect");
    window.history.replaceState(null, "", url);
  }, []);

  function requestWallet(then) {
    if (walletAddress) {
      then?.(walletAddress);
      return;
    }
    onConnection.current = then ?? null;
    setWalletDialog(true);
  }

  function closeWallet() {
    onConnection.current = null;
    setWalletDialog(false);
  }

  async function connect() {
    const address = await session.connect();
    if (!address) return;
    const then = onConnection.current;
    closeWallet();
    then?.(address);
  }

  const busy = dash.working || interactionBusy;
  const walletButton = walletAddress ? shortAddress(walletAddress) : "Connect wallet";
  const shared = { walletAddress, requestWallet, dash };
  return (
    <>
      <a className="btn skip-link" href="#main">Skip to content</a>
      <div className="ux-shell">
        <aside className="ux-side">
          <Link href="/" aria-label="CreditGraph home"><Brand /></Link>
          <div className="side-label">Explore</div>
          <WorkspaceLinks links={dashboardSections.slice(0, 2)} current={current} label="Explore" />
          <div className="side-label">Account</div>
          <WorkspaceLinks links={dashboardSections.slice(2)} current={current} label="Account" />
          <nav className="ux-nav side-docs" aria-label="Help">
            <Link href="/docs"><span className="uicon"><Icon name="docs" /></span>Documentation</Link>
          </nav>
        </aside>
        <div className="workspace-content">
          <header className="ux-top">
            <div className="breadcrumb"><Link href="/dashboard">App</Link><span aria-hidden="true">/</span><strong>{section?.label}</strong></div>
            <div className="controls">
              <ChainSwitcher disabled={busy} />
              <button className={`btn ${walletAddress ? "wallet-chip" : "primary"}`} disabled={busy || session.walletLoading}
                onClick={() => { onConnection.current = null; setWalletDialog(true); }}>
                <Icon name="wallet" />{session.walletLoading ? "Checking wallet…" : walletButton}
              </button>
            </div>
          </header>
          <main className="app ux-main" id="main">
            {!ready && <LoadNotice label={registryError ? "Network discovery" : "Loading networks…"}
              error={registryError} loading={!registryError} retry={retryRegistry} />}
            <NetworkGuard walletAddress={walletAddress} disabled={busy} />
            {current === "markets" && <MarketTab key={activeChainKey} {...shared} setInteractionBusy={setInteractionBusy} />}
            {current === "pool" && <PoolTab {...shared} user={dash.user} tx={dash.tx} refetchUser={dash.refetch} />}
            {current === "credit" && <HomeTab {...shared} />}
            {current === "activity" && <HistoryTab {...shared} />}
            {current === "identity" && <ProfileTab {...shared} disconnectWallet={session.disconnect} />}
            {current === "vouches" && <AttestationsTab {...shared} />}
            {children}
            <footer className="footer"><Link href="/docs">Protocol documentation <Icon name="link" /></Link></footer>
          </main>
        </div>
      </div>
      {walletDialog && <Dialog title={walletAddress ? "Connected wallet" : "Connect wallet"} busy={session.connecting} onClose={closeWallet}>
        {walletAddress ? <>
          <p className="wallet-chip">{walletAddress}</p>
          <button type="button" className="btn subtle topgap" onClick={() => { session.disconnect(); closeWallet(); }}>Disconnect wallet</button>
        </> : <>
          <p>Connect an EVM wallet to see your positions and manage actions{activeChain ? " on " + activeChain.name : ""}.</p>
          {session.connectError && <p className="hint warn topgap" role="alert">{session.connectError}</p>}
          <div className="actions topgap">
            <button type="button" className="btn primary" disabled={session.connecting} onClick={connect}>
              <Icon name="wallet" />{session.connecting ? "Waiting for wallet…" : "Connect wallet"}
            </button>
            <button type="button" className="btn subtle" disabled={session.connecting} onClick={closeWallet}>Keep browsing</button>
          </div>
        </>}
      </Dialog>}
      {dash.activeModal === "borrow" && <BorrowModal user={dash.user} amount={dash.amount} setAmount={dash.setAmount}
        onConfirm={dash.handleBorrow} onCancel={() => dash.setActiveModal(null)} isSubmitting={busy} />}
      {dash.activeModal === "repay" && <RepayModal loanId={dash.selectedLoan} amount={dash.amount} setAmount={dash.setAmount}
        onConfirm={dash.handleRepay} onCancel={() => dash.setActiveModal(null)} isSubmitting={busy} />}
      {dash.activeModal === "vouch" && <VouchModal amount={dash.amount} setAmount={dash.setAmount}
        targetAddress={dash.targetAddress} setTargetAddress={dash.setTargetAddress}
        onConfirm={dash.handleVouch} onCancel={() => dash.setActiveModal(null)} isSubmitting={busy} />}
      <TxModal state={dash.tx.state} chainKey={dash.txChainKey ?? activeChainKey}
        onClose={() => { dash.tx.reset(); dash.refetch(); }} />
    </>
  );
}
