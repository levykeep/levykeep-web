import { Keypair, contract } from "@stellar/stellar-sdk";
import { expect, test } from "vitest";
import { hashDocument, Levykeep, OVERTAKEN, parseAmount, type Signer, Status, TESTNET } from "./index";

// Talks to the live testnet contracts. Run with: LIVE=1 pnpm test
// One at a time: estates created in the same ledger compete for the same number.
const live = process.env.LIVE === "1" ? test : test.skip;
const levykeep = new Levykeep(TESTNET);

async function funded(): Promise<Signer> {
  const keypair = Keypair.random();
  const response = await fetch(`https://friendbot.stellar.org?addr=${keypair.publicKey()}`);
  if (!response.ok) throw new Error(`friendbot: ${response.status}`);
  return {
    address: keypair.publicKey(),
    signTransaction: contract.basicNodeSigner(keypair, TESTNET.networkPassphrase).signTransaction,
  };
}

live("reads the demo estate", { timeout: 60_000 }, async () => {
  const [estate, fund, works] = await Promise.all([levykeep.estate(1n), levykeep.fund(1n), levykeep.worksOf(1n)]);
  expect(estate).toMatchObject({ name: "Palm Court (demo)", unit_count: 3, sealed: true });
  expect(fund).toMatchObject({ reserve_bps: 2500, token: TESTNET.nativeToken });
  expect(works.map(({ work }) => work.status)).toContain(Status.Paid);
  // On job 1, units 1 and 2 said yes and unit 3 never voted.
  expect(await Promise.all([1, 2, 3].map((unit) => levykeep.voteOf(1n, unit)))).toEqual([true, true, undefined]);
  // Job 3 has a quote in two stages.
  expect(await levykeep.quote(3n, 1)).toMatchObject({ amount: parseAmount("24"), stages: [parseAmount("8"), parseAmount("16")] });
  expect(await levykeep.recoveryOf(1n)).toBeUndefined();
  await expect(levykeep.estate(999_999n)).rejects.toThrow("That estate does not exist.");
  await expect(levykeep.fund(999_999n)).rejects.toThrow("This estate has not opened a fund yet.");
  await expect(levykeep.balanceDue(1n, 99)).rejects.toThrow("That unit does not exist.");
});

live("charges by share and starts a recovery", { timeout: 120_000 }, async () => {
  const [chair, manager, newKey] = await Promise.all([funded(), funded(), funded()]);
  const id = await levykeep.createEstate(chair, manager.address, "SDK test");
  await levykeep.addUnit(chair, id, "Studio", chair.address);
  await levykeep.addUnit(chair, id, "Flat", chair.address);
  await levykeep.setWeight(chair, id, 1, 5_000);
  await levykeep.sealUnits(chair, id);
  await expect(levykeep.setWeight(chair, id, 1, 10_000)).rejects.toThrow("This estate is sealed");
  await levykeep.openFund(chair, id, TESTNET.nativeToken, 3000);
  await levykeep.setLevy(chair, id, parseAmount("100"), 2_592_000n);
  expect(await Promise.all([1, 2].map((unit) => levykeep.balanceDue(id, unit)))).toEqual([parseAmount("50"), parseAmount("100")]);

  await levykeep.requestRecovery(chair, id, 1, newKey.address);
  expect(await levykeep.recoveryOf(id)).toMatchObject({ unit_id: 1, new_owner: newKey.address });
  await expect(levykeep.completeRecovery(newKey, id)).rejects.toThrow("The waiting period is not over yet.");
  await expect(levykeep.stopRecovery(newKey, id)).rejects.toThrow("Only the unit’s owner or the chair can stop a recovery.");
  await levykeep.stopRecovery(chair, id);
  expect(await levykeep.recoveryOf(id)).toBeUndefined();
});

live("explains when another transaction got in first", { timeout: 60_000 }, async () => {
  const [a, b, manager] = await Promise.all([funded(), funded(), funded()]);
  const results = await Promise.allSettled([a, b].map((signer) => levykeep.createEstate(signer, manager.address, "SDK test")));
  // Both succeed when they land in different ledgers.
  const failures = results.filter((result) => result.status === "rejected");
  expect(failures.length).toBeLessThan(2);
  for (const failure of failures) expect(failure.reason).toMatchObject({ message: OVERTAKEN });
});

live("creates an estate and takes a payment", { timeout: 120_000 }, async () => {
  const [chair, manager] = await Promise.all([funded(), funded()]);
  const id = await levykeep.createEstate(chair, manager.address, "SDK test");
  await levykeep.addUnit(chair, id, "Flat 1", chair.address);
  await levykeep.sealUnits(chair, id);
  await levykeep.openFund(chair, id, TESTNET.nativeToken, 3000);
  await levykeep.pay(chair, id, 1, parseAmount("10"));
  expect(await levykeep.fund(id)).toMatchObject({ operating: parseAmount("7"), reserve: parseAmount("3") });
  const job = await levykeep.propose(chair, id, "Roof", await hashDocument("scope"));
  expect((await levykeep.worksOf(id)).map((entry) => entry.id)).toEqual([job]);
  expect(await levykeep.committed(id)).toBe(0n);
  await expect(levykeep.voteChair(chair, id, 1, chair.address)).rejects.toThrow("That account is already the chair.");
  await expect(
    levykeep.spendOperating(manager, id, chair.address, parseAmount("8"), await hashDocument("invoice")),
  ).rejects.toThrow("The operating balance does not cover that.");
});
