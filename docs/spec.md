# Project Specification

## 1 Summary

A static one-page online CV and technical portfolio for Ramón Ligorria, served at reimon.dev through GitHub Pages. Sixteen full-screen panels present his projects, work and training, one per screen, with Spanish/English and dark/light toggles, and a download of the printable A4 CV. The page needs no backend, prints cleanly and meets WCAG 2.2 AA contrast and keyboard accessibility.

## 2 Glossary

- **CV**: the verified career facts in `cv.html` and `cv.pdf`.
- **CV file**: `cv.pdf`, the two-page A4 document generated from `cv.html`; the site ships it unchanged for download.
- **Panel**: one full-screen section of the page.
- **Toggle**: the corner controls that switch every visible string between Spanish and English or switch between dark and light screen themes.
- **Public link**: a URL reachable without authentication; only public links may be rendered as anchors.

## 3 Content model

`src/core/panels.mjs` holds every text in Spanish and English side by side. The page renders these panels in this order: hero (name, role, specialization, three facts — years with PCs, systems UNLP students used, open source — the CV download, jumps to the projects and to email, and a portrait photo), Turnero del CED (with its monitor, desk and settings screens), Tareas Hogar, bdd-pipeline (a typical change played role by role while the panel is on screen: each role gets a pictogram and a gate, and its stretch of the line turns blue while it works, red when its gate fails, amber when it asks me or a stronger model takes over, and green when it passes; a role starts only after the one above it passed, a narration line says what is happening, screen readers get the same case as text, and print, reduced motion and the first paint show the finished case),  Germinator, archnas and its fan controller (one panel split in two halves: the home NAS as its white mid tower, then the board that cools it; split by a glowing golden diagonal with a plus on it), reiBOT, Cinema CEFI (the weekly film vote, its results projected on a screen between curtains and three more pages to enlarge), Curso Inicial 2022, Centro de Estudiantes, FAU technical support, Restobar Friends, the vegan pizza venture (its Pyzza! costing app in a browser window, three app screens and two pizza polaroids), skills (programming languages, technology groups, spoken languages, and the 3D figure of Ramón peeking up from the bottom right edge), education, and contact. Each panel carries only facts present in the printable CV, and every technology the page names also appears in `cv.html` and `cv.pdf`.

## 4 Rules

- **R1** The page opens in Spanish and offers a toggle to English; every visible string, image description, page title and description has a translation in both languages, and there is no third language.
- **R2** The selected language and theme are stored locally and restored on the next visit.
- **R3** The contact panel shows the line "Unos 25 años en el mundo de las PC. Integro hardware, software e IA, del cliente a la solución.", the address contacto@reimon.dev, the location, a link to https://github.com/reimonlp and a download of cv.pdf; no phone number is ever rendered in the page or present in its DOM.
- **R4** The page is one scroll of sixteen full-screen panels in the order of §3, with no collapsed content. A thin bar across the top fills with how far the page has been scrolled, empty on the first panel and full on the last; it takes the colour of the chapter of the panel in view (else the colour of its label, else the theme accent), and it is hidden from assistive technology and from print. The page shows no progress dots. Each project panel's label reads chapter · context · year; the chapter (Software, Hardware, UNLP, Gastronomía) is marked in one colour shared by every panel in it. The address names the panel in view (`#formacion`), replacing the entry instead of adding history, and the first panel is the bare address; opening an address with a panel name shows that panel.
- **R5** Only public links are rendered as anchors: github.com/reimonlp (contact), github.com/neurohogar/tareas-hogar (Tareas Hogar), github.com/reimonlp/nas-fan-controller (fan controller), github.com/reimonlp/ingreso_info_unlp (Curso Inicial 2022), www.info.unlp.edu.ar (Facultad de Informática) and the Curso Inicial post on Instagram. They open in a new tab without access to the opener. Private or internal projects are shown as text without a link; a project gains its repository link once that repository is public.
- **R6** The page contains no career fact absent from cv.html and cv.pdf: it never shows marital status, health information, the indoor.reimon.dev address, the word licenciado, a link to github.com/reimonlp/reibot, PHP, Clojure or a 27-cell germinator.
- **R7** Browser printing keeps every panel, hides the toggles, the hero portrait and decorative artwork, and prints dark ink on a light background in A4 portrait.
- **R8** The site is a static build only: no backend, no runtime API calls, no third-party scripts, no analytics and no externally fetched fonts. Space Grotesk, Inter and JetBrains Mono are self-hosted.
- **R9** The built site is published from the repository through GitHub Pages with a CNAME for reimon.dev, and the generated files live in dist/. The build copies cv.pdf and cv.html into dist/ unchanged, and the hero "Descargar CV" link downloads cv.pdf.
- **R10** The page has one `main` landmark and no skip link: Tab starts at the corner controls. Every control is reachable with Tab, activatable with Enter or Space, has a touch target of at least 44 by 44 pixels and shows a visible focus ring.
- **R11** Text contrast is at least 4.5 to 1 in both languages and themes.
- **R12** The English version keeps the same panels in the same order as the Spanish version.
- **R13** The screen defaults to a dark theme with a lime accent and offers a light theme; headings use Space Grotesk, body text Inter and technical data (stacks, commands, dates) JetBrains Mono.
- **R14** Each panel fits one screen on portrait phones (360x640, 390x844), tablets (768x1024) and desktops (1024x768, 1280x720, 1366x768, 1440x900, 1920x1080), with no horizontal scroll; on landscape phones panels may scroll. `FIT_SIZES` in `src/core/rules.mjs` holds this list for the checks.
- **R15** Images live in assets/ as optimized files, no wider than about twice the width they are shown at; large images (listed in `IMAGES` in `src/core/rules.mjs`) also ship narrower copies that `npm run images` writes, offered through `srcset` and `sizes`; the hero portrait is preloaded with the same candidates and fetched first, images below the hero load lazily, and the faculty logo swaps to a narrow version on small screens.
- **R16** The page has a title, a description, a link preview image (Open Graph and Twitter) and a favicon.
- **R17** Every screenshot of an app (Turnero del CED: monitor, desk queue and settings; Tareas Hogar; Germinator; the intro course grid; Pyzza!: recipe costing, recipes, preparations and ingredients) is a button labelled "Ampliar captura: <description>" that opens it in a full-screen viewer with its largest file. The viewer zooms from 1x to 4x with the wheel, a pinch, a double click or tap, its − and + buttons and the + - 0 keys; it pans by dragging or with the arrow keys and never lets the screenshot drift off screen; it closes with its × button, Escape or a tap beside the screenshot, and focus returns to the screenshot that opened it. Photos, logos and artwork are not enlarged.

## 5 States and interactions

| State | Meaning |
| --- | --- |
| Spanish | Default language on first visit. |
| English | Active after the language toggle is used. |
| Dark theme | Default screen theme. |
| Light theme | Active after the theme toggle is used. |
| Panel in view | The panel crossing the middle of the screen is the panel in view; the address ends with its name (none for the first panel). |
| Print | All panels, no controls, light A4 portrait layout. |

## 6 Screens

- **One-pager**: the sixteen panels of §3 in one vertical scroll that snaps to each panel, with the language and theme toggles in the top-right corner.
- **Printed page**: the same panels without controls or decorative artwork, dark ink on white, A4 portrait.
- **CV download**: the `cv.pdf` generated from `cv.html`, served from the site root and identical to the file handed out in person.
- **Link preview**: `assets/og-image.jpg`, a 1200x630 capture of the hero panel.

## 7 Delivery

The source lives in this repository. `npm run build` writes the static site to `dist/`: `index.html`, `src/`, `assets/` (images in `assets/site/`, fonts in `assets/fonts/`), `cv.pdf`, `cv.html` and the CNAME. GitHub Pages serves that directory for reimon.dev. The build stamps the stylesheet, the entry script and every module import with `?v=` plus ten hex characters of a hash of `index.html` and `src/`, because the CDN keeps CSS for hours while the page is fetched fresh; a deploy therefore never pairs new markup with an old stylesheet. The page loads as an ES module, so it must be served over HTTP; opening `dist/index.html` from disk is not supported. Browser printing (Ctrl+P) is not the distributed CV. Publishing the domain's DNS to GitHub Pages is a manual step outside the code.

## 8 Verification criteria

A feature is done when every rule of §4 has a Gherkin scenario or a QA flow, its acceptance test passes through `bdd-pipeline generate`, the unit suite passes, the browser QA flows of `qa/online-cv.md` pass with `npm run qa`, and mutation testing kills the survivors.
