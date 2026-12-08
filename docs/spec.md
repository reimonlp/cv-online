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

`src/core/panels.mjs` holds every text in Spanish and English side by side. The page renders these panels in this order: hero (name, role, specialization, three facts — years with PCs, systems UNLP students used, open source — the CV download, jumps to the projects and to email, and a portrait photo), Turnero del CED (with its monitor, desk and settings screens), Tareas Hogar, bdd-pipeline (a typical change played role by role while the panel is on screen: each role gets a pictogram and a gate, and its stretch of the line turns blue while it works, red when its gate fails, amber when it asks me or a stronger model takes over, and green when it passes; a role starts only after the one above it passed (the rules of the case are R22), a narration line says what is happening, screen readers get the same case as text, and print, reduced motion and the first paint show the finished case), Germinator (six phone captures, all still), archnas and its fan controller (one panel split in two halves: the home NAS as its white mid tower, then the board that cools it; split by a glowing golden diagonal with a plus on it), reiBOT, Cinema CEFI (the weekly film vote, its results projected on a screen between curtains and three more pages to enlarge), Curso Inicial 2022, Centro de Estudiantes, FAU technical support, Restobar Friends, the vegan pizza venture (its Pyzza! costing app in a browser window, three app screens and two pizza polaroids), skills (programming languages, technology groups, spoken languages, and the 3D figure of Ramón peeking up from the bottom right edge), education, and contact. Each panel carries only facts present in the printable CV, and every technology the page names also appears in `cv.html` and `cv.pdf`.

## 4 Rules

- **R1** The page opens in Spanish and offers a toggle to English; every visible string, image description, page title and description has a translation in both languages, and there is no third language. Two things are not translated: reiBOT's sample chat, which reproduces the real bot and stays in Spanish in both languages, marked as Spanish with an English label saying so; and code-like text (role ids, commands, technology names).
- **R2** The selected language and theme are stored locally and restored on the next visit. When the browser refuses local storage (private mode), the choice lasts for the visit and the page still works.
- **R3** The contact panel shows the line "Unos 25 años en el mundo de las PC. Integro hardware, software e IA, del cliente a la solución.", the address contacto@reimon.dev, the location, a link to https://github.com/reimonlp and a download of cv.pdf; no phone number is ever rendered in the page or present in its DOM.
- **R4** The page is one scroll of sixteen full-screen panels in the order of §3, with no collapsed content. A thin bar across the top fills with how far the page has been scrolled, empty on the first panel and full on the last; it takes the colour of the chapter of the panel in view (else the colour of its label, else the theme accent), and it is hidden from assistive technology and from print. The page shows no progress dots. Each project panel's label reads chapter · context · year; the chapter (Software, Hardware, UNLP, Gastronomía) is marked in one colour shared by every panel in it. The address names the panel in view (`#formacion`), replacing the entry instead of adding history, and the first panel is the bare address; opening an address with a panel name shows that panel.
- **R5** Only public links are rendered as anchors: github.com/reimonlp (contact), github.com/neurohogar/tareas-hogar (Tareas Hogar), github.com/reimonlp/nas-fan-controller (fan controller), github.com/reimonlp/ingreso_info_unlp (Curso Inicial 2022), www.info.unlp.edu.ar (Facultad de Informática), igalaplata.com.ar (IGA) and instagram.com/aguasgrandes (the Aguas Grandes Instagram profile). The IGA and Aguas Grandes links are the logos in the education panel, each with a label naming the destination. They open in a new tab without access to the opener. Private or internal projects are shown as text without a link; a project gains its repository link once that repository is public.
- **R6** The page contains no career fact absent from cv.html and cv.pdf: it never shows marital status, health information, the indoor.reimon.dev address, the word licenciado, a link to github.com/reimonlp/reibot, PHP, Clojure or a 27-cell germinator.
- **R7** Browser printing keeps every panel, hides the corner controls, the progress bar, the hero buttons and portrait, and decorative artwork (backgrounds, the Given/When/Then ghost, the fan, the golden diagonal, the contact watermark) and the bdd-pipeline terminal window, and prints dark ink on a light background in A4 portrait. The fan controller's board render prints. Print is not a screen size: it prints every text and link that R24 trims at a screen size, including the Tareas Hogar note, and every caption.
- **R8** The site is a static build only: no backend, no runtime API calls, no third-party scripts, no analytics and no externally fetched fonts. Space Grotesk, Inter and JetBrains Mono are self-hosted.
- **R9** The built site is published from the repository through GitHub Pages with a CNAME for reimon.dev, and the generated files live in dist/. The build copies cv.pdf and cv.html into dist/ unchanged, and the hero "Descargar CV" link downloads cv.pdf.
- **R10** The page has one `main` landmark and no skip link: Tab starts at the corner controls. Every control is reachable with Tab, activatable with Enter or Space, has a touch target of at least 44 by 44 pixels and shows a visible focus ring.
- **R11** Text contrast is at least 4.5 to 1 in both languages and themes.
- **R12** The English version keeps the same panels in the same order as the Spanish version.
- **R13** The screen defaults to a dark theme with a lime accent and offers a light theme; headings use Space Grotesk, body text Inter and technical data (stacks, commands, dates) JetBrains Mono.
- **R14** Each panel fits one screen on portrait phones (360x640, 390x844), tablets (768x1024) and desktops (1024x768, 1280x720, 1366x768, 1440x900, 1920x1080), with no horizontal scroll; on landscape phones panels may scroll. `FIT_SIZES` in `src/core/rules.mjs` holds this list for the checks.
- **R15** Images live in assets/ as optimized files, no wider than about twice the width they are shown at; large images (listed in `IMAGES` in `src/core/rules.mjs`) also ship narrower copies that `npm run images` writes, offered through `srcset` and `sizes`; the hero portrait is preloaded with the same candidates and fetched first, images below the hero load lazily, and the faculty logo swaps to a narrow version on small screens.
- **R16** The page has a title, a description, a link preview image (Open Graph and Twitter) and a favicon.
- **R17** Every screenshot of an app (Turnero del CED: monitor, desk queue and settings; Tareas Hogar; the six Germinator captures; Cinema CEFI: the week's results on the projected screen and its three pages (films, vote, stats); the intro course grid; Pyzza!: recipe costing, recipes, preparations and ingredients) is a button labelled "Ampliar captura: <description>" that opens it in a full-screen viewer with its largest file. The viewer always opens fitted (1x) with focus on its × button, and shows the screenshot's caption (or its description) and a usage hint in the page language. The viewer zooms from 1x to 4x with the wheel, a pinch, a double click or tap, its − and + buttons and the + - 0 keys; it pans by dragging or with the arrow keys and never lets the screenshot drift off screen; it closes with its × button, Escape or a tap beside the screenshot (only while it is not zoomed in; a tap while zoomed belongs to panning), and focus returns to the screenshot that opened it. Photos, logos and artwork are not enlarged.
- **R18** The panel addresses are stable, so links already shared keep working: `#turnero`, `#neurohogar` (Tareas Hogar), `#bdd-pipeline`, `#proyectos` (Germinator), `#ventiladores` (archnas and the fan controller), `#reibot`, `#cinema`, `#curso-inicial`, `#leadership` (Centro de Estudiantes), `#fau`, `#friends`, `#pizzas`, `#conocimientos` (skills), `#formacion` (education) and `#contacto`; the hero has the bare address. An address whose hash names no panel, or names the hero, is left to the browser: the page does not move to a panel for it.
- **R19** Switching language or theme keeps the panel in view and keeps focus on the toggle just used. The language button is labelled in the language it switches to ("Switch language to English" while the page is in Spanish, "Cambiar el idioma a español" while it is in English). The hero's "Ver proyectos" jumps to the first project panel (Turnero del CED).
- **R20** The light theme lightens the hero, skills, education and contact panels. The project panels (Turnero del CED to the pizza venture) keep their own dark palettes in both themes, so each chapter has one colour in both; R11 applies to both themes.
- **R21** With reduced motion nothing moves on its own: the fan, the NAS disk light, the golden diagonal and its plus, the gate pulse and the viewer's zoom transition stand still, and the bdd-pipeline case shows finished. The Germinator panel has no motion in any mode (R23).
- **R22** The bdd-pipeline case follows these rules. Rows run in this order: specify roles, my approval of the scenarios, build roles, then the final review and merge. A row starts only after every row above it passed. A gate passes only work it has just checked. A stronger model takes over only after a row's second failed gate. The case ends all green. It plays only while at least about a third of the panel is on screen, starts over from the first step every time the panel comes back into view, and holds the finished case before starting again. Exact timings are not part of the spec.
- **R23** The Germinator panel shows its six phone captures still at every size, with no carousel: they never alternate, fade or pause, with or without reduced motion, and in print, where all six print. All six are R17 buttons, reachable by keyboard in reading order, each opening the viewer, at every size.
- **R24** Secondary content may drop to fit one screen (R14); public links (R5) and app screenshots (R17) never drop. What drops, by screen size:

| Screen size | What drops |
| --- | --- |
| Phones (360x640 and 390x844) | The hero's email button; the bdd-pipeline terminal window and the Given/When/Then ghost; the bdd-pipeline stack chips and the line saying what each role does (the narration says it while the role works); the Germinator note; the text of the Tareas Hogar note, whose repository link (github.com/neurohogar/tareas-hogar) stays and shows alone |
| Short phone (360x640), in addition | Tareas Hogar and Germinator bullets from the third on, and their stack chips; the Turnero note; the captions under the Turnero, Cinema CEFI, Pyzza! and six Germinator screenshots; the polaroid captions; reiBOT's chat header and quoted messages; the fan controller's board render; the skills avatar |
| Tablets and desktops | Nothing |
| Wide short screens (landscape phones, which may scroll) | The bdd-pipeline terminal window |

The six Germinator captures never drop, and the Tareas Hogar note shows whole on tablets and desktops. The hero's email button is a jump that the contact panel repeats, not a public link.
- **R25** Screen readers get the full text at every screen size: a screen size trims only what is seen, and the text alternative of a trimmed image (the fan controller's board render, the skills avatar) and the captions it drops stay available. The exception is the hero's email button, a control: where it drops, it drops for assistive technology too. Pieces that repeat or decorate content read elsewhere stay hidden from assistive technology: reiBOT's chat header, the bdd-pipeline terminal and the Given/When/Then ghost.
- **R26** The masseur line in `cv.html` names Aguas Grandes as where the credential was obtained, without a link: "credencial obtenida en Aguas Grandes en 2018 (terapéutico y relajante)"; `cv.pdf` is regenerated from it, nothing else in the CV changes, R6 stays as it is and `npm run check:cv` passes.

## 5 States and interactions

| State | Meaning |
| --- | --- |
| Spanish | Default language on first visit. |
| English | Active after the language toggle is used. |
| Dark theme | Default screen theme. |
| Light theme | Active after the theme toggle is used. |
| Panel in view | The panel crossing the middle of the screen is the panel in view; the address ends with its name (none for the first panel). |
| Screenshot viewer open | A screenshot is enlarged over the page (R17); closing it returns focus to the screenshot that opened it. |
| bdd-pipeline case playing / finished | Playing while the panel is on screen; finished in print, with reduced motion and on first paint (R22). |
| Print | All panels, no controls, light A4 portrait layout. |

## 6 Screens

- **One-pager**: the sixteen panels of §3 in one vertical scroll that snaps to each panel, with the language and theme toggles in the top-right corner.
- **Printed page**: the same panels without controls or decorative artwork, dark ink on white, A4 portrait.
- **CV download**: the `cv.pdf` generated from `cv.html`, served from the site root and identical to the file handed out in person.
- **Screenshot viewer**: a full-screen layer over the page with the screenshot, its caption and usage hint, and the −, + and × buttons (R17).
- **Link preview**: `assets/og-image.jpg`, a 1200x630 capture of the hero panel.

## 7 Delivery

The source lives in this repository. `npm run build` writes the static site to `dist/`: `index.html`, `src/`, `assets/` (images in `assets/site/`, fonts in `assets/fonts/`), `cv.pdf`, `cv.html` and the CNAME. GitHub Pages serves that directory for reimon.dev. The build stamps the stylesheet, the entry script and every module import with `?v=` plus ten hex characters of a hash of `index.html` and `src/`, because the CDN keeps CSS for hours while the page is fetched fresh; a deploy therefore never pairs new markup with an old stylesheet. The page loads as an ES module, so it must be served over HTTP; opening `dist/index.html` from disk is not supported. Browser printing (Ctrl+P) is not the distributed CV. Publishing the domain's DNS to GitHub Pages is a manual step outside the code.

## 8 Verification criteria

A feature is done when every rule of §4 has a Gherkin scenario or a QA flow, its acceptance test passes through `bdd-pipeline generate`, the unit suite passes, the browser QA flows of `qa/online-cv.md` pass with `npm run qa`, and mutation testing kills the survivors.
