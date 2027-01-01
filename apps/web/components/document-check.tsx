"use client";

import { formatAmount } from "@levykeep/sdk";
import { useRef, useState } from "react";
import { findMatches, hashField, type Match } from "@/lib/documents";
import { fetchAllEvents, type IndexedEvent } from "@/lib/history";
import { INDEXER_URL } from "@/lib/levykeep";
import { DocumentField } from "./document-field";
import { Account, type EstateData } from "./estate-view";

interface Result {
  matches: Match[];
  /** False when payments could not be searched, so an invoice may be on record after all. */
  sawInvoices: boolean;
}

/** Lets anyone test a document they were sent against what is on record. */
export function DocumentCheck({ estateId, jobs, unitName }: { estateId: bigint; jobs: EstateData["jobs"]; unitName: string }) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>();
  const [error, setError] = useState<string>();
  // Goes up whenever the document changes, so a slow check cannot report on the wrong one.
  const run = useRef(0);

  function clear() {
    run.current += 1;
    setBusy(false);
    setResult(undefined);
    setError(undefined);
  }

  async function check(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    clear();
    const current = run.current;
    setBusy(true);
    try {
      const hash = await hashField(form, "document");
      const events: IndexedEvent[] | undefined = INDEXER_URL ? await fetchAllEvents(estateId).catch(() => undefined) : undefined;
      if (run.current === current) setResult({ matches: findMatches(hash, jobs, events), sawInvoices: events !== undefined });
    } catch (cause) {
      if (run.current === current) setError(cause instanceof Error ? cause.message : "Something went wrong.");
    } finally {
      if (run.current === current) setBusy(false);
    }
  }

  return (
    <section>
      <h2>Check a document</h2>
      <div className="panel">
        <p>Were you sent a quote, a scope of work or an invoice? See whether it is the same one recorded for this estate. You do not need an account.</p>
        <form className="action" onSubmit={check} onChange={clear}>
          <div className="fields">
            <DocumentField label="Document to check" name="document" hint="It stays in your browser. Nothing is uploaded." />
          </div>
          <button type="submit" className="quiet" disabled={busy}>{busy ? "Checking…" : "Check"}</button>
        </form>
        <div role="status">
          {result && result.matches.length > 0 && (
            <div className="notice good">
              <p><strong>It matches.</strong> This is an exact copy of:</p>
              <ul>{result.matches.map((match, i) => <li key={i}><Describe match={match} unitName={unitName} /></li>)}</ul>
            </div>
          )}
          {result && result.matches.length === 0 && (
            <div className="notice neutral">
              <p><strong>No match.</strong> No {result.sawInvoices ? "scope, quote or invoice" : "scope or quote"} on this estate was recorded from this exact document.</p>
              <p>A scan, or a copy that was edited or saved again, will not match either. Ask the manager for the original.</p>
              {!result.sawInvoices && <p>Invoices for running costs could not be checked, because the history service is not available.</p>}
            </div>
          )}
        </div>
        {error && <p className="notice bad" role="alert">{error}</p>}
      </div>
    </section>
  );
}

function Describe({ match, unitName }: { match: Match; unitName: string }) {
  switch (match.kind) {
    case "scope": return <>the scope of work for “{match.job}”</>;
    case "quote": return <>the quote of {formatAmount(match.quote.amount)} {unitName} from <Account address={match.quote.contractor} /> for “{match.job}”</>;
    case "invoice": return <>the invoice for {formatAmount(match.amount)} {unitName} paid to <Account address={match.to} /> on {new Date(match.paidAt).toLocaleDateString()}</>;
  }
}
