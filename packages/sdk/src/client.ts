import { contract } from "@stellar/stellar-sdk";
import type { LevykeepConfig } from "./config";
import { type ContractName, explain, LevykeepError } from "./errors";
import type { Estate, Fund, Levy, Quote, Recovery, Signer, Unit, Work } from "./types";

type Args = Record<string, unknown>;

/** Shown when a transaction fails on the network although it worked when simulated. */
export const OVERTAKEN = "Something else changed at the same moment, so this did not go through. Nothing was saved. Try again.";

/** The most job ids the works contract returns at once. */
const PAGE = 50;

/** Typed access to the three Levykeep contracts. */
export class Levykeep {
  private readonly clients = new Map<ContractName, Promise<contract.Client>>();

  constructor(readonly config: LevykeepConfig) {}

  // Reads. These are simulated, so they cost nothing and need no wallet.

  estate(id: bigint): Promise<Estate> {
    return this.read("registry", "estate", { estate_id: id });
  }
  estateCount(): Promise<bigint> {
    return this.read("registry", "estate_count");
  }
  unit(estateId: bigint, unitId: number): Promise<Unit> {
    return this.read("registry", "unit", { estate_id: estateId, unit_id: unitId });
  }
  fund(estateId: bigint): Promise<Fund> {
    return this.read("fund", "fund", { estate_id: estateId });
  }
  async levy(estateId: bigint): Promise<Levy | undefined> {
    return (await this.read<Levy | null>("fund", "levy", { estate_id: estateId })) ?? undefined;
  }
  balanceDue(estateId: bigint, unitId: number): Promise<bigint> {
    return this.read("fund", "balance_due", { estate_id: estateId, unit_id: unitId });
  }
  work(workId: bigint): Promise<Work> {
    return this.read("works", "work", { work_id: workId });
  }
  quote(workId: bigint, quoteId: number): Promise<Quote> {
    return this.read("works", "quote", { work_id: workId, quote_id: quoteId });
  }
  /** How a unit voted, or undefined if it has not. */
  async voteOf(workId: bigint, unitId: number): Promise<boolean | undefined> {
    return (await this.read<boolean | null>("works", "vote_of", { work_id: workId, unit_id: unitId })) ?? undefined;
  }
  workCount(): Promise<bigint> {
    return this.read("works", "work_count");
  }
  minVotingSecs(): Promise<bigint> {
    return this.read("works", "min_voting_secs");
  }

  /** Reserve money set aside for jobs under vote or approved. */
  committed(estateId: bigint): Promise<bigint> {
    return this.read("works", "committed", { estate_id: estateId });
  }
  /** The account a unit backs as the next chair, if any. */
  async chairVoteOf(estateId: bigint, unitId: number): Promise<string | undefined> {
    return (await this.read<string | null>("registry", "chair_vote_of", { estate_id: estateId, unit_id: unitId })) ?? undefined;
  }

  /** The recovery under way in an estate, if any. */
  async recoveryOf(estateId: bigint): Promise<Recovery | undefined> {
    return (await this.read<Recovery | null>("registry", "recovery_of", { estate_id: estateId })) ?? undefined;
  }
  /** How long an owner has to stop a recovery. */
  recoverySecs(): Promise<bigint> {
    return this.read("registry", "recovery_secs");
  }

  /** Every job for one estate, newest first. */
  async worksOf(estateId: bigint): Promise<{ id: bigint; work: Work }[]> {
    const ids: bigint[] = [];
    for (;;) {
      const page = await this.read<bigint[]>("works", "works_of", { estate_id: estateId, start: ids.length + 1, limit: PAGE });
      ids.push(...page);
      if (page.length < PAGE) break;
    }
    const works = await inBatches(ids.length, async (n) => ({ id: ids[n - 1]!, work: await this.work(ids[n - 1]!) }));
    return works.reverse();
  }

  async unitsOf(estateId: bigint, count: number): Promise<{ id: number; unit: Unit }[]> {
    return inBatches(count, async (id) => ({ id, unit: await this.unit(estateId, id) }));
  }

  async quotesOf(workId: bigint, count: number): Promise<{ id: number; quote: Quote }[]> {
    return inBatches(count, async (id) => ({ id, quote: await this.quote(workId, id) }));
  }

  // Writes. Each one is simulated, signed by `signer` and sent.

  createEstate(signer: Signer, manager: string, name: string): Promise<bigint> {
    return this.write(signer, "registry", "create_estate", { chair: signer.address, manager, name });
  }
  addUnit(signer: Signer, estateId: bigint, label: string, owner: string): Promise<number> {
    return this.write(signer, "registry", "add_unit", { estate_id: estateId, label, owner });
  }
  /** Sets a unit's share of the standard charge. 10,000 is the full charge. Only before sealing. */
  setWeight(signer: Signer, estateId: bigint, unitId: number, weight: number): Promise<void> {
    return this.write(signer, "registry", "set_weight", { estate_id: estateId, unit_id: unitId, weight });
  }
  sealUnits(signer: Signer, estateId: bigint): Promise<void> {
    return this.write(signer, "registry", "seal_units", { estate_id: estateId });
  }
  transferUnit(signer: Signer, estateId: bigint, unitId: number, newOwner: string): Promise<void> {
    return this.write(signer, "registry", "transfer_unit", { estate_id: estateId, unit_id: unitId, new_owner: newOwner });
  }
  /** Starts the waiting period to move a unit whose owner lost their key. Signed by the chair. */
  requestRecovery(signer: Signer, estateId: bigint, unitId: number, newOwner: string): Promise<void> {
    return this.write(signer, "registry", "request_recovery", { estate_id: estateId, unit_id: unitId, new_owner: newOwner });
  }
  /** Signed by the unit's owner or the chair. */
  stopRecovery(signer: Signer, estateId: bigint): Promise<void> {
    return this.write(signer, "registry", "stop_recovery", { estate_id: estateId, caller: signer.address });
  }
  /** Signed by the new owner, once the waiting period is over. */
  completeRecovery(signer: Signer, estateId: bigint): Promise<void> {
    return this.write(signer, "registry", "complete_recovery", { estate_id: estateId });
  }
  setManager(signer: Signer, estateId: bigint, newManager: string): Promise<void> {
    return this.write(signer, "registry", "set_manager", { estate_id: estateId, new_manager: newManager });
  }
  voteChair(signer: Signer, estateId: bigint, unitId: number, candidate: string): Promise<void> {
    return this.write(signer, "registry", "vote_chair", { estate_id: estateId, unit_id: unitId, candidate });
  }
  openFund(signer: Signer, estateId: bigint, token: string, reserveBps: number): Promise<void> {
    return this.write(signer, "fund", "open_fund", { estate_id: estateId, token, reserve_bps: reserveBps });
  }
  raiseReserveShare(signer: Signer, estateId: bigint, reserveBps: number): Promise<void> {
    return this.write(signer, "fund", "raise_reserve_share", { estate_id: estateId, reserve_bps: reserveBps });
  }
  setLevy(signer: Signer, estateId: bigint, amount: bigint, periodSecs: bigint): Promise<void> {
    return this.write(signer, "fund", "set_levy", { estate_id: estateId, amount, period: periodSecs });
  }
  pay(signer: Signer, estateId: bigint, unitId: number, amount: bigint): Promise<void> {
    return this.write(signer, "fund", "pay", { payer: signer.address, estate_id: estateId, unit_id: unitId, amount });
  }
  spendOperating(signer: Signer, estateId: bigint, to: string, amount: bigint, documentHash: Uint8Array): Promise<void> {
    return this.write(signer, "fund", "spend_operating", { estate_id: estateId, to, amount, document_hash: documentHash });
  }
  propose(signer: Signer, estateId: bigint, title: string, scopeHash: Uint8Array): Promise<bigint> {
    return this.write(signer, "works", "propose", { proposer: signer.address, estate_id: estateId, title, scope_hash: scopeHash });
  }
  addQuote(signer: Signer, workId: bigint, contractor: string, amount: bigint, documentHash: Uint8Array): Promise<number> {
    return this.write(signer, "works", "add_quote", { work_id: workId, contractor, amount, document_hash: documentHash });
  }
  /** A quote paid in parts. Its amount is the sum of the stages. */
  addStagedQuote(signer: Signer, workId: bigint, contractor: string, stages: bigint[], documentHash: Uint8Array): Promise<number> {
    return this.write(signer, "works", "add_staged_quote", { work_id: workId, contractor, stages, document_hash: documentHash });
  }
  openVote(signer: Signer, workId: bigint, quoteId: number, votingSecs: bigint): Promise<void> {
    return this.write(signer, "works", "open_vote", { work_id: workId, quote_id: quoteId, voting_secs: votingSecs });
  }
  vote(signer: Signer, workId: bigint, unitId: number, approve: boolean): Promise<void> {
    return this.write(signer, "works", "vote", { work_id: workId, unit_id: unitId, approve });
  }
  closeVote(signer: Signer, workId: bigint): Promise<void> {
    return this.write(signer, "works", "close_vote", { work_id: workId });
  }
  confirmAndPay(signer: Signer, workId: bigint): Promise<void> {
    return this.write(signer, "works", "confirm_and_pay", { work_id: workId });
  }
  /** Pays one stage. Stages count from 1 and are paid in order. */
  confirmStage(signer: Signer, workId: bigint, stage: number): Promise<void> {
    return this.write(signer, "works", "confirm_stage", { work_id: workId, stage });
  }
  cancel(signer: Signer, workId: bigint): Promise<void> {
    return this.write(signer, "works", "cancel", { work_id: workId });
  }

  /** Loads a contract's interface from the network once and reuses it. */
  private client(name: ContractName): Promise<contract.Client> {
    let client = this.clients.get(name);
    if (!client) {
      client = contract.Client.from({
        contractId: this.config[name],
        rpcUrl: this.config.rpcUrl,
        networkPassphrase: this.config.networkPassphrase,
      });
      client.catch(() => this.clients.delete(name));
      this.clients.set(name, client);
    }
    return client;
  }

  private async read<T>(name: ContractName, method: string, args: Args = {}): Promise<T> {
    try {
      const tx = await contract.Client.invoke<unknown>(await this.client(name), method, args);
      keepErrorCodes(tx);
      return unwrap<T>(tx.result);
    } catch (cause) {
      throw explain(name, method, cause);
    }
  }

  private async write<T>(signer: Signer, name: ContractName, method: string, args: Args): Promise<T> {
    try {
      const tx = await contract.Client.invoke<unknown>(await this.client(name), method, args, {
        publicKey: signer.address,
        signTransaction: signer.signTransaction,
        // Ten times the minimum, so a busy ledger does not strand the payment.
        fee: "1000",
      });
      keepErrorCodes(tx);
      unwrap(tx.result);
      const sent = await tx.signAndSend();
      // It worked when simulated, so another transaction got in between.
      if (sent.getTransactionResponse?.status === "FAILED") throw new LevykeepError(OVERTAKEN);
      return unwrap<T>(sent.result);
    } catch (cause) {
      throw explain(name, method, cause);
    }
  }
}

/**
 * The Stellar SDK swaps contract error codes for doc comments, which are written
 * for developers. Without the swap the original error, code included, is thrown.
 */
function keepErrorCodes(tx: contract.AssembledTransaction<unknown>): void {
  tx.options.errorTypes = undefined;
}

/** Contract functions that can fail return a Result. This opens it. */
function unwrap<T>(result: unknown): T {
  const isResult = typeof result === "object" && result !== null && "unwrap" in result;
  return isResult ? (result as contract.Result<T>).unwrap() : (result as T);
}

/** Runs `load` for 1..count, a few at a time, and keeps the order. */
async function inBatches<T>(count: number, load: (n: number) => Promise<T>, size = 8): Promise<T[]> {
  const out: T[] = [];
  for (let first = 1; first <= count; first += size) {
    const batch = Array.from({ length: Math.min(size, count - first + 1) }, (_, i) => load(first + i));
    out.push(...(await Promise.all(batch)));
  }
  return out;
}
