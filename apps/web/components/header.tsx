"use client";

import Link from "next/link";
import { shortAddress } from "@/lib/levykeep";
import { PRACTICE_ROLES, type PracticeRole, useWallet } from "@/lib/wallet";

export function Header() {
  const wallet = useWallet();
  return (
    <header className="site-header">
      <div className="wrap bar">
        <Link href="/" className="wordmark">Levykeep</Link>
        <nav aria-label="Main">
          <Link href="/estate/?id=1">Demo estate</Link>
          <Link href="/new/">Set up an estate</Link>
          <Link href="/docs/introduction/">Docs</Link>
        </nav>
        <div className="account">
          <label>
            <span className="sr-only">Act as</span>
            <select
              value={wallet.label ?? ""}
              disabled={wallet.busy}
              onChange={(event) => {
                const choice = event.target.value;
                if (choice === "") wallet.disconnect();
                else if (choice === "Varial") void wallet.connectVarial();
                else void wallet.usePractice(choice as PracticeRole);
              }}
            >
              <option value="">{wallet.busy ? "Connecting…" : "Connect an account"}</option>
              <option value="Varial">Varial wallet</option>
              <optgroup label="Practice accounts (testnet)">
                {PRACTICE_ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
              </optgroup>
            </select>
          </label>
          {wallet.signer && <code title={wallet.signer.address}>{shortAddress(wallet.signer.address)}</code>}
        </div>
      </div>
      {wallet.error && <p className="wrap notice bad" role="alert">{wallet.error}</p>}
    </header>
  );
}
