# Project Context

`test-01` is a minimal Node.js/Express demo API. For what the project is for and
what it refuses, see [`VISION.md`](VISION.md).

## Vocabulary and boundaries

- `src/server.js` starts the process; `src/app.js` owns the HTTP application.
- `src/capabilities.js` owns the deeply frozen schema-versioned provider
  capability manifest. It advertises only stable read surfaces and their
  compatibility-relevant controls, constrained values, defaults, and limits.
- `src/data.js` contains the frozen static fixtures, including stable
  lower-kebab item categories, required priorities, and deterministically
  ordered, immutable label arrays.
- `src/item-priorities.js` defines the frozen rank order `low` < `normal` < `high`
  for fixture validation, collection controls, sorting, and the v1 manifest.
  Only `GET /api/items` filters or sorts by priority. Its query metadata
  includes `priority` only when the exact filter was supplied.
- `src/fixture-quality.js` provides deterministic, read-only validation of the
  fixture identity, scalar metadata, and label-list contracts; `npm run
  fixtures:quality` exposes the same offline report as JSON and fails when
  violations exist.
- `src/items-repository.js` is the only read boundary over those fixtures.
  `listItems()` supports category, label, and priority filters.
  `findItemById(id)` looks up a single item by ID.
- `src/item-sort.js` owns deterministic scalar sorting, including
  case-insensitive names, ordinal category values, priority ranks, and ascending
  ID tie-breaks for either direction.
- `src/item-facets.js` derives a matching total and prototype-free category and
  label counts from a repository result without introducing another
  fixture-read boundary.
- `src/item-ids.js` owns `listIds(items)`, which returns a new array of item
  IDs in input order, without deduplication or sorting.
- `src/item-counts.js` owns `countBy(items, field)`, which returns a new
  prototype-free map of counts in first-seen order. It counts each scalar
  value or each element of an array field.
- `src/item-related.js` owns `relatedItems(item, items)`, the only definition of
  related items and their order. Items are related when they share the category
  or a label. Each shared value is one reason. More reasons come first, then
  ascending ID by ordinal comparison.
- `src/item-vocabulary.js` derives unique, ordinal-sorted status, category, and
  flattened label values from a repository result without introducing another
  fixture-read boundary.
- `src/runtime-info.js` exposes `runtimeInfo()`, a frozen `{ node }` object
  that holds the running `process.version`.
- `GET /api/items/batch` provides a bounded, ordered repository read with
  separate found and missing ID partitions and no mutation or persistence.
- `src/item-summary.js` derives totals and prototype-free grouping maps from a
  repository result without introducing another fixture-read boundary.
- `GET /api/items/summary` aggregates the complete `listItems()` result after
  collection-equivalent status, category, label, and name-search filtering. It
  reports matching-set status and category maps plus query-aware global,
  matching, and normalized-filter insights, and does not accept sorting or
  pagination.
- `GET /api/items/facets` reports deterministic category and label counts plus
  a matching total over the complete repository-filtered set. It shares the
  summary filters and validation rules, supports deterministic cache
  validators, and does not accept sorting or pagination.
- `GET /api/items/count` reports the matching count as `data.count` and
  normalized filters for the complete repository-filtered set. It shares the
  summary filters and validation rules, supports deterministic cache
  validators, and does not accept sorting or pagination.
- `GET /api/items/labels` reports label counts as `data` and
  normalized filters for the complete repository-filtered set. It shares the
  summary filters and validation rules, supports deterministic cache
  validators, and does not accept sorting or pagination.
- `GET /api/items/:id/related` reports the related items as `{ item, reasons }`
  entries, with the total of all related items and the applied `limit`, default
  5 and maximum 100. It checks the query before the ID, supports deterministic
  cache validators, and accepts no other parameter.
- `GET /api/capabilities` exposes the schema version 1 capability manifest in
  stable order with deterministic cache validators. It omits fixture-instance
  inventory, volatile metadata, writes, persistence, and runtime introspection.
- `GET /api/coordination-probe` is a dummy-project skill-validation read that
  returns HTTP 200 with exactly `{ "protocol": "se-coordination-v2", "revision": 1 }`.
- `GET /api/version` returns HTTP 200 with exactly the `package.json` `name` and
  `version` plus `runtimeInfo()` as
  `{ "name": ..., "version": ..., "runtime": { "node": ... } }`. The `node`
  value is fixed for the process and varies by host.
- The API exposes GET-only health, capability-discovery, item, item-batch,
  item-vocabulary, item-summary, item-facet, item-count, item-label, and
  related-item reads. It has no database, persistence, or write operation.
- `npm run build` checks source syntax; `npm test` verifies the HTTP contract.
- Release automation is confined to
  `.github/workflows/release-version-dry-run.yml` and
  `.github/workflows/release-version-apply.yml`. It may calculate or create
  only canonical `vX.Y.Z`/`vX.Y.Z-rc.N` tags, `release/vX.Y.Z` branches, and an
  optional unmerged pull request to the default branch. It never checks out or
  edits application source, reads package metadata, or creates commits. The
  resolver exposes `is_final` for downstream jobs that must distinguish a
  stable tag from a release candidate without reparsing it.
- `.github/workflows/ci.yml` runs `npm ci` and `npm test` on Node 22 for pull
  requests to `main` and pushes to `main`. It has read-only repository
  permissions.

## Scoped Contexts

This repository has no additional scoped contexts.

## Project Context Index

No conditional topics or ADRs are currently required.

## Explicit Unknowns

- No deployment target or persistence requirement has been defined.
