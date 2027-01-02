# Security and limits

The contracts have **not been audited**. They run on testnet only.

## What the contracts enforce

- The reserve pays only the contractor and amount that owners voted on.
- The manager cannot spend more than the operating balance.
- The reserve share never goes down.
- The list of units is fixed once sealed, so a chair cannot add votes later.
- The chair and manager are different accounts. Neither can quote for a job or be paid as its contractor.
- Owners can replace the chair by majority, without the chair's agreement.
- A vote opens only when the reserve can pay for the job.
- A chair cannot move a unit at once or without notice. The owner has the whole waiting period to stop it, and an estate recovers one unit at a time.
- The contracts cannot be upgraded. Nobody, including the authors, can change the rules of a deployed fund.

## What they cannot prevent

- **A dishonest unit list.** Before sealing, the chair decides which units exist, who owns them and what share of the charge each one pays. Owners should check the list before paying.
- **Collusion.** A manager can invite a friend to send a second, higher quote. Owners can see every quote, but the contract cannot tell whether they are genuine.
- **False documents.** A fingerprint shows that a document has not changed since it was recorded. It does not show that the document was honest.
- **Bad work.** The chair confirms completion. The contract cannot inspect a roof.
- **Wasted operating money.** The manager can spend the operating balance freely. Payments are public, so waste can be seen but not stopped.
- **Lost keys.** Owners can elect a new chair, the chair can name a new manager, and the chair can start the recovery of a unit. If at least half the units and the chair's key are lost together, no new chair can be elected and nothing can be recovered.
- **Owners who never look.** A dishonest chair can ask to move a unit to their own account. If its owner does not stop it in time, the unit and its vote are gone. Only one unit can move per waiting period, and owners can elect a new chair, who can stop it. In a small estate, a few unwatched units can still be a majority.
- **Issuer powers.** Some assets let the issuer freeze or claw back balances. That applies to money held in a fund too.

## Law

Rules on reserve funds differ by country, and some places require the money to sit in a bank account. Check local law before relying on this.

## Report a problem

Use [private vulnerability reporting](https://github.com/levykeep/levykeep-contracts/security/advisories/new) on GitHub. Please do not open a public issue.
