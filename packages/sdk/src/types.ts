export interface Estate {
  name: string;
  chair: string;
  manager: string;
  unit_count: number;
  sealed: boolean;
}

export interface Unit {
  label: string;
  owner: string;
  /** Share of the standard charge this unit pays, in basis points. */
  weight: number;
}

/** A request to move a unit whose owner has lost their key. */
export interface Recovery {
  unit_id: number;
  new_owner: string;
  /** The new owner can complete the recovery from this time on, in seconds. */
  ready_at: bigint;
}

export interface Fund {
  token: string;
  reserve_bps: number;
  operating: bigint;
  reserve: bigint;
}

export interface Levy {
  amount: bigint;
  period: bigint;
  start: bigint;
  accrued: bigint;
}

export enum Status {
  Quoting = 0,
  Voting = 1,
  Approved = 2,
  Rejected = 3,
  Paid = 4,
  Cancelled = 5,
}

export interface Work {
  estate_id: bigint;
  title: string;
  scope_hash: Uint8Array;
  status: Status;
  quote_count: number;
  chosen_quote: number;
  yes: number;
  no: number;
  deadline: bigint;
  /** Stages of the chosen quote paid so far. */
  stages_paid: number;
}

export interface Quote {
  contractor: string;
  amount: bigint;
  /** What each stage pays, in order. Adds up to `amount`. */
  stages: bigint[];
  document_hash: Uint8Array;
}

/** An account and the function that signs for it. Wallets provide this. */
export interface Signer {
  address: string;
  signTransaction: (
    xdr: string,
    options?: { networkPassphrase?: string; address?: string },
  ) => Promise<{ signedTxXdr: string; signerAddress?: string }>;
}
