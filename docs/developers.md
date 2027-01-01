# Developer guide

| Repository | Language | Contents |
| --- | --- | --- |
| [levykeep-contracts](https://github.com/levykeep/levykeep-contracts) | Rust | The three contracts, deploy and demo scripts |
| [levykeep-indexer](https://github.com/levykeep/levykeep-indexer) | Go | Event history in PostgreSQL, with a read API |
| [levykeep-web](https://github.com/levykeep/levykeep-web) | TypeScript | The website, the SDK and these docs |

The website reads balances and sends transactions straight to Stellar RPC. The indexer only adds history. The site works without it.

## Run the website

You need Node.js 24 and pnpm.

```bash
git clone https://github.com/levykeep/levykeep-web
cd levykeep-web
pnpm install
pnpm dev
```

| Variable | Needed | Meaning |
| --- | --- | --- |
| `NEXT_PUBLIC_INDEXER_URL` | No | Indexer address. Without it the site hides history |
| `BASE_PATH` | No | Path the site is served from, such as `/levykeep-web` |

## Use the SDK

The SDK lives in `packages/sdk`. It is not published to npm yet.

```ts
import { Levykeep, parseAmount, TESTNET } from "@levykeep/sdk";

const levykeep = new Levykeep(TESTNET);

const fund = await levykeep.fund(1n);
console.log(fund.operating, fund.reserve);

// `signer` is { address, signTransaction }, as wallets provide it.
await levykeep.pay(signer, 1n, 1, parseAmount("100"));
```

Failed calls throw a `LevykeepError` with a readable `message` and the contract's `code`.

## Use the indexer API

| Request | Returns |
| --- | --- |
| `GET /healthz` | `200` when the database answers |
| `GET /v1/estates/{id}/events?limit=50&before={eventId}` | Events, newest first. `limit` is 1 to 200 |
| `GET /v1/estates/{id}/summary` | Totals for one estate |
| `GET /v1/works/{id}/events` | The history of one job, oldest first |

A real reply from `GET /v1/estates/1/summary`:

```json
{
  "estateId": 1,
  "payments": 3,
  "toOperating": "2250000000",
  "toReserve": "750000000",
  "operatingSpent": "400000000",
  "reserveReleased": "500000000"
}
```

Amounts are strings because they can exceed what a JSON number holds.

## Build and test the contracts

```bash
git clone https://github.com/levykeep/levykeep-contracts
cd levykeep-contracts
cargo test --workspace
stellar contract build --out-dir out
```

`scripts/deploy.sh` deploys a fresh copy to testnet. `scripts/demo.sh` runs the whole flow with real testnet transactions and checks the balances at the end.
