# Product context

Who the site is for and what future interface work must respect. Behavior lives in `docs/spec.md`; when the two disagree about behavior, the spec wins.

## Product

reimon.dev is Ramón Ligorria's online CV and portfolio: one scroll of full-screen panels (projects, work, training, contact), a detail page for the projects that outgrow a panel, and the printable CV as a download.

Its job, in the user's words: convince the reader that Ramón is very good at programming and designing. Projects that cannot be shown running need extra effort to convey what is good about them, so that a possible client asks for something similar or better.

## Audience and tasks

Confirmed by the user on 2026-12-25:

1. **Whoever hires** comes first: recruiters and employers, who decide in seconds whether to keep looking. This reader wins when two needs compete.
2. **Technical leads and developers** come next. They look for judgment and evidence, mostly on the project pages.
3. **Clients** with a system to be built also read it, and care about the problem solved more than the technique.

The action the site leads to is **writing to Ramón**. The CV download and the projects are the way there, not the goal.

The English version matters as much as the Spanish one.

## Platform and stack

- Static site in vanilla ES modules, no framework or bundler. `npm run build` prerenders every page in each language into `dist/`; GitHub Pages serves it behind Cloudflare.
- No backend, runtime API calls, analytics, third-party scripts or externally fetched fonts (R8).
- Read on phones, tablets and desktops; the panels fit one screen at the sizes R14 lists, the project pages scroll.

## Capabilities and constraints

- Spanish by default and English, each with its own addresses (`/es/`, `/en/`); every visible text exists in both (R1, R2, R18).
- The only ways to make contact are the email address and the public links. There is no form, and no phone number is ever shown (R3).
- WCAG 2.2 AA contrast, full keyboard access and touch targets of at least 44 by 44 pixels (R10, R11).
- Every claim traces to the user's own words and to the printed CV; every technology named also appears in `cv.html` and `cv.pdf` (`CODING_STANDARDS.md`).
- No details of the infrastructure of past workplaces, and only public projects are linked (R5).
- Prefer content that does not go stale: no data that has to be kept up to date by hand. The scenario counts on the bdd-pipeline badges are the accepted exception.
- Visual features go through `docs/pipeline/design-gate.md`: a rendered sample and the user's approval before implementation.

## Brand commitments

The user left the whole visual identity open to discussion (2026-12-25). The current one is dark with a lime accent, set in Space Grotesk, Inter and JetBrains Mono, one panel per screen, with a 3D figure of Ramón in the hero. A redesign may propose another; it still needs its sample and approval, and the rules of `docs/spec.md` that fix the current identity (R13, R14, R20) change with it.

An open identity does not reopen these preferences, which the user stated separately:

- Copy is polished and in a senior voice, never childish and never the user's words pasted as they came.
- Figures are woven into the content, never a row of boxes with numbers.
- Window frames look like Linux ones, never macOS.
- Ramón's name appears only in the hero, not on the project pages.
- The Pyzza! wordmark keeps its original lettering and colors (R11, R13, R27).

## Sources and open questions

Sources: `docs/spec.md` (rules cited as R#), `CONTEXT.md` (vocabulary), `CODING_STANDARDS.md`, `docs/pipeline/design-gate.md`, `docs/pipeline/paquetes/pyzza-panel.md` (the site's job, L1 point 9), `docs/superpowers/specs/2026-12-16-project-pages-design.md` (why project pages exist), and the user's answers of 2026-12-25.

Open:

- Whether the hero's role, "Asesor Informático" / "IT Consultant", speaks to the first reader as well as it does to clients.
- Whether the hero's actions should change, now that writing is the main one: today the CV download is the filled button, and the contact one comes third, in outline. Observed, not requested.
