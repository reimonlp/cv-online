# QA — online CV

Browser flows over the built site. `npm run build && npm run qa` runs every flow in a headless Chromium against `dist/` served over HTTP, with real clicks and keys (set `CHROME_PATH` to choose the binary). To check by hand, serve `dist/` with any static server (for example `python3 -m http.server -d dist`); opening `dist/index.html` from disk does not run the page, because it loads as an ES module.

## Flow 1 — First visit
1. Open the site with a clean browser profile.
2. The page is in Spanish and dark, titled "Ramón Ligorria — Asesor Informático".
3. Sixteen full-screen panels follow in order: hero, Turnero del CED, Tareas Hogar, bdd-pipeline, Germinator, archnas and its fan controller (one panel, half each), reiBOT, Cinema CEFI, Curso Inicial 2022, Centro de Estudiantes, FAU, Restobar Friends, vegan pizzas, skills, education, contact.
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

## Flow 4 — Address follows the panel in view
1. No column of dots sits on the right edge. A thin bar across the top is empty on the first panel, grows as you scroll, is full on the contact panel, and takes the colour of the label above each panel title.
2. Scroll: the address bar ends with the name of the panel crossing the middle of the screen (`#formacion`); on the first panel it is plain `reimon.dev/`.
3. After scrolling, Back leaves the page instead of stepping through the panels.
4. Open `reimon.dev/#formacion` in a new tab: the page starts on the education panel.

## Flow 5 — Keyboard
1. Press Tab once: the language button shows a lime focus ring. Enter switches to English, Space switches back.
2. Tab to the theme button: Enter switches to light, Space back to dark.

## Flow 6 — Touch targets
1. On a 390x844 phone, every link and button measures at least 44 by 44 pixels, including the Tareas Hogar repository link.

## Flow 7 — One panel per screen
1. At every R14 size (360x640, 390x844, 768x1024, 1024x768, 1280x720, 1366x768, 1440x900, 1920x1080), in Spanish and English, each panel fits the screen with no text cut and no sideways scroll.
2. On a landscape phone (844x390) panels may scroll vertically, never sideways.

## Flow 8 — Contrast
1. In both themes and both languages, every text has a contrast of at least 4.5 to 1 against the colour behind it.

## Flow 9 — Browser print
1. Open the print preview with Ctrl+P.
2. All sixteen panels print as dark ink on white A4 portrait pages.
3. The corner buttons and the hero portrait are not printed.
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

## Flow 13 — Screenshot viewer
1. Click a Tareas Hogar screenshot: a full-screen viewer opens with the full-size file, and focus sits on its × button.
2. The wheel zooms in around the cursor; dragging moves the screenshot; 0 fits it back; the + button zooms in; a double click zooms to 2.5x.
3. Escape closes it and focus returns to the screenshot. Enter on the focused screenshot opens it again; the + key zooms; the × button closes it.
4. On a phone (390x844), tap the visible Germinator phone: a two-finger pinch zooms in, and a tap beside the screenshot closes the viewer.
