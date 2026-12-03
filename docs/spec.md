# Project Specification

## 1 Summary

An interactive, static online CV and portfolio for Ramón Ligorria, served at reimon.dev through GitHub Pages. It presents the verified career facts of `cv.html` and `cv.pdf`, adds collapsible project sections and public links, offers a Spanish and English toggle, and is keyboard accessible and printable.

## 2 Glossary

- **CV**: the verified career facts in `cv.html` and `cv.pdf`.
- **Portfolio**: the online presentation of those facts with collapsible sections and public links.
- **Toggle**: the control that switches every visible string between Spanish and English.
- **Public link**: a URL reachable without authentication; only public links may be rendered as anchors.

## 3 Content model

The portfolio renders these sections in this order: header (name, role, city, email, GitHub), profile, experience, featured projects, leadership, education, complementary training, other projects, skills and languages. Each section carries only facts already present in the printable CV.

## 4 Rules

- **R1** The page opens in Spanish and offers a toggle to English; every visible string has a translation in both languages and there is no third language.
- **R2** The selected language is stored locally and restored on the next visit.
- **R3** The contact block shows contact@reimon.dev and github.com/reimonlp only; the phone number 221 303-9396 is never rendered in the page or present in its DOM.
- **R4** Every section except the header and profile is collapsible and starts collapsed; a visitor can expand or collapse any section with a pointer or with Enter or Space while the control has focus.
- **R5** Only publicly reachable repository URLs are rendered as links: github.com/neurohogar/tareas-hogar and github.com/reimonlp/mate-tinta-disparate; private or internal projects are shown as text without a link.
- **R6** The page contains no career fact that is absent from cv.html and cv.pdf: it never shows marital status, health information, the indoor.reimon.dev address, the word licenciado, or a link to github.com/reimonlp/reibot.
- **R7** A print stylesheet expands every section, hides all interactive controls and prints the same content in A4 portrait.
- **R8** The site is a static build only: no backend, no runtime API calls, no third-party scripts, no analytics and no externally fetched fonts.
- **R9** The built site is published from the repository through GitHub Pages with a CNAME for reimon.dev, and the generated files live in dist/.
- **R10** Every control is reachable with Tab, activatable with Enter or Space, and shows a visible focus state.
- **R11** Text contrast is at least 4.5 to 1 in both languages.
- **R12** The English translation keeps the same sections in the same order as the Spanish version.
- **R13** The screen uses a dark background with a green and cyan accent; technical data uses a monospace face and the remaining text a sans-serif face.
- **R14** A fixed header at the top of the screen holds the name, the role and the language toggle.
- **R15** Below the fixed header the sections form a single-column accordion, each collapsible section showing its heading and control and revealing its content when expanded.
- **R16** The printed output uses a light background and black text regardless of the dark screen theme.

## 5 States and interactions

| State | Meaning |
| --- | --- |
| Spanish | Default language on first visit. |
| English | Active after the toggle is used. |
| Collapsed section | Content hidden, heading visible, control shows it can be expanded. |
| Expanded section | Content visible, control shows it can be collapsed. |
| Print | All sections expanded, controls hidden, A4 portrait layout. |

## 6 Screens

- **Portfolio page**: one screen, the sections of §3 in order, a language toggle in the header, and a collapse control on every collapsible section.
- **Printed page**: the same sections, expanded, without the toggle or collapse controls.

## 7 Delivery

The source lives in this repository. `npm run build` writes the static site to `dist/`. GitHub Pages serves that directory with a CNAME for reimon.dev. Publishing the domain's DNS to GitHub Pages is a manual step outside the code.

## 8 Verification criteria

A feature is done when every rule of §4 has a Gherkin scenario, its acceptance test passes through `bdd-pipeline generate`, the unit suite passes, mutation testing kills the survivors, and the QA procedure describes the flows in English and Spanish.
