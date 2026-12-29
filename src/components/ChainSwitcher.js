"use client";

import { useEffect, useRef } from "react";
import { Icon } from "./Brand";
import { useChain } from "@/lib/chainContext";

const chainMarks = { arbitrum_sepolia: "AR", monad_testnet: "MO", elysium_testnet: "EL", arc_mainnet: "AC" };

function ChainMark({ chain }) {
  return (
    <span className="chain" aria-hidden="true">
      {chainMarks[chain.key] || chain.name.slice(0, 2).toUpperCase()}
    </span>
  );
}

export default function ChainSwitcher({ disabled }) {
  const { activeChain, activeChainKey, chains, switchChain, registryError, retryRegistry } = useChain();
  const picker = useRef(null);
  const trigger = useRef(null);

  useEffect(() => {
    function onOutside(event) {
      if (picker.current?.open && !picker.current.contains(event.target)) picker.current.open = false;
    }
    document.addEventListener("pointerdown", onOutside);
    return () => document.removeEventListener("pointerdown", onOutside);
  }, []);

  if (!activeChain) {
    return registryError
      ? <button type="button" className="btn subtle" onClick={retryRegistry}>Retry networks</button>
      : <span className="btn subtle" role="status"><span className="spin" aria-hidden="true" /> Loading networks</span>;
  }

  if (disabled) return <span className="btn netbutton"><ChainMark chain={activeChain} />{activeChain.name}</span>;

  return (
    <details ref={picker} className="net" onKeyDown={(event) => {
      if (event.key === "Escape" && picker.current.open) {
        picker.current.open = false;
        trigger.current.focus();
      }
    }}>
      <summary ref={trigger} className="btn netbutton" aria-label={`Select network, current network ${activeChain.name}`}>
        <ChainMark chain={activeChain} />{activeChain.name}<span className="chev"><Icon name="chevron" size={14} /></span>
      </summary>
      <div className="netmenu">
        <div className="menutitle">Select network</div>
        {chains.map((chain) => {
          const selected = chain.key === activeChainKey;
          return (
            <button type="button" key={chain.key} className={`netrow ${selected ? "active" : ""}`} aria-pressed={selected}
              onClick={() => {
                switchChain(chain.key);
                picker.current.open = false;
                trigger.current.focus();
              }}>
              <ChainMark chain={chain} />
              <span><span className="tdtitle">{chain.name}</span><span className="tdsub">Chain ID {chain.id}</span></span>
              <span className="network-status">
                <span className={`badge ${chain.isTestnet ? "neutral" : "amber"}`}>{chain.isTestnet ? "Testnet" : "Mainnet"}</span>
                {selected && <span className="check"><Icon name="check" size={14} /></span>}
              </span>
            </button>
          );
        })}
        <p className="menutitle">Changes the network you’re browsing.</p>
      </div>
    </details>
  );
}
