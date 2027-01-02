"use client";

import { formatAmount, parseAmount, type Quote, Status, type Unit, type Work } from "@levykeep/sdk";
import { useState } from "react";
import { hashField } from "@/lib/documents";
import { describeDeadline, formatDeadline, levykeep } from "@/lib/levykeep";
import { useWallet } from "@/lib/wallet";
import { Action, AddressField, Field, text } from "./action";
import { DocumentField } from "./document-field";
import { Account } from "./estate-view";

const STATUS: Record<Status, string> = {
  [Status.Quoting]: "Collecting quotes",
  [Status.Voting]: "Voting",
  [Status.Approved]: "Approved, awaiting completion",
  [Status.Rejected]: "Rejected",
  [Status.Paid]: "Paid",
  [Status.Cancelled]: "Cancelled",
};

interface JobProps {
  job: { id: bigint; work: Work; quotes: { id: number; quote: Quote }[]; votes: (boolean | undefined)[] };
  units: { id: number; unit: Unit }[];
  unitName: string;
  isChair: boolean;
  isManager: boolean;
  onDone: () => Promise<void>;
}

export function Job({ job, units, unitName, isChair, isManager, onDone }: JobProps) {
  const { signer } = useWallet();
  const [chosen, setChosen] = useState(1);
  const { id, work, quotes, votes } = job;
  const needed = Math.floor(units.length / 2) + 1;
  const deadline = formatDeadline(work.deadline);
  const ended = Number(work.deadline) * 1000 <= Date.now();
  const ballots = units.filter(({ unit }, i) => unit.owner === signer?.address && votes[i] === undefined);
  const live = [Status.Quoting, Status.Voting, Status.Approved].includes(work.status);

  return (
    <article className="panel job">
      <header>
        <h3>{work.title}</h3>
        <span className={`status s${work.status}`}>{STATUS[work.status]}</span>
      </header>

      {quotes.length === 0 ? <p>No quotes yet.</p> : (
        <ul className="quotes">
          {quotes.map(({ id: quoteId, quote }) => (
            <li key={quoteId} className={quoteId === work.chosen_quote ? "chosen" : undefined}>
              <strong>{formatAmount(quote.amount)} {unitName}</strong> from <Account address={quote.contractor} />
              {quoteId === work.chosen_quote && <span className="tag">Put to the vote</span>}
            </li>
          ))}
        </ul>
      )}

      {work.chosen_quote > 0 && (
        <div className="tally">
          <div className="votes" aria-hidden="true">
            {units.map(({ id: unitId }, i) => <i key={unitId} className={votes[i] === undefined ? "" : votes[i] ? "yes" : "no"} />)}
          </div>
          <p>
            {work.yes} yes, {work.no} no. {needed} yes vote{needed === 1 ? "" : "s"} needed.
            {work.status === Status.Voting && (
              <> {describeDeadline(work.deadline)}: <time dateTime={deadline.iso}>{deadline.text}</time>.</>
            )}
          </p>
        </div>
      )}

      {work.status === Status.Quoting && isManager && (
        <div className="columns">
          <Action label="Add quote" pending="Adding…" quiet onDone={onDone} run={async (s, f) => levykeep.addQuote(s, id, text(f, "contractor"), parseAmount(text(f, "amount")), await hashField(f, "document"))}>
            <AddressField label="Contractor" name="contractor" />
            <Field label={`Price (${unitName})`} name="amount" inputMode="decimal" />
            <DocumentField label="Quote" name="document" />
          </Action>
          {quotes.length >= 2 && (
            <Action label="Open the vote" pending="Opening…" onDone={onDone} run={(s, f) => levykeep.openVote(s, id, chosen, BigInt(text(f, "minutes")) * 60n)}>
              <div className="field">
                <label htmlFor={`quote-${id}`}>Quote to put to owners</label>
                <select id={`quote-${id}`} value={chosen} onChange={(event) => setChosen(Number(event.target.value))}>
                  {quotes.map(({ id: quoteId, quote }) => <option key={quoteId} value={quoteId}>{`Quote ${quoteId}: ${formatAmount(quote.amount)} ${unitName}`}</option>)}
                </select>
              </div>
              <Field label="Minutes to vote" name="minutes" type="number" min="5" max="86400" defaultValue="1440" hint="Testnet allows votes as short as five minutes." />
            </Action>
          )}
        </div>
      )}

      {work.status === Status.Voting && !ended && ballots.map(({ id: unitId, unit }) => (
        <div key={unitId} className="ballot">
          <span>Vote for {unit.label}</span>
          <Action label="Approve" pending="Voting…" onDone={onDone} run={(s) => levykeep.vote(s, id, unitId, true)} />
          <Action label="Reject" pending="Voting…" quiet onDone={onDone} run={(s) => levykeep.vote(s, id, unitId, false)} />
        </div>
      ))}
      {work.status === Status.Voting && ended && <Action label="Close the vote" pending="Closing…" onDone={onDone} run={(s) => levykeep.closeVote(s, id)} />}
      {work.status === Status.Approved && isChair && <Action label="Confirm the work and pay" pending="Paying…" onDone={onDone} run={(s) => levykeep.confirmAndPay(s, id)} />}
      {live && isChair && <Action label="Cancel this job" pending="Cancelling…" quiet onDone={onDone} run={(s) => levykeep.cancel(s, id)} />}
    </article>
  );
}
