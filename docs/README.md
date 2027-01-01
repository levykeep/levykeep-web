# Levykeep

Levykeep holds the service charges of a housing estate or condominium on Stellar. Part of every payment goes into a reserve for major repairs. The manager cannot spend the reserve. It pays only for jobs that the owners approve by vote.

## The problem

Residents pay service charges into an account they cannot see. When the lift fails or the borehole pump dies, the money set aside for it may be gone.

- An audit of Atlantis Estate in Lagos covering 2018 to 2020 reported serious mismanagement and conflicts of interest ([The Guardian Nigeria](https://guardian.ng/property/homeowners-firms-bicker-over-estate-management/)).
- Homeowners in Nairobi went to court over service charges, asking for the amounts collected to be disclosed ([The Standard](https://www.standardmedia.co.ke/article/2001422906/homeowners-sue-over-sh72m-service-charge)).
- In the United States, one industry vendor puts about 70% of associations below recommended reserve levels ([Global Fintech Series](https://globalfintechseries.com/finance/industry-data-reveals-growing-financial-and-governance-risk/)). Firms that sell reserve services have an interest in that number, so treat it as an estimate.

## How it works

1. The chair registers the estate and its units, then seals the list.
2. The chair opens a fund and picks the share of each payment that goes to the reserve.
3. Owners pay their charge. The contract splits it on arrival.
4. The manager pays running costs from the operating balance.
5. For a major repair, the manager collects at least two quotes and puts one to a vote.
6. If more than half of all units say yes, and the chair confirms the work, the reserve pays the contractor.

Anyone can read the balances, votes and payments.

## Why Stellar

- **Small payments need small fees.** A monthly charge is often a few dollars.
- **Owners live abroad.** Anyone can pay for a unit from any Stellar account.
- **Stablecoins are native.** A fund can hold any Stellar asset, including USDC. The testnet demo uses XLM because the faucet gives it away.

## Status

Levykeep runs on testnet. It has not been audited. Do not use it with real money.

[Open the demo estate](https://levykeep.github.io/levykeep-web/estate/?id=1)
