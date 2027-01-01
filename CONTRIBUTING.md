# Contributing

Thanks for helping. Every issue lists what has to be true for the work to be accepted.

1. Comment on the issue, or apply through Drips Wave if it carries the Wave label.
2. Wait to be assigned, then fork the repository and make a branch.
3. Keep the pull request to one issue and add tests for what you change.
4. Run the checks below. CI runs the same ones.
5. Open the pull request and link the issue with `Closes #123`.

## Setup

Install Node.js 24 and [pnpm](https://pnpm.io/installation).

## Checks

```bash
pnpm test
pnpm build
pnpm typecheck
LIVE=1 pnpm test  # when you change the SDK
```

## Style

- TypeScript is strict. Avoid `any`.
- Keep token amounts as `bigint`. Format them only for display.
- Every input needs a label, and every error needs a message people can act on.
- Use the word owners would use: "charge", not "levy invocation".
- Commit messages use `type(scope): description`, for example `feat(web): add a transfer button`.

If a change touches more than one Levykeep repository, open one pull request in each. Contract changes are merged and deployed first.
