import { hashDocument, type Quote, type Work } from "@levykeep/sdk";
import type { IndexedEvent } from "./history";

const MAX_BYTES = 100 * 1024 * 1024;

/** Reads a document field, which holds either a file or typed text, and hashes it. */
export async function hashField(form: FormData, name: string): Promise<Uint8Array> {
  const value = form.get(name);
  if (value instanceof File) {
    if (value.size === 0) throw new Error("That file is empty. Choose another one.");
    if (value.size > MAX_BYTES) throw new Error("That file is over 100 MB. Choose a smaller one.");
    let bytes: ArrayBuffer;
    try {
      bytes = await value.arrayBuffer();
    } catch {
      throw new Error("That file could not be read. It may have moved or changed. Choose it again.");
    }
    return hashDocument(bytes);
  }
  // Pasted text picks up stray spaces and Windows line endings. Neither should break a match.
  const content = (value ?? "").replaceAll("\r\n", "\n").trim();
  if (!content) throw new Error("Enter the text first.");
  return hashDocument(content);
}

export function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

interface JobRecord {
  work: Pick<Work, "title" | "scope_hash">;
  quotes: { id: number; quote: Quote }[];
}

export type Match =
  | { kind: "scope"; job: string }
  | { kind: "quote"; job: string; quote: Quote }
  | { kind: "invoice"; to: string; amount: bigint; paidAt: string };

/** Every record on an estate that was made from exactly this document. */
export function findMatches(hash: Uint8Array, jobs: JobRecord[], events: IndexedEvent[] = []): Match[] {
  const wanted = toHex(hash);
  const matches: Match[] = [];
  for (const { work, quotes } of jobs) {
    if (toHex(work.scope_hash) === wanted) matches.push({ kind: "scope", job: work.title });
    for (const { quote } of quotes) {
      if (toHex(quote.document_hash) === wanted) matches.push({ kind: "quote", job: work.title, quote });
    }
  }
  for (const { name, data, closedAt } of events) {
    if (name === "operating_spent" && data.document_hash === wanted) {
      matches.push({ kind: "invoice", to: String(data.to), amount: BigInt(String(data.amount)), paidAt: closedAt });
    }
  }
  return matches;
}
