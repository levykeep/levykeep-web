/** Stellar assets use seven decimal places. */
export const DECIMALS = 7;
const UNIT = 10n ** BigInt(DECIMALS);

/** "12.5" becomes 125000000n. Throws on anything that is not a plain amount. */
export function parseAmount(text: string): bigint {
  const match = /^(\d+)(?:\.(\d{1,7}))?$/.exec(text.trim());
  if (!match) throw new Error("Enter an amount such as 120 or 120.50.");
  return BigInt(match[1]!) * UNIT + BigInt((match[2] ?? "").padEnd(DECIMALS, "0"));
}

/**
 * "200 + 300" becomes one amount per stage. They must add up to `total`. An
 * empty text means a single stage that pays everything.
 */
export function parseStages(text: string, total: bigint): bigint[] {
  if (text.trim() === "") return [total];
  const stages = text.split("+").map(parseAmount);
  const sum = stages.reduce((a, b) => a + b, 0n);
  if (sum !== total) throw new Error(`The stages add up to ${formatAmount(sum)}, but the price is ${formatAmount(total)}.`);
  return stages;
}

/** 125000000n becomes "12.50". Keeps extra decimals only when they matter. */
export function formatAmount(value: bigint): string {
  const sign = value < 0n ? "-" : "";
  const abs = value < 0n ? -value : value;
  const whole = (abs / UNIT).toString().replace(/\B(?=(\d{3})+$)/g, ",");
  const fraction = (abs % UNIT).toString().padStart(DECIMALS, "0").replace(/0+$/, "");
  if (fraction === "") return sign + whole;
  return `${sign}${whole}.${fraction.padEnd(2, "0")}`;
}

/** SHA-256 of a document, as the contracts expect it. */
export async function hashDocument(content: string | ArrayBuffer): Promise<Uint8Array> {
  const bytes = typeof content === "string" ? new TextEncoder().encode(content) : content;
  return new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
}
