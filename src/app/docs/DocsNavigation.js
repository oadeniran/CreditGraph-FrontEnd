"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import chapters from "./chapters.json";

const groups = [
  ["Start here", ["overview", "identity"]],
  ["Using CreditGraph", ["borrow", "supply", "vouches"]],
  ["Underwriting", ["agents", "underwriting", "scoring"]],
  ["Protocol", ["rates", "risk"]],
  ["Build", ["api", "indexing"]],
  ["Demos", ["payments"]],
];

export default function DocsNavigation() {
  const pathname = usePathname();
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const filtered = groups.map(([label, keys]) => [
    label,
    keys.filter((key) => {
      const { title, intro, sections } = chapters[key];
      return [title, intro, ...sections.flat()].join(" ").toLowerCase().includes(query);
    }),
  ]);

  return (
    <aside className="docside">
      <input type="search" value={search} onChange={(event) => setSearch(event.target.value)}
        placeholder="Find a guide…" aria-label="Find a guide" />
      <nav aria-label="Documentation topics">
        {filtered.map(([label, keys]) => keys.length > 0 && (
          <div key={label}>
            <div className="docgroup">{label}</div>
            {keys.map((key) => {
              const href = key === "overview" ? "/docs" : "/docs/" + key;
              return <Link key={key} href={href} aria-current={pathname === href ? "page" : undefined}
                className={pathname === href ? "sel" : undefined}>{chapters[key].title}</Link>;
            })}
          </div>
        ))}
        {filtered.every(([, keys]) => !keys.length) && <p className="minor topgap" role="status">No matching guides.</p>}
      </nav>
    </aside>
  );
}
