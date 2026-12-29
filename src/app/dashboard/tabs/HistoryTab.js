"use client";

import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useChain } from "@/lib/chainContext";
import { useChainData } from "@/lib/useChainData";
import { formatDate, shortAddress } from "@/lib/format";
import { LoadNotice, PageHeading, showUSDC } from "../MarketPanels";

function displayDate(value) {
  if (typeof value === "number") return formatDate(value);
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : formatDate(date.getTime() / 1000);
}

export default function HistoryTab({ walletAddress, requestWallet }) {
  const { activeChain, activeChainKey, ready } = useChain();
  const [view, setView] = useState("loans");
  const [pagination, setPagination] = useState({ scope: null, page: 1 });
  const scope = [activeChainKey, walletAddress, view].join(":");
  const page = pagination.scope === scope ? pagination.page : 1;
  const loans = view === "loans";
  const history = useChainData(
    () => loans ? api.getLoanHistory(walletAddress, page, 10) : api.getAttestationHistory(walletAddress, page, 10, "given"),
    [scope, page], { enabled: ready && Boolean(walletAddress), retryMs: 5_000 }
  );

  return (
    <>
      <PageHeading title="Activity" description="Review the loan and attestation history for the selected wallet and network." />
      <section className="card ledger">
        <div className="cardhead"><h2>Wallet history</h2>{activeChain && <span className="badge neutral">{activeChain.name}</span>}</div>
        <div className="toolrow">
          <div className="seg" aria-label="Activity type">
            <button type="button" aria-pressed={loans} onClick={() => { setView("loans"); setPagination({ scope: null, page: 1 }); }}>Loans</button>
            <button type="button" aria-pressed={!loans} onClick={() => { setView("attestations"); setPagination({ scope: null, page: 1 }); }}>Attestations</button>
          </div>
          {walletAddress && <span className="badge neutral">{shortAddress(walletAddress)}</span>}
        </div>
        {!walletAddress ? (
          <div className="loader-card">
            <h3>Connect to view activity</h3>
            <p>Loan and attestation history is specific to your wallet and network.</p>
            <button className="btn primary topgap" onClick={() => requestWallet()}>Connect wallet</button>
          </div>
        ) : (
          <>
            <LoadNotice label="Wallet history" loading={history.loading} error={history.error} retry={history.refetch} />
            {history.data && (history.data.items?.length ? (
              <div className="tablewrap">
                <table>
                  <thead><tr>{["Reference", "Amount", "Date", "Status"].map((field) => <th key={field} scope="col">{field}</th>)}</tr></thead>
                  <tbody>
                    {history.data.items.map((item, index) => {
                      const status = loans ? item.state : (item.active ? "Active" : "Inactive");
                      return (
                        <tr key={(loans ? item.loan_id : item.attestation_id) ?? index}>
                          <td>{loans ? "#" + (item.loan_id ?? "—") : shortAddress(item.subject_address)}</td>
                          <td>{showUSDC(loans ? item.principal_usdc : item.bond_usdc)}</td>
                          <td>{displayDate(loans ? item.originated_at : item.created_at)}</td>
                          <td><span className={`badge ${["Late", "Defaulted"].includes(status) ? "amber" : "neutral"}`}>{status}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : <p className="topgap">No {loans ? "loan" : "attestation"} history on this network.</p>)}
            {history.data?.total_pages > 1 && <div className="legend topgap">
              <button className="btn subtle" type="button" disabled={page <= 1} onClick={() => setPagination({ scope, page: page - 1 })}>Previous</button>
              <span>Page {page} of {history.data.total_pages}</span>
              <button className="btn subtle" type="button" disabled={page >= history.data.total_pages} onClick={() => setPagination({ scope, page: page + 1 })}>Next</button>
            </div>}
          </>
        )}
      </section>
      <Link className="btn subtle topgap" href="/docs/indexing">How Activity updates</Link>
    </>
  );
}
