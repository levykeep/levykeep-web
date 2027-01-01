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

Every unit in an estate owes the same amount each period. The first charge is due as soon as the chair sets it, and again every period after that.

A unit's balance is everything charged so far minus everything paid. A negative balance means the unit has paid ahead.

Changing the charge takes effect at the next due date, so no period is billed twice. If the charge is 100 and the chair raises it to 300 halfway through a month, owners still owe 100 for that month.

Levykeep records arrears. It does not add interest, and owners in arrears can still vote.

## The token

The chair picks the token when opening the fund. It cannot be changed afterwards. Any Stellar asset contract or SEP-41 token works.
