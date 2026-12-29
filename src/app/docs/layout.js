import PublicHeader from "@/components/PublicHeader";
import DocsNavigation from "./DocsNavigation";

export default function DocsLayout({ children }) {
  return (
    <>
      <PublicHeader current="docs" />
      <main id="main" className="wrap app docgrid">
        <DocsNavigation />
        {children}
      </main>
    </>
  );
}
