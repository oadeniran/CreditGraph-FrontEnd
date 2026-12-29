import Script from "next/script";
import "./globals.css";
import "./design.css";
import { ToastProvider } from "@/lib/toast";
export const metadata = { title: "CreditGraph — Onchain credit", description: "An onchain credit identity and lending workspace." };
export default function RootLayout({children}) {
 return <html lang="en"><body><Script src="/env.js" strategy="beforeInteractive"/><ToastProvider>{children}</ToastProvider></body></html>;
}
