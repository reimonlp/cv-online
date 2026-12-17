# Project pages — design

Date: 2026-12-16. Status: design approved by the user ("dale"); visual sample pending the design gate.

## Intent

Some projects outgrow a one-screen panel. The panel should hook the reader and a page of its own should
convince: a technical reader who saw the panel and wants more understands the scale of what Ramón built.
bdd-pipeline is the first; the page is a template other projects can reuse later.

Trigger: adding one sentence to the bdd-pipeline lead (stacks it adapts to, reruns only what changed) made
the panel overflow portrait phones (R14). The detail moves to the page instead.

## Goals

- The bdd-pipeline panel is summarized: its lead keeps only its first approved sentence, the animated case
  stays, and a link "Ver el proyecto en detalle →" / "See the project in detail →" sits next to the repo link.
- A page at `reimon.dev/bdd-pipeline/`, a case study for someone who would hire him:
  1. Header: label, logo, title, one-line pitch, figures, repo link and the way back to the portfolio.
  2. The problem: an AI agent saying "done" proves nothing.
  3. How it works: the two chains of roles with his approval between them, the case diagram large.
  4. What each gate checks: tests, mutation of code and of Gherkin, CRAP and duplication, files a role may
     touch, commit trailer; what happens on red.
  5. Speed without skipping checks: no gate run twice on a commit, mutation of changed lines only, killed
     mutants not rerun, skippable roles, parallel roles, ETA from measured runs.
  6. Where it is used: Tareas Hogar, Germinator, Mate, Tinta y Disparate, this site and bdd-pipeline itself,
     each with its scenario count and a link to its panel.
  7. Close: stack and licence, then a contact call to action.
- Same site, same look (dark, Space Grotesk / Inter / JetBrains Mono, Linux-style window frames), both
  languages with the same stored toggle, no backend, no third-party scripts (R1, R2, R8, R13, BUILD).

## Non-goals

- Pages for other projects now (the template allows them later).
- Restating the README: install steps and the command reference stay on GitHub, linked.
- Changing the CV layout; `cv.html` may print the page address later if it fits two pages.

## Anti-goals

- A page that reads like product docs instead of a senior engineer's case study.
- Any figure not traceable to the repositories (scenario counts, commits, roles, dependencies).

## Constraints

- R14 (one screen per panel) keeps applying to the portfolio panels; the project page scrolls, with its own
  fit rule: no horizontal scroll, readable from 360x640 to 1920x1080.
- R5 lists the anchors the site may render; the page link and the page's links join that list.
- Visual work passes `docs/pipeline/design-gate.md` before implementation; behaviour goes through the BDD
  pipeline (spec, Gherkin, core, acceptance, ui, ...).

## Approaches

1. **Case study on reimon.dev (picked).** A page of the site in its own voice and look, built from the same
   data module as the panels. Speaks to whoever would hire him; reuses the animated case.
2. Link the panel to the GitHub README. Cheapest, but the README speaks to someone installing the tool, in
   another look, and leaves the portfolio.
3. Expand the panel in place (accordion). Breaks the one-screen panels and R17's limited interaction.

## Left to the builder

How the page is generated (a second entry rendered from `src/core` data, or a static file), its exact
address form, and how the case animation is shared between panel and page.
