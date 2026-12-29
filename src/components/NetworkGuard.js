"use client";

import { useEffect, useState } from "react";
import { wallet } from "@/lib/wallet";
import { useChain } from "@/lib/chainContext";
import { Icon } from "@/components/Brand";
import { toast } from "@/lib/toast";

export default function NetworkGuard({ walletAddress, disabled }) {
  const { activeChainKey, activeChain } = useChain();
  const [walletNetwork, setWalletNetwork] = useState(null);
  const [switching, setSwitching] = useState(false);

  useEffect(() => {
    if (!walletAddress || !activeChainKey) return;
    let active = true;
    let checkId = 0;
    async function check() {
      const request = ++checkId;
      const correct = await wallet.isOnCorrectNetwork().catch(() => false);
      if (active && request === checkId) setWalletNetwork({ key: activeChainKey, address: walletAddress, correct });
    }
    check();
    const unsubscribe = wallet.onChainChange(check);
    return () => { active = false; unsubscribe?.(); };
  }, [activeChainKey, walletAddress]);

  if (!activeChain || !walletAddress || walletNetwork?.key !== activeChainKey
    || walletNetwork.address !== walletAddress || walletNetwork.correct) return null;

  async function switchNetwork() {
    setSwitching(true);
    try {
      await wallet.switchToCorrectNetwork();
      const correct = await wallet.isOnCorrectNetwork();
      setWalletNetwork({ key: activeChainKey, address: walletAddress, correct });
    } catch (error) {
      toast.error("Could not switch network", error.message);
    } finally {
      setSwitching(false);
    }
  }

  return (
    <div className="hint warn inline-network" role="status">
      <span>Your wallet needs <strong>{activeChain.name}</strong> to sign transactions.
        {!activeChain.isTestnet && " This network uses real funds."}</span>
      <button className="btn subtle" type="button" disabled={disabled || switching} onClick={switchNetwork}>
        <Icon name="network" /> {switching ? "Switching…" : "Switch wallet network"}
      </button>
    </div>
  );
}
