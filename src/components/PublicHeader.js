import Link from "next/link";
import { Brand, Icon } from "./Brand";

const links = [
  ["home", "/", "Home"],
  ["docs", "/docs", "Docs"],
  ["app", "/dashboard", "Explore app"],
];

export default function PublicHeader({ current }) {
  return (
    <>
      <a className="btn skip-link" href="#main">Skip to content</a>
      <header className="header">
        <Link href="/" aria-label="CreditGraph home"><Brand /></Link>
        <nav className="nav" aria-label="Main navigation">
          {links.map(([key, href, title]) => (
            <Link key={key} className={key === current ? "sel" : undefined}
              aria-current={key === current ? "page" : undefined} href={href}>
              {title}
            </Link>
          ))}
        </nav>
        <Link className="btn primary" href="/dashboard">Explore markets <Icon name="arrow" /></Link>
      </header>
    </>
  );
}
