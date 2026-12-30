# pyzza-page-flow

The Pyzza! project page (R55) is redesigned from its content: it answers one question, what a pizza costs, with the pizza itself, and leaves the shared skeleton of sections, cards and receipt.

The sample of the design gate is commit `b61e2c7` of branch `feat/pyzza-page-flow` (worktree `../cv-worktrees/pyzza-page`), not on master, and waits for the user's approval. Its texts are in `src/core/page-pyzza.mjs`, the rules of the costing in `src/core/costing.mjs`, its behaviour in `src/ui/prices.mjs`, its layout in `pyzzaLayout` of `src/ui/project.mjs` and its styles in the `pz-` block of `src/ui/project.css`.

The task it belongs to: `odd/tasks/pyzza-page-flow.md`.

## Hierarchy

A Margarita with its price; the same Margarita cut by what each part costs, beside the bill; the menu, whose prices move with the price of an ingredient; how it is made; the contact.

- Employers: the pizza and its $500 card.
- Hiring managers: the pizza cut in ten costs, and the bill that ends in the same $500.
- Developers: the slider that works out preparations, costs and the eleven prices again, with the app's own rules.

## Log

- L1 (2026-12-30): the user, on the pages to redesign from their content: «me encanto lo q hiciste con la pagina de mate tinta disparate, justamente lo q te venia pidiendo q el diseño se adaptara al contenido y no al reves». Pyzza! was second in the order proposed, after Tareas Hogar.
- L2 (2026-12-30): «mientras sigamos con la muestra de pyzza!»

## Open questions

- P1: the page's script carries the amounts of the potato cheese recipe (potato, lemon, yeast, oil), which the recalculation needs. Is it fine to publish them?
