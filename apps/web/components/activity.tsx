"use client";

import { formatAmount } from "@levykeep/sdk";
import { useEffect, useState } from "react";
import { fetchEvents, type IndexedEvent } from "@/lib/history";
import { explorerUrl, INDEXER_URL, shortAddress } from "@/lib/levykeep";

const STATUS_NAMES = ["collecting quotes", "open for voting", "approved", "rejected", "paid", "cancelled"];

function describe({ name, unitId, workId, data }: IndexedEvent): string {
  const amount = (field: string) => formatAmount(BigInt(String(data[field])));
  const account = (field: string) => shortAddress(String(data[field]));
  switch (name) {
    case "estate_created": return "Estate created";
    case "unit_added": return `${data.label} added`;
    case "weight_set": return `Unit ${unitId} pays ${Number(data.weight) / 100}% of the charge`;
    case "units_sealed": return `Unit list sealed at ${data.unit_count}`;
    case "unit_transferred": return `Unit ${unitId} transferred to ${account("to")}`;
    case "recovery_requested": return `Chair asked to move unit ${unitId} to ${account("new_owner")}`;
    case "recovery_stopped": return `Recovery of unit ${unitId} stopped by ${account("by")}`;
    case "unit_recovered": return `Unit ${unitId} recovered: now owned by ${account("to")}`;
    case "manager_changed": return `Manager changed to ${account("new_manager")}`;
    case "chair_vote_cast": return `Unit ${unitId} backed ${account("candidate")} as chair`;
    case "chair_changed": return `Owners elected ${account("new_chair")} as chair`;
    case "fund_opened": return `Fund opened with ${Number(data.reserve_bps) / 100}% going to the reserve`;
    case "reserve_share_raised": return `Reserve share raised to ${Number(data.reserve_bps) / 100}%`;
    case "levy_set": return `Charge set to ${amount("amount")} per unit`;
    case "levy_paid": return `Unit ${unitId} paid: ${amount("to_operating")} to running costs, ${amount("to_reserve")} to the reserve`;
    case "operating_spent": return `Manager paid ${amount("amount")} to ${account("to")}`;
    case "reserve_released": return `Reserve paid ${amount("amount")} to ${account("to")}`;
    case "work_proposed": return `Job ${workId} proposed: ${data.title}`;
    case "quote_added": return `Job ${workId}: quote of ${amount("amount")} from ${account("contractor")}`;
    case "vote_opened": return `Job ${workId}: voting opened`;
    case "vote_cast": return `Job ${workId}: unit ${data.unit_id} voted ${data.approve ? "yes" : "no"}`;
    case "stage_paid": return `Job ${workId}: stage ${data.stage} paid, ${amount("amount")}`;
    case "status_changed": return `Job ${workId}: ${STATUS_NAMES[Number(data.status)] ?? "updated"}`;
    default: return name.replaceAll("_", " ");
  }
}

/** History from the indexer. Hidden when no indexer is configured. */
export function Activity({ estateId, version }: { estateId: bigint; version: unknown }) {
  const [events, setEvents] = useState<IndexedEvent[]>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!INDEXER_URL) return;
    const abort = new AbortController();
    fetchEvents(estateId, "", abort.signal)
      .then((latest) => {
        setEvents(latest);
        setFailed(false);
      })
      .catch(() => { if (!abort.signal.aborted) setFailed(true); });
    return () => abort.abort();
  }, [estateId, version]);

  if (!INDEXER_URL) return null;
  return (
    <section>
      <h2>History</h2>
      {failed && <p className="notice bad" role="alert">The history service is not answering. Balances above are read from Stellar and are current.</p>}
      {!events && !failed && <p>Loading…</p>}
      <ol className="history">
        {events?.map((event) => (
          <li key={event.id}>
            <time dateTime={event.closedAt}>{new Date(event.closedAt).toLocaleString()}</time>
            <a href={explorerUrl("tx", event.txHash)}>{describe(event)}</a>
          </li>
        ))}
      </ol>
    </section>
  );
}
