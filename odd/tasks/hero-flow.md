# hero-flow

The hero leads to writing to Ramón. The requirements, decisions and log live in `docs/pipeline/paquetes/hero-flow.md`; this file only tracks the steps.

## Tasks

- [x] **T1** Review of the hero and approved sample (`25698cc`, branch `feat/hero-flow`).
- [x] **T2** Specification: spec rules, scenarios and QA flows, approved by the user.
- [x] **T3** Implementation roles, core to qa, every gate green (`e60c736` to `0649692`).
- [x] **T4** Audit 7 of 7, sync to master, pushed on the user's go (`d2799ca`), CI green and live.

## Log

- **L1** (2026-12-25): see L1 to L3 of the package.
- **L2** (2026-12-25): the nine defects of D19 and D21 fixed; the 49 browser flows pass on a loopback-only network, since the machine's wired card drops loose flows with `net::ERR_NETWORK_CHANGED`.
- **L3** (2026-12-25): asked for the push, the user answered, verbatim: «si, hacé push». The live pages and both link previews are byte for byte those of the local build.
