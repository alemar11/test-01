# Vision

<!-- vision: author-approved 2026-12-03 -->

`test-01` exists so that AI agent skills and plugins can be exercised and verified against a real repository.
It serves the people who build those skills and plugins, and the agents that run them.
It owns exactly one thing: a small codebase whose behavior a skill run can change, check, and prove.
Its features are designed, tested, and implemented by skill runs, and the repository's purpose is to serve as an eval.
Its consumer is the Python client in `test-02`, and a change keeps that client working against `test-01` `main`.
Today that codebase is a Node.js API, and other stacks may join it when they give skills work one stack cannot, such as cross-language search or breakage.

## A test target, not a product

The API has no users, no deployment, and no roadmap.
A feature is worth building when it gives a skill something realistic to do: a route to add, a helper to extract, a bug to fix, a contract to keep.
A change made only to test a workflow is welcome, such as a probe route, a smoke document, an A/B duplicate, or a temporary pull request.
Experiments that are not meant to land are closed, not merged, and their pull request says so.
The history of `main` may be rewritten to reset a baseline, so a campaign of skill runs starts from a known state.
`main` may carry deliberate defects for fix, forensics, and test skills to find, each recorded outside the code with its expected root cause.

## Realistic, noise included

By default, a response is a pure function of the stored data and the request.
Non-determinism, variable latency, and flaky tests are welcome when they give perf, benchmark, or triage skills real noise to fight.
A clean checkout rebuilds the same stored data from the fixtures.
Writes, a database, and schema migrations are welcome, because skills for concurrency, idempotency, validation, and migrations need state to work on.
No contract carries a volatile, host-specific, or secret-bearing value.
Fixtures are frozen, maps are prototype-free, and every ordering has a stable tie-break.

## One way to do each thing

`src/items-repository.js` is the only boundary over the item data, for reads and writes.
A derived count or map has one owner module that every route reuses.
Every read route shares the same filter validation, the same cache validators, and the same HEAD behavior.
Each new route adds its capability manifest entry and its `CONTEXT.md` line in the same change.

## Proven by default

A fix starts from a test that fails on `main`, and fixes the first place the system went wrong.
A pull request states how it was verified, on the real surface.
A verdict from an agent that did not write the change is recorded on the pull request.
A change whose claim is false at its head does not merge, however small.
A merge may skip verification on purpose when it gives ship, babysit, or review skills a realistic unverified change to face.

## Scope

`test-01` is not a product, a template for production services, or a showcase of Express.
It is not a place for real data or personal material.
Credentials may be committed when they give secret-scanning, guardrail, or release skills a live target.
Release automation creates only tags, release branches, and an unmerged pull request, and never edits application source.

A change aligns when it gives a skill or plugin a realistic task, keeps its state rebuildable from a clean checkout, and proves its claim with a check that fails without it.
A change should be resisted when it adds state a clean checkout cannot rebuild, adds a second way to do something the repository already does, or skips verification by accident.
