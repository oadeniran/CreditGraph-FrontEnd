"use client";

import { useState, useRef } from "react";
import { api } from "@/lib/api";
import { wallet } from "@/lib/wallet";
import { txCoordinator } from "@/lib/blockchain";
import { getActiveChainKey } from "@/lib/chains";
import { useTxFlow } from "@/lib/useTxFlow";
import { useChainData } from "@/lib/useChainData";
import { useChain } from "@/lib/chainContext";
import { toast } from "@/lib/toast";

const pauseForIndex = () => new Promise((resolve) => setTimeout(resolve, 800));
const noOp = () => Promise.resolve();

export function useDashboard(walletAddress) {
  const { activeChain, activeChainKey, ready } = useChain();
  const [form, setForm] = useState(null);
  const [amount, setAmount] = useState("");
  const [targetAddress, setTargetAddress] = useState("");
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [working, setWorking] = useState(false);
  const operation = useRef(false);

  const data = useChainData(async () => {
    try {
      return await api.getUserDashboard(walletAddress);
    } catch (error) {
      if (error.status === 404 && /^No identity on /i.test(error.message)) {
        return { has_identity: false, chain: activeChainKey, wallet_address: walletAddress };
      }
      throw error;
    }
  }, [walletAddress, activeChainKey], { enabled: ready && Boolean(walletAddress), pollMs: 60_000, retryMs: 6_000 });

  const user = data.data;
  const scope = activeChainKey + ":" + walletAddress;
  const activeModal = form?.scope === scope ? form.name : null;
  const setActiveModal = (name) => setForm(name ? { name, scope } : null);
  const rawTx = useTxFlow();
  const [txChainKey, setTxChainKey] = useState(null);

  async function withOperation(action, requireNetwork = true) {
    if (!activeChain || !walletAddress || operation.current) return;
    operation.current = true;
    setWorking(true);
    try {
      const currentAddress = await wallet.currentAddress();
      if (currentAddress?.toLowerCase() !== walletAddress.toLowerCase()) {
        throw new Error("The connected wallet account changed. Review the action before submitting again.");
      }
      if (getActiveChainKey() !== activeChainKey) throw new Error("The selected network changed. Review the action again.");
      if (requireNetwork && !await wallet.isOnCorrectNetwork()) {
        throw new Error(`Switch your wallet to ${activeChain.name} before submitting.`);
      }
      return await action();
    } finally {
      operation.current = false;
      setWorking(false);
    }
  }

  async function runTransaction(config) {
    let started = false;
    try {
      await withOperation(() => {
        started = true;
        setTxChainKey(activeChainKey);
        return rawTx.run(config);
      });
    } catch (error) {
      // useTxFlow reports submitted transaction errors itself.
      if (!started) {
        toast.error("Could not submit action", error.message);
      }
    }
  }

  function submit(title, submitTransaction, needsApproval, successMessage) {
    setActiveModal(null);
    return runTransaction({
      title,
      needsApproval,
      steps: [
        { stage: needsApproval ? "approving" : "signing", fn: noOp },
        { stage: "confirming", fn: submitTransaction },
        { stage: "indexing", fn: pauseForIndex },
      ],
      successMessage,
      onSuccess: data.refetch,
    });
  }

  function parseAmount() {
    const value = Number(amount);
    return /^(?:\d+\.?\d{0,6}|\.\d{1,6})$/.test(amount) && Number.isFinite(value) && value > 0 ? value : null;
  }

  function handleBorrow() {
    const value = parseAmount();
    if (!user?.has_identity || !value || value > user.headroom_usdc) {
      toast.error("Invalid amount", "Enter an amount within your available credit.");
      return;
    }
    return submit("Borrow USDC", () => txCoordinator.borrow(walletAddress, user.token_id, value, 30), false,
      `$${value} USDC was sent to your wallet.`);
  }

  function handleRepay() {
    const value = parseAmount();
    if (!selectedLoan || !value) {
      toast.error("Invalid amount", "Enter a positive USDC repayment amount.");
      return;
    }
    return submit("Repay loan", () => txCoordinator.repay(walletAddress, selectedLoan, value), true, "Repayment confirmed.");
  }

  function handleVouch() {
    const value = parseAmount();
    const recipient = targetAddress.trim();
    if (!value || !/^0x[\da-fA-F]{40}$/.test(recipient)) {
      toast.error("Invalid vouch", "Enter a valid wallet address and bond amount.");
      return;
    }
    if (recipient.toLowerCase() === walletAddress.toLowerCase()) {
      toast.error("Invalid recipient", "Choose another wallet to vouch for.");
      return;
    }
    return submit("Create vouch", async () => {
      const subject = await api.getIdentity(recipient);
      if (!subject.has_identity) throw new Error(`The recipient needs an identity on ${activeChain.name}.`);
      return txCoordinator.vouch(walletAddress, subject.token_id, value);
    }, true, "Your vouch is active.");
  }

  async function serviceAction(title, action, success) {
    try {
      await withOperation(async () => {
        const result = await action();
        toast.success(title, success(result));
        data.refetch();
      }, false);
    } catch (error) {
      toast.error("Action failed", error.message);
    }
  }

  const handleFaucet = () => activeChain?.isTestnet && serviceAction("Test USDC requested",
    () => txCoordinator.faucet(walletAddress, 100), () => "Check your wallet for test funds.");
  const handleFinalizeScore = () => user?.pending_score && serviceAction("Score finalized",
    () => api.finalizeScoreOnchain(user.token_id), () => "The finalized score is now available.");
  const handleRefreshScore = () => user?.has_identity && serviceAction("Score refresh submitted",
    () => api.underwrite(walletAddress), () => "Review the pending score in My credit.");
  const handleCreateIdentityHere = () => user?.has_identity === false && serviceAction("Identity ready",
    () => api.onboardUser(walletAddress), (result) => `Token #${result.token_id} on ${activeChain.name}`);

  return {
    ...data, user, working, tx: { ...rawTx, run: runTransaction }, txChainKey,
    activeModal, setActiveModal, amount, setAmount, targetAddress, setTargetAddress, selectedLoan, setSelectedLoan,
    handleBorrow, handleRepay, handleVouch, handleFaucet, handleFinalizeScore, handleRefreshScore, handleCreateIdentityHere,
  };
}
