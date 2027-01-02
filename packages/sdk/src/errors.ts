export type ContractName = "registry" | "fund" | "works";

const MESSAGES: Record<ContractName, Record<number, string>> = {
  registry: {
    1: "That estate does not exist.",
    2: "That unit does not exist.",
    3: "The chair and the manager must be different people.",
    4: "This estate is sealed, so its units can no longer change.",
    5: "Add at least one unit before sealing.",
    6: "Names must be between 1 and 64 characters.",
    7: "That number is too large.",
    8: "Seal the estate before electing a chair.",
    9: "That account is already the chair.",
    10: "That account already owns this unit.",
    11: "This estate already has a recovery under way. Finish or stop it first.",
    12: "There is no recovery under way.",
    13: "The waiting period is not over yet.",
    14: "Only the unit’s owner or the chair can stop a recovery.",
    15: "The share must be between 0.01% and 10,000%.",
  },
  fund: {
    1: "This estate has not opened a fund yet.",
    2: "This estate already has a fund.",
    3: "Seal the estate before opening its fund.",
    4: "The reserve share must be above the current one and no more than 100%.",
    5: "Enter an amount above zero.",
    6: "The billing period must be longer than zero.",
    7: "The operating balance does not cover that.",
    8: "The reserve does not cover that.",
    9: "The works contract is already linked.",
    10: "The works contract is not linked yet.",
    11: "That number is too large.",
  },
  works: {
    1: "That job does not exist.",
    2: "That quote does not exist.",
    3: "Only the chair or the manager can propose a job.",
    4: "Seal the estate before proposing jobs.",
    5: "Titles must be between 1 and 96 characters.",
    6: "Enter an amount above zero.",
    7: "This job has moved on, so that step is no longer possible.",
    8: "This job already has the most quotes it can hold.",
    9: "That contractor has already quoted for this job.",
    10: "The chair and the manager cannot act as contractors.",
    11: "A vote needs quotes from at least two contractors.",
    12: "That voting period is too short or too long.",
    13: "Voting has ended.",
    14: "Voting is still open.",
    15: "This unit has already voted.",
    16: "That number is too large.",
    17: "The reserve cannot cover this on top of the jobs already under way.",
    18: "A quote can have between 1 and 12 stages.",
    19: "That stage is not the next one to pay. It may already be paid.",
  },
};

/** A failure with a message that is safe to show to people. */
export class LevykeepError extends Error {
  constructor(
    message: string,
    readonly code?: number,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "LevykeepError";
  }
}

/**
 * Codes that come from a contract further down the call. The network reports
 * only the number, and the three contracts number their errors independently.
 */
const NESTED: Record<string, Record<number, ContractName>> = {
  "fund.open_fund": { 1: "registry" },
  "fund.pay": { 2: "registry" },
  "fund.balance_due": { 1: "registry", 2: "registry" },
  "works.propose": { 1: "registry" },
  "works.vote": { 2: "registry" },
  "works.confirm_and_pay": { 1: "fund", 8: "fund", 11: "fund" },
  "works.confirm_stage": { 1: "fund", 8: "fund", 11: "fund" },
  "works.open_vote": { 1: "fund" },
};

/** Turns anything a contract call throws into a readable error. */
export function explain(contract: ContractName, method: string, cause: unknown): LevykeepError {
  if (cause instanceof LevykeepError) return cause;
  const text = cause instanceof Error ? cause.message : String(cause);
  const match = /Error\(Contract, #(\d+)\)/.exec(text);
  if (match) {
    const code = Number(match[1]);
    const source = NESTED[`${contract}.${method}`]?.[code] ?? contract;
    return new LevykeepError(MESSAGES[source][code] ?? `The contract refused this (code ${code}).`, code, { cause });
  }
  if (/declined|rejected by user|user rejected/i.test(text)) {
    return new LevykeepError("You declined the request in your wallet.", undefined, { cause });
  }
  if (/account not found|does not exist/i.test(text)) {
    return new LevykeepError("This account has no XLM yet, so it cannot sign transactions.", undefined, { cause });
  }
  if (/insufficient|balance is not (sufficient|within)/i.test(text)) {
    return new LevykeepError("The account does not hold enough to cover this.", undefined, { cause });
  }
  return new LevykeepError("The network could not complete this. Try again in a moment.", undefined, { cause });
}
