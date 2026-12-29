"use client";

import { api } from "@/lib/api";
import { useChain } from "@/lib/chainContext";
import { useChainData } from "@/lib/useChainData";
import { bpsToPct, usdc } from "@/lib/format";
import { DetailsList, LoadNotice } from "@/app/dashboard/MarketPanels";
import { ActionDialog, AmountInput } from "./ActionDialog";

export default function BorrowModal({ user, amount, setAmount, onConfirm, onCancel, isSubmitting }) {
  const { activeChainKey } = useChain();
  const tier = user?.credit_score?.tier;
  const quote = useChainData(async () => {
    const pool = await api.getPoolStats();
    const rate = await api.getAprPreview(tier, pool.utilization_bps);
    return { pool, apr: rate.borrow_apr_bps };
  }, [activeChainKey, tier], { enabled: Boolean(tier) });
  const value = Number(amount);
  const valid = Number.isFinite(value) && value > 0;
  const aboveCredit = valid && value > (user?.headroom_usdc ?? 0);
  const abovePool = valid && quote.data && value > quote.data.pool.available_liquidity_usdc;
  const interest = quote.data && valid ? value * (quote.data.apr / 10000) * (30 / 365) : null;
  return (
    <ActionDialog title="Borrow USDC" onConfirm={onConfirm} onCancel={onCancel} busy={isSubmitting}
      disabled={!valid || aboveCredit || abovePool || !quote.data || Boolean(quote.error)} confirmLabel="Confirm borrow">
      <p>Available credit {usdc(user?.headroom_usdc)}</p>
      <AmountInput id="borrow-amount" label="Amount (USDC)" amount={amount} setAmount={setAmount} />
      <LoadNotice label="Borrow quote" loading={quote.loading} error={quote.error} retry={quote.refetch} />
      <DetailsList rows={[
        ["Term", "30 days"],
        ["Estimated APR", quote.data ? bpsToPct(quote.data.apr) : "—"],
        ["Pool liquidity", quote.data ? usdc(quote.data.pool.available_liquidity_usdc) : "—"],
        ["Estimated interest", interest == null ? "—" : usdc(interest)],
        ["Estimated total", interest == null ? "—" : usdc(value + interest)],
      ]} />
      {(aboveCredit || abovePool) && <p className="hint warn topgap">
        {aboveCredit ? "Amount exceeds your credit headroom." : "Amount exceeds available pool liquidity."}
      </p>}
    </ActionDialog>
  );
}
