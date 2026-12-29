"use client";

import { ActionDialog, AmountInput } from "./ActionDialog";

export default function VouchModal({
  amount, setAmount, targetAddress, setTargetAddress, onConfirm, onCancel, isSubmitting,
}) {
  return (
    <ActionDialog title="Create a vouch" onConfirm={onConfirm} onCancel={onCancel} busy={isSubmitting}
      disabled={!(Number(amount) > 0) || !/^0x[\da-fA-F]{40}$/.test(targetAddress.trim())} confirmLabel="Confirm bond">
      <label htmlFor="vouch-address">Recipient wallet address</label>
      <input id="vouch-address" className="field" placeholder="0x…" autoComplete="off" spellCheck={false}
        value={targetAddress} onChange={(event) => setTargetAddress(event.target.value)} required />
      <AmountInput id="vouch-amount" label="Bond amount (USDC)" amount={amount} setAmount={setAmount} />
      <p className="hint warn">A borrower default can slash your bond. Revocation has a cooldown before eligible funds can be reclaimed.</p>
    </ActionDialog>
  );
}
