"use client";

import { api } from "@/lib/api";
import { useChain } from "@/lib/chainContext";
import { useChainData } from "@/lib/useChainData";
import { DetailsList, LoadNotice, showRate, showUSDC } from "@/app/dashboard/MarketPanels";
import { ActionDialog, AmountInput } from "./ActionDialog";

export default function RepayModal({ loanId, amount, setAmount, onConfirm, onCancel, isSubmitting }) {
  const { activeChainKey } = useChain();
  const loanRequest = useChainData(() => api.getLoan(loanId), [activeChainKey, loanId], { enabled: loanId != null });
  const loan = loanRequest.data;
  const total = loan?.outstanding_total_usdc ?? loan?.outstanding_principal_usdc;
  return (
    <ActionDialog title={`Repay loan #${loanId}`} onConfirm={onConfirm} onCancel={onCancel}
      busy={isSubmitting} disabled={!(Number(amount) > 0)} confirmLabel="Confirm repayment">
      <LoadNotice label="Loan balance" error={loanRequest.error} loading={loanRequest.loading} retry={loanRequest.refetch} />
      <AmountInput id="repay-amount" label="Amount (USDC)" amount={amount} setAmount={setAmount} />
      {Number.isFinite(total) && total > 0 && <button className="ghost" type="button"
        onClick={() => setAmount(total.toFixed(6))}>Use outstanding amount</button>}
      <DetailsList rows={[
        ["Principal outstanding", showUSDC(loan?.outstanding_principal_usdc)],
        ["Outstanding at last read", showUSDC(total)],
        ["APR", showRate(loan?.apr_bps)],
      ]} />
      <p className="topgap">USDC approval may be required before your repayment is submitted.</p>
    </ActionDialog>
  );
}
