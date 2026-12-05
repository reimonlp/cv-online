# Project Specification

## 1 Summary

A scannable, static online CV and technical portfolio for Ramón Ligorria, served at reimon.dev through GitHub Pages. It presents the verified career facts of `cv.html` and `cv.pdf` without click-to-reveal friction, prioritizes engineering projects and categorized skills, includes direct public repository links inside their project cards, offers Spanish/English and dark/light toggles, distributes the printable A4 CV for download, supports browser printing, and meets WCAG 2.2 AAA readability and keyboard accessibility.

## 2 Glossary

- **CV**: the verified career facts in `cv.html` and `cv.pdf`.
- **CV file**: `cv.pdf`, the two-page A4 document generated from `cv.html`; the site ships it unchanged for download.
- **Portfolio**: the scannable online technical presentation of those facts with zero collapsed sections and embedded project links.
- **Toggle**: the controls that switch every visible string between Spanish and English or switch between dark and light screen themes.
- **Public link**: a URL reachable without authentication; only public links may be rendered as anchors.

## 3 Content model

The portfolio renders these sections in this order: header (name, role with specialization subtitle, city, email, GitHub, quick-jump navigation), profile, featured projects, experience, categorized skills, other projects, leadership, education, complementary training and languages. Each section carries only facts already present in the printable CV.

## 4 Rules

- **R1** The page opens in Spanish and offers a toggle to English; every visible string has a translation in both languages and there is no third language.
- **R2** The selected language is stored locally and restored on the next visit.
- **R3** The contact block shows contacto@reimon.dev and github.com/reimonlp only; the phone number 221 303-9396 is never rendered in the page or present in its DOM.
- **R4** Every section is visible and expanded from the first render with no collapsible accordion controls hiding content; a quick-jump navigation bar links to the main sections.
- **R5** Only publicly reachable GitHub URLs are rendered as public links: github.com/neurohogar (in the profile Neurohogar highlight), github.com/neurohogar/tareas-hogar (within the Tareas Hogar card) and github.com/reimonlp/mate-tinta-disparate (within the Mate, Tinta y Disparate card); private or internal projects are shown as text without a link.
- **R6** The page contains no career fact that is absent from cv.html and cv.pdf: it never shows marital status, health information, the indoor.reimon.dev address, the word licenciado, or a link to github.com/reimonlp/reibot.
- **R7** A print stylesheet keeps all sections expanded, hides all interactive controls and prints the same content in A4 portrait.
- **R8** The site is a static build only: no backend, no runtime API calls, no third-party scripts, no analytics and no externally fetched fonts.
- **R9** The built site is published from the repository through GitHub Pages with a CNAME for reimon.dev, and the generated files live in dist/. The build also copies cv.pdf and cv.html into dist/ unchanged, and the header link downloads cv.pdf.
- **R10** Every control is reachable with Tab, activatable with Enter or Space, has a minimum 44px touch target height and shows a visible focus state.
- **R11** Text contrast is at least 4.5 to 1 (targeting 7:1 for primary body text) in both languages and themes.
- **R12** The English translation keeps the same sections in the same order as the Spanish version.
- **R13** The screen defaults to a layered dark editorial theme with green and cyan accents and offers a light theme toggle; technical data (dates, stack chips, URLs) uses a monospace face and body text uses a sans-serif face.
- **R14** A hero header at the top of the screen holds the name, the role with specialization subtitle, city, contact links, language toggle, theme toggle and CV download link, followed by quick-jump navigation links.
- **R15** Below the hero, sections present projects, experience and categorized skills in scannable cards and grids with technology chips, with zero collapsed sections. Turnero del CED has a dedicated photo-led project panel; FAU and Restobar Friends each have a distinct photo-led experience panel. Their palettes remain legible without gradient overlays.
- **R16** The printed output uses a light background and black/dark ink regardless of the active screen theme.

## 5 States and interactions

| State | Meaning |
| --- | --- |
| Spanish | Default language on first visit. |
| English | Active after the language toggle is used. |
| Dark theme | Default layered dark editorial screen theme. |
| Light theme | Active after the theme toggle is used. |
| Visible | Every section is open and scannable from initial render. |
| Print | All sections open, interactive controls hidden, A4 portrait light layout. |

## 6 Screens

- **Portfolio page**: one scannable page with a non-blocking hero header, quick-jump navigation, and all sections of §3 visible in order.
- **Printed page**: the same sections, without interactive controls or screen chrome, formatted for A4 portrait.
- **CV download**: the `cv.pdf` generated from `cv.html`, served from the site root and identical to the file handed out in person.
- **Project showcase**: a single-page, one-column scroll whose featured section opens with an automatic carousel of five real captures (four mobile, one desktop) that rotates without clicks and pauses on hover or focus. The NAS controller render stays in its card. Turnero and private or internal work have no capture.
- **Germinator visual**: its featured project card uses a decorative, low-contrast PCB-to-leaf background based on the verified hardware; the artwork is noninteractive and omitted from print.

## 7 Delivery

The source lives in this repository. `npm run build` writes the static site to `dist/`, copies `cv.pdf` plus `cv.html` into it unchanged, and ships `assets/shots/` with the real project captures. GitHub Pages serves that directory with a CNAME for reimon.dev, so visitors download the same printable CV that is handed out in person. Browser printing (Ctrl+P) uses the print stylesheet for the on-screen portfolio; it is not the distributed CV. Publishing the domain's DNS to GitHub Pages is a manual step outside the code.

## 8 Verification criteria

A feature is done when every rule of §4 has a Gherkin scenario, its acceptance test passes through `bdd-pipeline generate`, the unit suite passes, mutation testing kills the survivors, and the QA procedure describes the flows in English and Spanish.
