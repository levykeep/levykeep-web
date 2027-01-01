import { INDEXER_URL } from "./levykeep";

export interface IndexedEvent {
  id: string;
  closedAt: string;
  txHash: string;
  name: string;
  workId?: number;
  unitId?: number;
  data: Record<string, unknown>;
}

/** The most events the indexer returns at once. */
const PAGE = 200;

export async function fetchEvents(estateId: bigint, query = "", signal?: AbortSignal): Promise<IndexedEvent[]> {
  const response = await fetch(`${INDEXER_URL}/v1/estates/${estateId}/events${query}`, { signal });
  if (!response.ok) throw new Error(`indexer: ${response.status}`);
  return ((await response.json()) as { events: IndexedEvent[] }).events;
}

export async function fetchAllEvents(estateId: bigint): Promise<IndexedEvent[]> {
  const all: IndexedEvent[] = [];
  for (;;) {
    const last = all.at(-1);
    const page = await fetchEvents(estateId, `?limit=${PAGE}${last ? `&before=${encodeURIComponent(last.id)}` : ""}`);
    all.push(...page);
    if (page.length < PAGE) return all;
  }
}
