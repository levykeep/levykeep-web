<h1 align="center">Levykeep Web</h1>

<p align="center">Estate service charges on Stellar, with a repair reserve that only the owners can release.</p>

<p align="center">
  <a href="https://github.com/levykeep/levykeep-web/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/levykeep/levykeep-web/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue"></a>
  <img alt="Network: testnet" src="https://img.shields.io/badge/network-testnet-blue">
</p>

<p align="center">
  <a href="https://levykeep.github.io/levykeep-web/">Live app</a> ·
  <a href="https://levykeep.github.io/levykeep-web/estate/?id=1">Demo estate</a> ·
  <a href="https://levykeep.github.io/levykeep-web/docs/introduction/">Docs</a>
</p>

This repository holds the website, the TypeScript SDK and the documentation.

## Try it in two minutes

1. Open [Set up an estate](https://levykeep.github.io/levykeep-web/new/).
2. Choose **Use the practice chair**. The site creates and funds five testnet accounts in your browser. You need no wallet.
3. Create an estate, then switch between Chair, Manager and Owner in the top bar to play each part.

## Quick start

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm test         # unit tests
pnpm typecheck
LIVE=1 pnpm test  # also tests against the testnet contracts
```

## Layout

| Path | Contents |
| --- | --- |
| `apps/web` | Next.js site, exported as static files |
| `packages/sdk` | Typed client for the three contracts |
| `docs` | Documentation in GitBook format, also served by the site |

The site talks to Stellar RPC directly. Set `NEXT_PUBLIC_INDEXER_URL` to a running [indexer](https://github.com/levykeep/levykeep-indexer) to add history.

## Related repositories

- [levykeep-contracts](https://github.com/levykeep/levykeep-contracts): the Soroban contracts
- [levykeep-indexer](https://github.com/levykeep/levykeep-indexer): event history and read API

## Maintainers

| Maintainer | Contact |
| --- | --- |
| [@smog123](https://github.com/smog123) | GitHub issues |

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md), then pick an [open issue](https://github.com/levykeep/levykeep-web/issues).

<a href="https://github.com/levykeep/levykeep-web/graphs/contributors"><img alt="Contributors" src="https://contrib.rocks/image?repo=levykeep/levykeep-web"></a>

## License

[MIT](LICENSE). Testnet only and not audited.
