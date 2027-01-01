"use client";

import type { Signer } from "@levykeep/sdk";
import { TESTNET } from "@levykeep/sdk";
import { contract, Keypair } from "@stellar/stellar-sdk";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

/** Testnet accounts kept in this browser so anyone can try every role. */
export const PRACTICE_ROLES = ["Chair", "Manager", "Owner", "Contractor A", "Contractor B"] as const;
export type PracticeRole = (typeof PRACTICE_ROLES)[number];

const STORAGE_KEY = "levykeep.practice";

interface Wallet {
  signer?: Signer;
  /** "Varial" or a practice role. */
  label?: string;
  practice: Partial<Record<PracticeRole, string>>;
  busy: boolean;
  error?: string;
  connectVarial: () => Promise<void>;
  usePractice: (role: PracticeRole) => Promise<void>;
  disconnect: () => void;
}

const WalletContext = createContext<Wallet | null>(null);

export function useWallet(): Wallet {
  const wallet = useContext(WalletContext);
  if (!wallet) throw new Error("useWallet needs a WalletProvider");
  return wallet;
}

type Secrets = Partial<Record<PracticeRole, string>>;

function readSecrets(): Secrets {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Secrets;
  } catch {
    return {};
  }
}

async function fund(address: string): Promise<void> {
  const response = await fetch(`https://friendbot.stellar.org?addr=${address}`);
  if (!response.ok) throw new Error("The testnet faucet is busy. Try again in a minute.");
}

/** Creates and funds every practice account that does not exist yet. */
async function ensureSecrets(): Promise<Secrets> {
  const secrets = readSecrets();
  const missing = PRACTICE_ROLES.filter((role) => !secrets[role]);
  const created = await Promise.allSettled(
    missing.map(async (role) => {
      const keypair = Keypair.random();
      await fund(keypair.publicKey());
      secrets[role] = keypair.secret();
    }),
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(secrets));
  const failed = created.find((result) => result.status === "rejected");
  if (failed) throw failed.reason;
  return secrets;
}

function addresses(secrets: Secrets): Wallet["practice"] {
  return Object.fromEntries(
    Object.entries(secrets).map(([role, secret]) => [role, Keypair.fromSecret(secret).publicKey()]),
  );
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [signer, setSigner] = useState<Signer>();
  const [label, setLabel] = useState<string>();
  const [practice, setPractice] = useState<Wallet["practice"]>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => setPractice(addresses(readSecrets())), []);

  const attempt = useCallback(async (work: () => Promise<void>) => {
    setBusy(true);
    setError(undefined);
    try {
      await work();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not connect.");
    } finally {
      setBusy(false);
    }
  }, []);

  const connectVarial = useCallback(
    () =>
      attempt(async () => {
        const varial = await import("@stellar/varial-sdk");
        const { isConnected } = await varial.isConnected();
        if (!isConnected) throw new Error("Varial is not installed in this browser. Use a practice account instead.");
        const access = await varial.requestAccess();
        if (access.error) throw new Error("Varial did not share an account.");
        const network = await varial.getNetwork();
        if (network.networkPassphrase !== TESTNET.networkPassphrase) throw new Error("Switch Varial to Testnet, then connect again.");
        setSigner({
          address: access.address,
          signTransaction: async (xdr, options) => {
            const signed = await varial.signTransaction(xdr, { ...options, address: access.address });
            if (signed.error) throw new Error("User declined the request");
            return signed;
          },
        });
        setLabel("Varial");
      }),
    [attempt],
  );

  const usePractice = useCallback(
    (role: PracticeRole) =>
      attempt(async () => {
        const secrets = await ensureSecrets();
        setPractice(addresses(secrets));
        const keypair = Keypair.fromSecret(secrets[role]!);
        setSigner({
          address: keypair.publicKey(),
          signTransaction: contract.basicNodeSigner(keypair, TESTNET.networkPassphrase).signTransaction,
        });
        setLabel(role);
      }),
    [attempt],
  );

  const disconnect = useCallback(() => {
    setSigner(undefined);
    setLabel(undefined);
  }, []);

  const value = useMemo(
    () => ({ signer, label, practice, busy, error, connectVarial, usePractice, disconnect }),
    [signer, label, practice, busy, error, connectVarial, usePractice, disconnect],
  );
  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}
