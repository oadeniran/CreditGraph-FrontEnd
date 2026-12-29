"use client";

import Dialog from "@/components/Dialog";
import { useChain } from "@/lib/chainContext";

export function ActionDialog({ title, children, onConfirm, onCancel, disabled, busy, confirmLabel }) {
  const { activeChain } = useChain();
  return (
    <Dialog title={title} busy={busy} onClose={onCancel}>
      {activeChain && <p className={`hint dialog-context ${activeChain.isTestnet ? "" : "warn"}`}>
        {activeChain.name} · {activeChain.isTestnet ? "Testnet" : "Mainnet"}
      </p>}
      <form onSubmit={(event) => { event.preventDefault(); if (!busy && !disabled) onConfirm(); }}>
        {children}
        <div className="actions topgap">
          <button type="button" className="btn subtle" onClick={onCancel} disabled={busy}>Cancel</button>
          <button type="submit" className="btn primary" disabled={busy || disabled}>{busy ? "Submitting…" : confirmLabel}</button>
        </div>
      </form>
    </Dialog>
  );
}

export function AmountInput({ id, label, amount, setAmount }) {
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <input id={id} inputMode="decimal" className="field" placeholder="0.00"
        pattern="([0-9]+([.][0-9]{0,6})?|[.][0-9]{1,6})" value={amount}
        onChange={(event) => setAmount(event.target.value)} required />
    </>
  );
}
