import Link from "next/link";
import { Icon } from "@/components/Brand";
import chapters from "./chapters.json";

const topics = Object.keys(chapters);
const slugify = (heading) => heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");

function GuideCopy({ text }) {
  return text.split(/(<code>.*?<\/code>)/g).map((part, index) =>
    part.startsWith("<code>") ? <code key={index}>{part.slice(6, -7)}</code> : part
  );
}

export default function DocArticle({ topic }) {
  const { title, intro, sections, related = [] } = chapters[topic];
  const next = topics[topics.indexOf(topic) + 1];
  return (
    <>
      <article className="docmain guide-copy">
        <span className="kicker">CreditGraph documentation</span>
        <h1>{title}</h1>
        <div className="doc-lead"><p>{intro}</p></div>
        {topic === "overview" && (
          <div className="docs-links">
            <Link className="btn subtle" href="/docs/borrow">Borrow and repay</Link>
            <Link className="btn subtle" href="/docs/supply">Supply liquidity</Link>
            <Link className="btn subtle" href="/docs/api">Build an integration</Link>
          </div>
        )}
        {sections.map(([heading, text]) => (
          <section key={heading} id={slugify(heading)}>
            <h2>{heading}</h2><p><GuideCopy text={text} /></p>
          </section>
        ))}
        {related.length > 0 && (
          <nav className="split" aria-label="Related guides">
            <h2>Related guides</h2>
            <div className="docs-links">
              {related.map((key) => (
                <Link key={key} className="btn subtle" href={"/docs/" + key}>{chapters[key].title}</Link>
              ))}
            </div>
          </nav>
        )}
        <div className="split actions">
          {next && next !== "payments" && <Link className="btn subtle" href={"/docs/" + next}>{chapters[next].title} <Icon name="arrow" /></Link>}
          <Link className="btn primary" href="/dashboard">Explore markets <Icon name="arrow" /></Link>
        </div>
      </article>
      <aside className="docside toc">
        <strong>On this page</strong>
        {sections.map(([heading]) => <a key={heading} href={"#" + slugify(heading)}>{heading}</a>)}
      </aside>
    </>
  );
}
