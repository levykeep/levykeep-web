# How the fund works

Each estate has one fund with two balances.

| Balance | Who can spend it | On what |
| --- | --- | --- |
| Operating | The manager | Anything, up to the balance |
| Reserve | Nobody directly | Jobs approved by the owners |

## The split

The chair sets a reserve share when opening the fund. It is stored in basis points: 2,500 is 25%. The chair can raise it later. Nobody can lower it.

Three flats each pay 100 XLM into a fund with a 25% share:

| | Operating | Reserve |
| --- | --- | --- |
| After three payments | 225 | 75 |
| Manager pays a 40 XLM security invoice | 185 | 75 |
| Reserve pays a 50 XLM pump replacement | 185 | 25 |

These are the real figures of [demo estate 1](https://levykeep.github.io/levykeep-web/estate/?id=1).

When a payment does not divide evenly, the reserve share is rounded up.

## The service charge

The chair sets one standard charge for the estate. Every unit owes all of it each period, unless the chair gave the unit a different share before sealing. The first charge is due as soon as the chair sets it, and again every period after that.

### Units that pay more or less

Many estates charge by floor area. Before sealing, the chair can set a unit's share of the charge. With a standard charge of 100 XLM:

| Unit | Share | Owes each period |
| --- | --- | --- |
| Studio | 50% | 50 |
| Flat | 100% | 100 |
| Penthouse | 250% | 250 |

Shares are fixed when the estate is sealed, so no owner can be singled out later. A share changes what a unit pays, not its vote: every unit has one.

Shares are stored in basis points, from 1 (0.01%) to 1,000,000 (10,000%). When a share does not divide evenly, the unit's total is rounded up. This happens once, on everything charged so far, so the difference is always less than the token's smallest unit and does not grow over time.

### Balances

A unit's balance is everything charged so far minus everything paid. A negative balance means the unit has paid ahead.

Changing the charge takes effect at the next due date, so no period is billed twice. If the charge is 100 and the chair raises it to 300 halfway through a month, owners still owe 100 for that month.

Levykeep records arrears. It does not add interest, and owners in arrears can still vote.

## The token

The chair picks the token when opening the fund. It cannot be changed afterwards. Any Stellar asset contract or SEP-41 token works.
