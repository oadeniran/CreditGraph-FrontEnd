import { ChainProvider } from "@/lib/chainContext";
import DashboardWorkspace from "./DashboardWorkspace";

export default function WorkspaceLayout({ children }) {
  return <ChainProvider><DashboardWorkspace>{children}</DashboardWorkspace></ChainProvider>;
}
