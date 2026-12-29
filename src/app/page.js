import Link from "next/link";
import { Brand, Icon } from "@/components/Brand";
import NetworkArt from "@/components/NetworkArt";
import PublicHeader from "@/components/PublicHeader";

export default function Landing() {
  return (
    <>
      <PublicHeader current="home" />
      <main id="main" className="home">
        <section className="homeintro">
          <div className="wrap">
            <div className="front">
              <div className="kicker">Onchain USDC lending</div>
              <h1>Credit built on<br /><span className="green">your identity.</span></h1>
              <p>Build a verifiable credit history, borrow against your available limit, or supply USDC to the lending pool.</p>
              <div className="actions">
                <Link className="btn primary" href="/dashboard">Explore markets <Icon name="arrow" /></Link>
                <Link className="btn subtle" href="/docs">Read the docs</Link>
              </div>
            </div>
          </div>
          <div className="ring" aria-hidden="true"><NetworkArt /></div>
        </section>
        <section className="home-section">
          <div className="wrap columns">
            <div>
              <h2>From identity to a credit line</h2>
              <p>CreditGraph ties borrowing capacity to a wallet’s credit profile. Underwriters evaluate signals, and on-time repayments and eligible vouches can help build credit over time.</p>
              <div className="actions topgap"><Link className="btn subtle" href="/docs/identity">See how scoring works <Icon name="link" /></Link></div>
            </div>
            <div className="diagram">
              {lifecycle.map(([icon, label, text]) => (
                <div key={label} className="node">
                  <em><Icon name={icon} /></em>
                  <div><strong>{label}</strong><p>{text}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="home-section">
          <div className="wrap">
            <h2>Choose how to get started</h2>
            <div className="guidepath">
              {guides.map(([title, text, href]) => (
                <article key={title}>
                  <h3>{title}</h3><p>{text}</p>
                  <Link className="green" href={href}>Read guide <Icon name="link" size={14} /></Link>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="home-section">
          <div className="wrap columns">
            <div>
              <h2>Inspect the pool first</h2>
              <p>Use public market data to check available liquidity, utilization and indicative rates before connecting your wallet.</p>
              <div className="actions topgap"><Link className="btn primary" href="/dashboard">Open markets <Icon name="arrow" /></Link></div>
            </div>
            <div className="diagram">
              <div className="cardhead"><h2>USDC market</h2><span className="badge neutral">Public data</span></div>
              <dl className="value-list">
                <div><dt>Available liquidity</dt><dd>Available to withdraw</dd></div>
                <div><dt>Utilization</dt><dd>Share of the pool borrowed</dd></div>
                <div><dt>Supply APR</dt><dd>Estimated annual rate</dd></div>
              </dl>
            </div>
          </div>
        </section>
        <section className="home-section">
          <div className="wrap">
            <h2>Common questions</h2>
            {faq.map(([question, answer]) => (
              <details className="faq" key={question}><summary>{question}</summary><p>{answer}</p></details>
            ))}
          </div>
        </section>
      </main>
      <footer className="wrap homefoot">
        <Link href="/"><Brand /></Link>
        <div className="actions">
          <Link className="btn subtle" href="/docs">Documentation</Link>
          <Link className="btn subtle" href="/dashboard">Explore app</Link>
        </div>
      </footer>
    </>
  );
}

const lifecycle = [
  ["identity", "Credit identity", "Network-specific profile"],
  ["credit", "Underwriting and score", "Credit signals, repayment history and vouches"],
  ["pool", "Available borrowing limit", "Draw USDC from the lending pool when eligible"],
];

const guides = [
  ["Build a credit identity", "Create a network-specific identity, then see how your credit score and limit are calculated.", "/docs/identity"],
  ["Borrow and repay", "Review your rate and terms before borrowing. Track open loans and repay from My credit.", "/docs/borrow"],
  ["Supply liquidity", "Supply USDC and track what your cgUSDC shares can redeem as pool conditions change.", "/docs/supply"],
];

const faq = [
  ["Can I browse without a wallet?", "Yes. Anyone can inspect markets and change the network they’re viewing. Connect when you need to see wallet-specific details or submit an action."],
  ["Can I use my identity across networks?", "Each deployment has its own identity, pool and account data. Check the identity for the network you intend to use."],
  ["What happens if I vouch for someone?", "A USDC bond backs the attestation and can be slashed if the borrower defaults. Read the bond, expiry and revocation terms before confirming."],
  ["Why might I be unable to withdraw?", "The pool needs enough unborrowed USDC to cover a redemption. When available liquidity is low, withdrawing the full amount may have to wait."],
];

