"use client";

import type { Signer } from "@levykeep/sdk";
import { type ReactNode, useId, useState } from "react";
import { PRACTICE_ROLES, useWallet } from "@/lib/wallet";

interface ActionProps {
  label: string;
  /** Shown while the network settles the transaction. */
  pending: string;
  run: (signer: Signer, form: FormData) => Promise<unknown>;
  onDone: () => void | Promise<void>;
  children?: ReactNode;
  quiet?: boolean;
}

/** A form that signs one contract call and reports how it went. */
export function Action({ label, pending, run, onDone, children, quiet }: ActionProps) {
  const { signer } = useWallet();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!signer || busy) return;
    const form = event.currentTarget;
    setBusy(true);
    setError(undefined);
    try {
      await run(signer, new FormData(form));
      form.reset();
      await onDone();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="action">
      {children && <div className="fields">{children}</div>}
      <button type="submit" disabled={!signer || busy} className={quiet ? "quiet" : undefined}>{busy ? pending : label}</button>
      {error && <p className="notice bad" role="alert">{error}</p>}
    </form>
  );
}

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  hint?: string;
}

export function Field({ label, hint, ...input }: FieldProps) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} required aria-describedby={hint ? `${id}-hint` : undefined} {...input} />
      {hint && <p id={`${id}-hint`} className="hint">{hint}</p>}
    </div>
  );
}

/** An account field that offers the practice accounts as suggestions. */
export function AddressField(props: Omit<FieldProps, "pattern">) {
  const { practice } = useWallet();
  const list = useId();
  return (
    <>
      <Field placeholder="G…" spellCheck={false} autoComplete="off" list={list} {...props} pattern="[GC][A-Z2-7]{55}" title="A Stellar address: 56 characters starting with G or C" />
      <datalist id={list}>
        {PRACTICE_ROLES.map((role) => practice[role] && <option key={role} value={practice[role]}>{`Practice ${role}`}</option>)}
      </datalist>
    </>
  );
}

/** Reads a text field from a submitted form. */
export function text(form: FormData, name: string): string {
  return String(form.get(name) ?? "").trim();
}
