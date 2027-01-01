"use client";

import type { Estate, Unit } from "@levykeep/sdk";
import { useId } from "react";
import { levykeep } from "@/lib/levykeep";
import { useWallet } from "@/lib/wallet";
import { Action, AddressField, text } from "./action";
import { Account } from "./estate-view";

interface PeopleProps {
  id: bigint;
  estate: Estate;
  units: { id: number; unit: Unit; backs: string | undefined }[];
  mine: { id: number; unit: Unit }[];
  isChair: boolean;
  onDone: () => Promise<void>;
}

/** Who runs the estate, and the forms that change it. */
export function People({ id, estate, units, mine, isChair, onDone }: PeopleProps) {
  const { signer } = useWallet();
  const needed = Math.floor(units.length / 2) + 1;
  const votes = units.filter((unit) => unit.backs !== undefined);

  return (
    <section>
      <h2>Who runs this estate</h2>
      <div className="panel">
        <h3>Chair</h3>
        <p>
          <Account address={estate.chair} /> is the chair. Owners can elect someone else at any time.
          It takes {needed} unit{needed === 1 ? "" : "s"} backing the same account.
        </p>
        {votes.length > 0 && (
          <ul>
            {votes.map(({ id: unitId, unit, backs }) => <li key={unitId}>{unit.label} backs <Account address={backs!} /></li>)}
          </ul>
        )}
        {mine.map(({ id: unitId, unit }) => (
          <Action key={unitId} label={`Vote as ${unit.label}`} pending="Voting…" quiet onDone={onDone} run={(s, f) => levykeep.voteChair(s, id, unitId, text(f, "candidate"))}>
            <AddressField label="Account to back as chair" name="candidate" hint="You can change this vote until a new chair takes over." />
          </Action>
        ))}
      </div>

      <div className="panel">
        <h3>Manager</h3>
        <p><Account address={estate.manager} /> is the manager. The chair can replace them.</p>
        {isChair && (
          <Action label="Change the manager" pending="Saving…" quiet onDone={onDone} run={(s, f) => levykeep.setManager(s, id, text(f, "manager"))}>
            <AddressField label="New manager’s account" name="manager" />
          </Action>
        )}
      </div>

      {signer && mine.length > 0 && (
        <div className="panel">
          <h3>Sell or hand over a unit</h3>
          {mine.map(({ id: unitId, unit }) => (
            <Action key={unitId} label={`Transfer ${unit.label}`} pending="Transferring…" quiet onDone={onDone} run={(s, f) => levykeep.transferUnit(s, id, unitId, text(f, "owner"))}>
              <AddressField label={`New owner of ${unit.label}`} name="owner" />
              <Confirm>I checked this account. I cannot undo this transfer.</Confirm>
            </Action>
          ))}
        </div>
      )}
    </section>
  );
}

function Confirm({ children }: { children: string }) {
  const id = useId();
  return (
    <div className="confirm">
      <input id={id} type="checkbox" required />
      <label htmlFor={id}>{children}</label>
    </div>
  );
}
