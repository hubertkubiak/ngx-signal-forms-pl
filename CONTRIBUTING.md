# Contributing to ngx-signal-forms-pl

## Development setup

You need **Node.js 24** (see `.nvmrc`).

```sh
git clone https://github.com/hubertkubiak/ngx-signal-forms-pl.git
cd ngx-signal-forms-pl
npm install
npm test
```

| Command                 | What it does                                                |
| ----------------------- | ----------------------------------------------------------- |
| `npm start`             | run the playground on http://localhost:4200                 |
| `npm test`              | run the unit tests once                                     |
| `npm run coverage`      | run the tests and require 100% coverage                     |
| `npm run lint`          | check the code with ESLint and Prettier                     |
| `npm run typecheck`     | check the types                                             |
| `npm run build`         | build the library into `dist/ngx-signal-forms-pl`           |
| `npm run check:package` | check the built package with publint and attw               |
| `npm run size`          | check the size of each entry point                          |
| `npm run smoke`         | install the built package in a new Angular app and build it |

The library lives in [`projects/ngx-signal-forms-pl`](./projects/ngx-signal-forms-pl):

| Directory | Import path                   | Rules                                                                      |
| --------- | ----------------------------- | -------------------------------------------------------------------------- |
| `core`    | `ngx-signal-forms-pl/core`    | pure functions, no Angular imports (ESLint checks this)                    |
| `src`     | `ngx-signal-forms-pl`         | Signal Forms validators, which use `core`                                  |
| `testing` | `ngx-signal-forms-pl/testing` | generators of test data, no Angular imports                                |
| `vat`     | `ngx-signal-forms-pl/vat`     | the only code that uses `HttpClient`                                       |
| `banks`   | `ngx-signal-forms-pl/banks`   | data from NBP; run `node scripts/update-banks.mjs`, do not edit it by hand |

Facts about the Signal Forms API that the library relies on are in [`docs/api-notes.md`](./docs/api-notes.md).

## Pull requests

- Give the source of every algorithm and list: a regulation, an official page or, if there is none, the best secondary source.
- **Never use a real person's data** in tests, examples or issues. Use the generators from `/testing`.
- Use [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `test:`, `docs:`, `chore:`, `ci:`.
- CI must be green before merging.

## Releasing a new version

Releases use [Changesets](https://github.com/changesets/changesets) and **npm trusted publishing** from GitHub Actions, so there is no npm token. Every release is mirrored to GitHub Packages as `@hubertkubiak/ngx-signal-forms-pl`.

1. In your PR run `npx changeset`, pick the bump type (patch / minor / major) and write a one-line summary. Commit the file from `.changeset/`.
2. Merge the PR. The `Release` workflow opens or updates a **`chore: release`** PR with the new version and changelog.
3. Merge `chore: release` (as an admin, because CI does not run on PRs opened by GitHub Actions). The workflow builds, tests, publishes to npm and GitHub Packages, tags the commit and creates a GitHub release.

### The first version

npm allows a trusted publisher only for a package that already exists, so the first version is published by hand:

1. `npm ci && npm run build && npm publish ./dist/ngx-signal-forms-pl --provenance=false`. Publish from `dist`: the `package.json` in `projects/` points to TypeScript sources, and the one in the root is private.
2. On npmjs.com, in the settings of the package, add a trusted publisher: GitHub Actions, repository `hubertkubiak/ngx-signal-forms-pl`, workflow `release.yml`.
3. Run the `Release` workflow by hand. It sees the version on npm without a git tag, so it creates the tag and the GitHub release, and mirrors the package to GitHub Packages.
