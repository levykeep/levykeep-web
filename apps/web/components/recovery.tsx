"use client";

import type { Recovery, Unit } from "@levykeep/sdk";
import { useId } from "react";
import { describeWait, levykeep } from "@/lib/levykeep";
import { useWallet } from "@/lib/wallet";
import { Action, AddressField, text } from "./action";
import { Account } from "./estate-view";

interface RecoveryProps {
  id: bigint;
  recovery: Recovery | undefined;
  waitSecs: bigint;
  units: { id: number; unit: Unit }[];
  isChair: boolean;
  onDone: () => Promise<void>;
}

/** Moves a unit whose owner has lost their key, unless the owner objects. */
export function RecoveryPanel({ id, recovery, waitSecs, units, isChair, onDone }: RecoveryProps) {
  const { signer } = useWallet();
  const selectId = useId();
  if (!recovery && !isChair) return null;

  const unit = units.find((entry) => entry.id === recovery?.unit_id)?.unit;
  const readyAt = new Date(Number(recovery?.ready_at ?? 0n) * 1000);
  const ready = readyAt.getTime() <= Date.now();
  const isOwner = signer !== undefined && unit?.owner === signer.address;
  const isNewOwner = signer !== undefined && recovery?.new_owner === signer.address;

  return (
    <section id="recovery">
      <h2>Recover a unit</h2>
      <div className="panel">
        {recovery && unit ? (
          <>
            <p>
              The chair asked to move <strong>{unit.label}</strong> from <Account address={unit.owner} /> to <Account address={recovery.new_owner} />.{" "}
              {ready ? "The waiting period is over, so the new owner can complete it." : <>The new owner can complete it from <time dateTime={readyAt.toISOString()}>{readyAt.toLocaleString()}</time>.</>}
            </p>
            <p className="hint">Until it is complete, the current owner or the chair can stop it.</p>
            {isNewOwner && <Action label={`Take over ${unit.label}`} pending="Completing…" onDone={onDone} run={(s) => levykeep.completeRecovery(s, id)} />}
            {(isOwner || isChair) && <Action label="Stop this recovery" pending="Stopping…" quiet onDone={onDone} run={(s) => levykeep.stopRecovery(s, id)} />}
          </>
        ) : (
          <>
            <p>
              For an owner who has lost the key to their account. The current owner has {describeWait(waitSecs)} to stop it.
              After that, the new account has to confirm. An estate can recover one unit at a time.
            </p>
            <Action label="Ask to move this unit" pending="Asking…" quiet onDone={onDone} run={(s, f) => levykeep.requestRecovery(s, id, Number(text(f, "unit")), text(f, "owner"))}>
              <div className="field">
                <label htmlFor={selectId}>Unit to recover</label>
                <select id={selectId} name="unit">
                  {units.map(({ id: unitId, unit: home }) => <option key={unitId} value={unitId}>{home.label}</option>)}
                </select>
              </div>
              <AddressField label="Owner’s new account" name="owner" hint="Check in person that this is really the owner. Everyone can see the request." />
            </Action>
          </>
        )}
      </div>
    </section>
  );
}
