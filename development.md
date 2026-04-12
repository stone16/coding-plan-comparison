# Development

## Repo shape

- `README.md` is the public result and the single source of truth for plan data.
- `app/page.tsx` and `lib/plans.ts` read the embedded JSON block from `README.md`.
- `scripts/sync-readme.ts` regenerates the human-readable summary, recommendation, table, and detail sections in `README.md`.
- `.github/workflows/readme-daily.yml` runs the sync and verification flow every day and can commit README-only refreshes back to the default branch.

## Local workflow

1. Edit the JSON block between `<!-- plans:data:start -->` and `<!-- plans:data:end -->` in `README.md`.
2. Run `npm run sync:readme`.
3. Run `npm run lint && npm run test && npm run build`.
4. Commit the resulting README and code changes together.

## Commands

```bash
npm install
npm run sync:readme
npm run lint
npm run test
npm run build
```

## Managed README sections

These sections are generated and should not be edited by hand:

- `<!-- plans:summary:start --> ... <!-- plans:summary:end -->`
- `<!-- plans:recommendations:start --> ... <!-- plans:recommendations:end -->`
- `<!-- plans:table:start --> ... <!-- plans:table:end -->`
- `<!-- plans:details:start --> ... <!-- plans:details:end -->`

Only the `plans:data` block is hand-maintained.

## GitHub Action cadence

The scheduled workflow is configured to run daily at `01:17 UTC`. It also supports manual runs with `workflow_dispatch`.
