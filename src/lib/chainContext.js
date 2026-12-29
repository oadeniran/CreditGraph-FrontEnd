"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "./api";
import { getActiveChainKey, getChain, hydrateChains, listChains, setActiveChainKey } from "./chains";

const STORAGE_KEY = "creditgraph:active_chain";
const ChainContext = createContext(null);

export function useChain() {
  const context = useContext(ChainContext);
  if (!context) throw new Error("useChain requires ChainProvider");
  return context;
}

function readPreference() {
  try { return localStorage.getItem(STORAGE_KEY); }
  catch { return null; }
}

export function ChainProvider({ children }) {
  const [chains, setChains] = useState([]);
  const [activeChainKey, setActive] = useState(null);
  const [registryError, setRegistryError] = useState(null);
  const [retry, setRetry] = useState(0);
  const ready = Boolean(activeChainKey);

  useEffect(() => {
    if (ready) return;
    let cancelled = false;
    let timer;
    let attempts = 0;

    async function discover() {
      try {
        const data = await api.listChains();
        if (cancelled) return;
        const available = data.chains?.filter((chain) =>
          typeof chain.key === "string" && Number(chain.chain_id) > 0 && typeof chain.name === "string"
        );
        if (!available?.length) throw new Error("No networks are available.");
        const preferred = readPreference() || getActiveChainKey();
        const fallback = available.find(({ key }) => key === data.default)?.key ?? available[0].key;
        const activeKey = available.find(({ key }) => key === preferred)?.key ?? fallback;
        hydrateChains({ chains: available, default: fallback });
        setActiveChainKey(activeKey);
        setChains(listChains());
        setActive(activeKey);
        setRegistryError(null);
      } catch (error) {
        if (cancelled) return;
        setRegistryError(error);
        timer = setTimeout(discover, Math.min(1000 * 2 ** attempts++, 12_000));
      }
    }

    discover();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [ready, retry]);

  const retryRegistry = useCallback(() => setRetry((attempt) => attempt + 1), []);
  const switchChain = useCallback((key) => {
    if (!chains.some((chain) => chain.key === key)) return;
    setActiveChainKey(key);
    setActive(key);
    try { localStorage.setItem(STORAGE_KEY, key); }
    catch { /* Selection still works when storage is unavailable. */ }
  }, [chains]);

  const activeChain = activeChainKey ? getChain(activeChainKey) : null;
  return (
    <ChainContext.Provider value={{ activeChain, activeChainKey, chains, ready, registryError, retryRegistry, switchChain }}>
      {children}
    </ChainContext.Provider>
  );
}
