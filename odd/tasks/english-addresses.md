# English at addresses of its own

## Specs

- **S1** "dale, hagamos eso", to: "darle al inglés sus propias direcciones (`reimon.dev/en/…`) para que Google también indexe esa versión."
- **S2** "quiero q usemos /es y /en para definir el idioma, q el / redirija a la opcion seleccionada previamente o por defecto a la español" (it replaces the earlier answer, "Manda la dirección").

- **S3** "obviamente usemos reglas de rewrite o similar para esto".
- **S4** "con las paginas simplemente les agregamos /es o /en adelante por ej /es/menu/".

## Decisions

- The address says the language: `/es/`, `/en/`, `/es/menu/`, `/en/menu/`, `/en/#menu`. The pages keep one name in both.
- `/` sends to the language picked before with the toggle, or to Spanish; it keeps the hash. The addresses published before (`/menu/`) do the same with their page, so shared links and what Google indexed keep working.
- GitHub Pages has no server redirects: Cloudflare makes them (S3, `docs/cloudflare.md`) and reads the choice from a cookie. A small page stands in when the rule is missing: it has a script, a refresh for browsers without one, the canonical address and the share card, which chat robots read.
- The toggle is a link to the same page in the other language: crawlers follow it and it works with no script. With scripts a plain click switches in place and replaces the address, so the panel, the scroll and the focus stay (R19), and it stores the choice (R2).
- Each file carries one language: the hidden English templates and the arrival script go away (R60).

## Tasks

- [x] **T1** Core addresses, the toggle as a link, the build per language, head tags (canonical, hreflang, share card). (S1, S2)
- [x] **T2** Spec, features, acceptance and browser QA follow the new rules. (S1, S2)
- [x] **T3** English share images, helper scripts, full checks, merge to local master.

## Log

- **L1** 2026-12-25: "dale, hagamos eso". Branch `feat/english-addresses`; the language question answered "Manda la dirección".
- **L2** 2026-12-25: S2 changed by the user before any code was written; then S3 and S4.
- **L3** 2026-12-25: done on the branch. `npm test`, `check:arch` and `fit` pass; all the browser flows pass, four of them on a second run after the machine's network dropped (`ERR_NETWORK_CHANGED`). Pending with the user: the push, then rules 2 and 3 of `docs/cloudflare.md`, then a live check of `/`, `/menu/` and `www` with and without the cookie.
- **L4** 2026-12-25: published (`7087b11`, CI 51793795962 green) and the user created rules 2 and 3. Checked live: `/` and the ten pages go to `/en/` with English picked and to `/es/` otherwise, in one hop; `/es/` and `/en/` do not redirect; `www` works. Pending: "Preserve query string" is off in both rules (`/?from=card` loses the query).
