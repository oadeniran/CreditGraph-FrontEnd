"use client";

import { useEffect, useRef, useState } from "react";
import { wallet } from "@/lib/wallet";

const SESSION_KEY = "wallet_address";
function readSession() {
  try { return localStorage.getItem(SESSION_KEY); }
  catch { return null; }
}
function saveSession(address) {
  try {
    if (address) localStorage.setItem(SESSION_KEY, address);
    else localStorage.removeItem(SESSION_KEY);
  } catch { /* A session can still work without persistence. */ }
}

export default function useWalletSession() {
  const [walletAddress, setWalletAddress] = useState(null);
  const [walletLoading, setWalletLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [connectError, setConnectError] = useState("");
  const connected = useRef(false);
  const connectionPending = useRef(false);

  useEffect(() => {
    let cancelled = false;
    let accountChanged = false;
    if (!readSession()) {
      setWalletLoading(false);
      return;
    }

    const unsubscribe = wallet.onAccountChange((address) => {
      accountChanged = true;
      if (!connected.current && !readSession()) return;
      connected.current = Boolean(address);
      saveSession(address);
      setWalletAddress(address);
      setWalletLoading(false);
    });

    wallet.currentAddress().then((address) => {
      if (cancelled || accountChanged) return;
      connected.current = Boolean(address);
      if (address) saveSession(address);
      setWalletAddress(address);
      setWalletLoading(false);
    });

    return () => { cancelled = true; unsubscribe?.(); };
  }, []);

  useEffect(() => {
    if (!walletAddress) return;
    const unsubscribe = wallet.onAccountChange((address) => {
      if (!connected.current) return;
      connected.current = Boolean(address);
      saveSession(address);
      setWalletAddress(address);
    });
    return () => unsubscribe?.();
  }, [walletAddress]);

  async function connect() {
    if (connectionPending.current) return null;
    setConnectError("");
    if (!wallet.isInstalled()) {
      setConnectError("Install or enable an EVM wallet such as MetaMask to connect.");
      return null;
    }
    connectionPending.current = true;
    setConnecting(true);
    try {
      const { address } = await wallet.connect();
      connected.current = true;
      saveSession(address);
      setWalletAddress(address);
      return address;
    } catch (error) {
      setConnectError(error.code === 4001 ? "Wallet connection was cancelled." : (error.message || "Could not connect your wallet."));
      return null;
    } finally {
      connectionPending.current = false;
      setConnecting(false);
    }
  }

  function disconnect() {
    connected.current = false;
    saveSession(null);
    setWalletAddress(null);
    setConnectError("");
  }

  return { walletAddress, walletLoading, connecting, connectError, connect, disconnect };
}
