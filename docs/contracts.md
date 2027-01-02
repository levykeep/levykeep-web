# Contract reference

Three Soroban contracts, deployed on testnet.

| Contract | Address | Job |
| --- | --- | --- |
| Registry | `CDJVEF7DUAK4ACGMGDG3WSXKISA5PQYWV5BB5TLO3EGLGEGPJ3VU2BIC` | Estates, units, owners |
| Fund | `CCSPFI527FX3SLKLWU6B2FEQB72QCSAOSEAVAJWFEEGMCS4BIQSGJ5EH` | Money |
| Works | `CA47KIN3WPW3CYZFNIP3TCARL4KOPDLR6PGMVE7KGFDCMFWKPYRVM5CG` | Quotes, votes, reserve payments |

The fund reads the registry. The works contract reads the registry and calls the fund. Nothing calls the works contract.

Amounts are `i128` in the token's smallest unit. Times are seconds.

## Registry

| Function | Signed by | Returns |
| --- | --- | --- |
| `__constructor(recovery_secs)` | deployer | nothing |
| `create_estate(chair, manager, name)` | `chair` | `u64` estate id |
| `add_unit(estate_id, label, owner)` | chair, before sealing | `u32` unit id |
| `set_weight(estate_id, unit_id, weight)` | chair, before sealing | nothing |
| `seal_units(estate_id)` | chair | nothing |
| `transfer_unit(estate_id, unit_id, new_owner)` | current owner | nothing |
| `request_recovery(estate_id, unit_id, new_owner)` | chair | nothing |
| `stop_recovery(estate_id, caller)` | `caller`: the unit's owner or the chair | nothing |
| `complete_recovery(estate_id)` | new owner, after the wait | nothing |
| `recovery_of(estate_id)` | nobody | `Option<Recovery>` |
| `recovery_secs()` | nobody | `u64` |
| `set_manager(estate_id, new_manager)` | chair | nothing |
| `vote_chair(estate_id, unit_id, candidate)` | unit owner | nothing |
| `chair_vote_of(estate_id, unit_id)` | nobody | `Option<Address>` |
| `estate(estate_id)` | nobody | `Estate` |
| `unit(estate_id, unit_id)` | nobody | `Unit` |
| `estate_count()` | nobody | `u64` |

Names and labels are 1 to 64 bytes. The chair and manager must differ. A weight is a share of the standard charge in basis points, 10,000 unless set.

An estate has at most one recovery under way. `transfer_unit` stops a recovery of the same unit. The deploy script sets the wait to 300 seconds on testnet and 30 days on other networks.

## Fund

| Function | Signed by | Returns |
| --- | --- | --- |
| `__constructor(admin, registry)` | deployer | nothing |
| `set_works(works)` | admin, once | nothing |
| `open_fund(estate_id, token, reserve_bps)` | chair | nothing |
| `raise_reserve_share(estate_id, reserve_bps)` | chair | nothing |
| `set_levy(estate_id, amount, period)` | chair | nothing |
| `pay(payer, estate_id, unit_id, amount)` | `payer` | nothing |
| `spend_operating(estate_id, to, amount, document_hash)` | manager | nothing |
| `release_reserve(estate_id, to, amount)` | works contract | nothing |
| `fund(estate_id)` | nobody | `Fund` |
| `levy(estate_id)` | nobody | `Option<Levy>` |
| `balance_due(estate_id, unit_id)` | nobody | `i128` |
| `works()` | nobody | `Option<Address>` |

The admin links the works contract once. After that the admin has no powers.

## Works

| Function | Signed by | Returns |
| --- | --- | --- |
| `__constructor(registry, fund, min_voting_secs)` | deployer | nothing |
| `propose(proposer, estate_id, title, scope_hash)` | chair or manager | `u64` job id |
| `add_quote(work_id, contractor, amount, document_hash)` | manager | `u32` quote id |
| `add_staged_quote(work_id, contractor, stages, document_hash)` | manager | `u32` quote id |
| `open_vote(work_id, quote_id, voting_secs)` | manager | nothing |
| `vote(work_id, unit_id, approve)` | unit owner | nothing |
| `close_vote(work_id)` | nobody | nothing |
| `confirm_and_pay(work_id)` | chair | nothing |
| `confirm_stage(work_id, stage)` | chair | nothing |
| `cancel(work_id)` | chair | nothing |
| `work(work_id)` | nobody | `Work` |
| `quote(work_id, quote_id)` | nobody | `Quote` |
| `works_of(estate_id, start, limit)` | nobody | `Vec<u64>` job ids, 50 at most |
| `works_count_of(estate_id)` | nobody | `u32` |
| `committed(estate_id)` | nobody | `i128` |
| `vote_of(work_id, unit_id)` | nobody | `Option<bool>` |
| `work_count()` | nobody | `u64` |
| `min_voting_secs()` | nobody | `u64` |

`stages` lists 1 to 12 amounts, and the quoted amount is their sum. `add_quote` records a single stage. `confirm_stage` takes the number of the next unpaid stage, counting from 1, so a repeated call cannot pay twice. `confirm_and_pay` only works for quotes with one stage.

The testnet deployment allows votes as short as 300 seconds. The deploy script uses three days on other networks.

## Calls that collide

`create_estate` and `propose` take the next free number from a shared counter. If two people call the same one within a few seconds, both transactions can be prepared for the same number, and the later one fails. Nothing is saved or paid apart from the network fee. Send it again.

## Events

`stage_paid` is sent only for quotes with more than one stage.

Every event has its name as the first topic and the estate id as the second.

| Event | Third topic |
| --- | --- |
| `estate_created`, `units_sealed`, `manager_changed`, `chair_changed` | |
| `unit_added`, `weight_set`, `unit_transferred`, `recovery_requested`, `recovery_stopped`, `unit_recovered`, `chair_vote_cast` | unit id |
| `fund_opened`, `reserve_share_raised`, `levy_set`, `operating_spent`, `reserve_released` | |
| `levy_paid` | unit id |
| `work_proposed`, `quote_added`, `vote_opened`, `vote_cast`, `stage_paid`, `status_changed` | job id |
