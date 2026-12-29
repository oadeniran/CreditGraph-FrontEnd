import Dialog from "./Dialog";
import { explorerLink } from "@/lib/chains";
import { shortHash } from "@/lib/format";

const stages = [
  ["approving", "Approve USDC"],
  ["signing", "Sign transaction"],
  ["confirming", "Confirm onchain and verify"],
  ["indexing", "Refresh indexed activity"],
  ["done", "Done"],
];

export default function TxModal({ state, chainKey, onClose }) {
  if (!state || state.stage === "idle") return null;
  const terminal = ["done", "error"].includes(state.stage);
  const steps = stages.filter(([key]) => state.needsApproval || key !== "approving");
  const cursor = steps.findIndex(([key]) => key === (state.stage === "error" ? state.errorStage : state.stage));
  const link = state.txHash ? explorerLink(chainKey, "tx", state.txHash) : "";
  return (
    <Dialog title={state.title || "Transaction"} onClose={onClose} busy={!terminal}>
      <div role="status" aria-live="polite">
        {steps.map(([key, label], index) => {
          const status = index < cursor || state.stage === "done" ? "done"
            : index === cursor ? (state.stage === "error" ? "error" : "active") : "";
          return <div className={`tx-step ${status}`} key={key} aria-current={status === "active" ? "step" : undefined}>
            <span className="tx-step-icon" aria-hidden="true">{status === "active" ? <span className="spin" /> : status === "done" ? "✓" : index + 1}</span>
            <span>{label}</span>
          </div>;
        })}
      </div>
      {link && <a href={link} target="_blank" rel="noopener noreferrer" className="tx-hash-link">View on explorer · {shortHash(state.txHash)}</a>}
      {state.stage === "error" && <p className="tx-error-detail" role="alert">{state.error}</p>}
      {terminal && <button type="button" className="btn primary topgap" onClick={onClose}>{state.stage === "done" ? "Done" : "Dismiss"}</button>}
    </Dialog>
  );
}
