import { expect, test } from "vitest";
import { describeDeadline, describePeriod, describeWait, shortAddress } from "./levykeep";

test("periods", () => {
  expect(describePeriod(2_592_000n)).toBe("month");
  expect(describePeriod(604_800n)).toBe("7 days");
  expect(describePeriod(300n)).toBe("5 minutes");
});

test("deadlines", () => {
  const now = 1_000_000_000;
  const at = (secs: number) => BigInt(now / 1000 + secs);
  expect(describeDeadline(at(0), now)).toBe("Voting has ended");
  expect(describeDeadline(at(61), now)).toBe("2 minutes left to vote");
  expect(describeDeadline(at(3_600), now)).toBe("1 hour left to vote");
  expect(describeDeadline(at(172_800), now)).toBe("2 days left to vote");
});

test("waiting periods", () => {
  expect(describeWait(2_592_000n)).toBe("30 days");
  expect(describeWait(86_400n)).toBe("1 day");
  expect(describeWait(7_200n)).toBe("2 hours");
  expect(describeWait(300n)).toBe("5 minutes");
  expect(describeWait(45n)).toBe("45 seconds");
});

test("addresses", () => {
  expect(shortAddress("GCPYWFPCLA4S2RQM6DJRYQT3YKPYJX24HK5BAP2G5GX76S33QGN4UALV")).toBe("GCPYW…UALV");
});
