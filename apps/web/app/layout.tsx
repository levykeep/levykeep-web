import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { TESTNET } from "@levykeep/sdk";
import { Header } from "@/components/header";
import { explorerUrl } from "@/lib/levykeep";
import { WalletProvider } from "@/lib/wallet";
import "./globals.css";

const font = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font" });

export const metadata: Metadata = {
  title: { default: "Levykeep: estate funds the manager cannot raid", template: "%s | Levykeep" },
  description: "Collect estate service charges on Stellar and lock part of every payment in a reserve that only owners can release.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body>
        <WalletProvider>
          <Header />
          <main className="wrap">{children}</main>
          <footer className="wrap site-footer">
            <p>Testnet only. The contracts have not been audited.</p>
            <ul>
              <li><a href={explorerUrl("contract", TESTNET.registry)}>Registry contract</a></li>
              <li><a href={explorerUrl("contract", TESTNET.fund)}>Fund contract</a></li>
              <li><a href={explorerUrl("contract", TESTNET.works)}>Works contract</a></li>
              <li><a href="https://github.com/levykeep">GitHub</a></li>
            </ul>
          </footer>
        </WalletProvider>
      </body>
    </html>
  );
}
