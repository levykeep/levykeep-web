"use client";

import { useRouter } from "next/navigation";
import { useRef } from "react";
import { levykeep } from "@/lib/levykeep";
import { useWallet } from "@/lib/wallet";
import { Action, AddressField, Field, text } from "./action";

export function NewEstate() {
  const { signer, usePractice, busy } = useWallet();
  const router = useRouter();
  const created = useRef<bigint>(undefined);

  if (!signer) {
    return (
      <div className="panel">
        <p>Connect an account first. To try this without a wallet, use the practice chair: a testnet account kept in this browser.</p>
        <button type="button" disabled={busy} onClick={() => void usePractice("Chair")}>{busy ? "Creating practice accounts…" : "Use the practice chair"}</button>
      </div>
    );
  }
  return (
    <div className="panel">
      <Action
        label="Create estate"
        pending="Creating…"
        run={async (s, f) => { created.current = await levykeep.createEstate(s, text(f, "manager"), text(f, "name")); }}
        onDone={() => router.push(`/estate/?id=${created.current}`)}
      >
        <Field label="Estate name" name="name" maxLength={64} placeholder="Palm Court" />
        <AddressField label="Manager’s account" name="manager" hint="Must be a different account from yours. Practice accounts appear as suggestions." />
      </Action>
    </div>
  );
}
