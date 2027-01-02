import { Levykeep, TESTNET } from "@levykeep/sdk";

export const levykeep = new Levykeep(TESTNET);
export const INDEXER_URL = (process.env.NEXT_PUBLIC_INDEXER_URL ?? "").replace(/\/$/, "");
export const DEMO_ESTATE = 1n;

export const DAY = 86_400n;

export function shortAddress(address: string): string {
  return `${address.slice(0, 5)}…${address.slice(-4)}`;
}

export function tokenName(token: string): string {
  return token === TESTNET.nativeToken ? "XLM" : "tokens";
}

export function explorerUrl(kind: "contract" | "account" | "tx", id: string): string {
  return `https://stellar.expert/explorer/testnet/${kind}/${id}`;
}

/** Whole days read better than seconds; short test periods fall back to minutes. */
export function describePeriod(secs: bigint): string {
  if (secs === 30n * DAY) return "month";
  if (secs % DAY === 0n) return secs === DAY ? "day" : `${secs / DAY} days`;
  return `${secs / 60n} minutes`;
}

/** A length of time in the largest unit that fits it exactly enough to read. */
export function describeWait(secs: bigint): string {
  const [size, unit] = secs >= DAY ? [DAY, "day"] : secs >= 3_600n ? [3_600n, "hour"] : secs >= 60n ? [60n, "minute"] : [1n, "second"];
  const amount = secs / size;
  return `${amount} ${unit}${amount === 1n ? "" : "s"}`;
}

export function describeDeadline(deadline: bigint, now = Date.now()): string {
  const left = Number(deadline) - Math.floor(now / 1000);
  if (left <= 0) return "Voting has ended";
  const [amount, unit] =
    left >= 86_400 ? [Math.floor(left / 86_400), "day"] : left >= 3_600 ? [Math.floor(left / 3_600), "hour"] : [Math.ceil(left / 60), "minute"];
  return `${amount} ${unit}${amount === 1 ? "" : "s"} left to vote`;
}

/** The exact moment voting ends, in the reader's own language and time zone. */
export function formatDeadline(deadline: bigint, locale?: string, timeZone?: string): { iso: string; text: string } {
  const date = new Date(Number(deadline) * 1000);
  return { iso: date.toISOString(), text: date.toLocaleString(locale, { dateStyle: "medium", timeStyle: "short", timeZone }) };
}
