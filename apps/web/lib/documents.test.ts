import { hashDocument } from "@levykeep/sdk";
import { expect, test } from "vitest";
import { findMatches, hashField, toHex } from "./documents";

function form(value: string | File): FormData {
  const data = new FormData();
  data.set("document", value);
  return data;
}
const hash = async (value: string | File) => toHex(await hashField(form(value), "document"));

test("a file is hashed by its exact bytes", async () => {
  const bytes = new Uint8Array([0, 255, 13, 10, 32]);
  const expected = toHex(await hashDocument(bytes.buffer));
  expect(await hash(new File([bytes], "a.pdf"))).toBe(expected);
  expect(await hash(new File([bytes], "renamed.pdf"))).toBe(expected);
  expect(await hash(new File([bytes, " "], "a.pdf"))).not.toBe(expected);
});

test("pasted text ignores outer spaces and Windows line endings", async () => {
  expect(await hash("  one\r\ntwo\n")).toBe(await hash("one\ntwo"));
  expect(await hash("one two")).not.toBe(await hash("one\ntwo"));
  expect(await hash("abc")).toBe(toHex(await hashDocument("abc")));
});

test("nothing to hash is refused", async () => {
  await expect(hash(" \n ")).rejects.toThrow("Enter the text first.");
  await expect(hash(new File([], "empty.pdf"))).rejects.toThrow(/empty/);
});

test("matches name every record made from the document", async () => {
  const [scope, shared, invoice] = await Promise.all(["scope", "shared", "invoice"].map((text) => hashDocument(text)));
  const quote = (contractor: string) => ({ contractor, amount: 5n, stages: [5n], document_hash: shared! });
  const jobs = [
    { work: { title: "Pump", scope_hash: scope! }, quotes: [{ id: 1, quote: quote("A") }, { id: 2, quote: quote("B") }] },
    { work: { title: "Roof", scope_hash: shared! }, quotes: [] },
  ];
  const event = { id: "1", closedAt: "2027-01-01T00:00:00Z", txHash: "", name: "operating_spent", data: { to: "C", amount: "7", document_hash: toHex(invoice!) } };
  expect(findMatches(scope!, jobs)).toEqual([{ kind: "scope", job: "Pump" }]);
  expect(findMatches(shared!, jobs).map((match) => match.kind)).toEqual(["quote", "quote", "scope"]);
  expect(findMatches(invoice!, jobs)).toEqual([]);
  expect(findMatches(invoice!, jobs, [event])).toEqual([{ kind: "invoice", to: "C", amount: 7n, paidAt: event.closedAt }]);
});
