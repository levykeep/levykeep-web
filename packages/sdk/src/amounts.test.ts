import { expect, test } from "vitest";
import { formatAmount, hashDocument, parseAmount, parseStages } from "./amounts";
import { explain, LevykeepError } from "./errors";

test("amounts survive a round trip", () => {
  expect(parseAmount("12.5")).toBe(125_000_000n);
  expect(formatAmount(125_000_000n)).toBe("12.50");
  expect(formatAmount(12_345_670_000_000n)).toBe("1,234,567");
  expect(formatAmount(1n)).toBe("0.0000001");
  expect(formatAmount(-50_000_000n)).toBe("-5");
});

test.each(["", "-1", "1e5", "1.12345678", "abc", "1,000", "."])("rejects %j", (text) => {
  expect(() => parseAmount(text)).toThrow();
});

test("documents hash to 32 bytes", async () => {
  const hash = await hashDocument("abc");
  expect(Buffer.from(hash).toString("hex")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});

test("contract codes become readable messages", () => {
  const error = explain("works", "vote", new Error("HostError: Error(Contract, #15)"));
  expect(error).toBeInstanceOf(LevykeepError);
  expect(error.code).toBe(15);
  expect(error.message).toMatch(/already voted/);
  expect(explain("fund", "pay", new Error("socket hang up")).message).toMatch(/Try again/);
});

test("nested errors are credited to the contract that raised them", () => {
  const fail = (code: number) => new Error(`HostError: Error(Contract, #${code})`);
  expect(explain("fund", "balance_due", fail(2)).message).toBe("That unit does not exist.");
  expect(explain("fund", "open_fund", fail(2)).message).toBe("This estate already has a fund.");
  expect(explain("works", "confirm_and_pay", fail(10)).message).toMatch(/cannot act as contractors/);
  expect(explain("works", "confirm_and_pay", fail(8)).message).toBe("The reserve does not cover that.");
});

test("stages must add up to the price", () => {
  expect(parseStages("", 50_000_000n)).toEqual([50_000_000n]);
  expect(parseStages("2 + 3", 50_000_000n)).toEqual([20_000_000n, 30_000_000n]);
  expect(parseStages("2.50+2.5", 50_000_000n)).toEqual([25_000_000n, 25_000_000n]);
  expect(() => parseStages("2 + 4", 50_000_000n)).toThrow("The stages add up to 6, but the price is 5.");
  expect(() => parseStages("2, 3", 50_000_000n)).toThrow("Enter an amount");
  expect(() => parseStages("5 +", 50_000_000n)).toThrow("Enter an amount");
});
