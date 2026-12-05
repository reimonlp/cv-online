# QA — online CV

Browser flows over the built site. `npm run build && npm run qa` runs every flow in a headless Chromium against `dist/` served over HTTP, with real clicks and keys (set `CHROME_PATH` to choose the binary). To check by hand, serve `dist/` with any static server (for example `python3 -m http.server -d dist`); opening `dist/index.html` from disk does not run the page, because it loads as an ES module.

## Flow 1 — First visit
1. Open the site with a clean browser profile.
2. The page is in Spanish and dark, titled "Ramón Ligorria — Asesor Informático".
3. Fourteen full-screen panels follow in order: hero, Turnero del CED, Tareas Hogar, bdd-pipeline, Germinator, fan controller, reiBOT, Curso Inicial 2022, Centro de Estudiantes, FAU, Restobar Friends, skills, education, contact.
4. The hero shows the name, "Asesor Informático", "Desarrollo Web, Sistemas Linux & IoT" and a "Descargar CV" link that downloads `cv.pdf`.
5. Every image loads.

## Flow 2 — Language toggle
1. Scroll to any panel and activate the globe button in the top-right corner.
2. Every visible string, image description, the page title and the description switch to English, without moving the page; focus stays on the button.
3. The panels keep the same order.
4. Reload: the page is still in English. Switch back: it stays Spanish after a reload.

## Flow 3 — Theme toggle
1. Activate the sun button: the page switches to the light theme and the button offers to switch back to dark.
2. Reload: the light theme is restored. Activate the moon button to return to dark.

## Flow 4 — Progress dots and address
1. A column of fourteen dots sits on the right edge; the first one is lit.
2. Scroll: the dot of the panel crossing the middle of the screen lights up, and the address bar ends with that panel's name (`#formacion`); on the first panel it is plain `reimon.dev/`.
3. After scrolling, Back leaves the page instead of stepping through the panels.
4. Open `reimon.dev/#formacion` in a new tab: the page starts on the education panel with its dot lit.
5. The dots cannot be clicked or focused, and screen readers skip them.

## Flow 5 — Keyboard
1. Press Tab once: a "Saltar al contenido" link appears at the top; Enter moves focus to the main content.
2. Reload and press Tab twice: the language button shows a lime focus ring. Enter switches to English, Space switches back.
3. Tab to the theme button: Enter switches to light, Space back to dark.

## Flow 6 — Touch targets
1. On a 390x844 phone, every link and button measures at least 44 by 44 pixels, including the Tareas Hogar repository link.

## Flow 7 — One panel per screen
1. At 360x640, 390x844, 768x1024, 1366x768 and 1920x1080, in Spanish and English, each panel fits the screen with no text cut and no sideways scroll.
2. On a landscape phone (844x390) panels may scroll vertically, never sideways.

## Flow 8 — Contrast
1. In both themes and both languages, every text has a contrast of at least 4.5 to 1 against the colour behind it.

## Flow 9 — Browser print
1. Open the print preview with Ctrl+P.
2. All fourteen panels print as dark ink on white A4 portrait pages.
3. The skip link, the corner buttons, the dots and the hero portrait are not printed.
4. Printing is not the distributed CV: the "Descargar CV" link is.

## Flow 10 — Contact, facts and links
1. The contact panel reads "Unos 25 años en el mundo de las PC. Integro hardware, software e IA, del cliente a la solución.", shows `contacto@reimon.dev` as a mail link and the location, and has no GitHub link.
2. In both languages there is no phone number, no "licenciado", no PHP, no Clojure and no 27-cell germinator.
3. The only external links are the Tareas Hogar repository, the Facultad de Informática site and the Curso Inicial post; each opens in a new tab.

## Flow 11 — Static delivery
1. `npm run build` writes `dist/` with the page, `src/`, `assets/` (images and the three fonts), `CNAME` with `reimon.dev`, and `cv.pdf` and `cv.html` byte-identical to the root files.
2. While browsing, the page requests nothing outside the site, and Space Grotesk, Inter and JetBrains Mono load from `assets/fonts/`.
3. The browser console shows no errors.

## Flow 12 — Title, link preview and favicon
1. The tab shows the "r." favicon and the Spanish title.
2. Sharing `https://reimon.dev` shows the 1200x630 hero preview with the title and description.
