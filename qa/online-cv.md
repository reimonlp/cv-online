# QA — online CV

Browser flows over the built site. `npm run build && npm run qa` runs every flow in a headless Chromium against `dist/` served over HTTP, with real clicks and keys (set `CHROME_PATH` to choose the binary). To check by hand, serve `dist/` with any static server (for example `python3 -m http.server -d dist`); opening `dist/index.html` from disk does not run the page, because it loads as an ES module.

Screen sizes are the browser's device emulation: phones 360x640 and 390x844, tablet 768x1024, desktops 1024x768, 1280x720, 1366x768, 1440x900 and 1920x1080, and a landscape phone 844x390. Anything that runs on a timer (the bdd-pipeline case) is checked with the browser's simulated clock, advancing time instead of waiting. What screen readers get is read from the browser's accessibility tree (DevTools, Accessibility pane), never from the page source.

## Flow 1 — First visit
1. Open the site with a clean browser profile.
2. The page is in Spanish and dark, titled "Ramón Ligorria — Asesor Informático".
3. Seventeen full-screen panels follow in order: hero, bdd-pipeline, Tareas Hogar, Mate, Tinta y Disparate, Germinator, archnas and its fan controller (one panel, half each), Turnero del CED, reiBOT, Cinema CEFI, Curso Inicial 2022, Centro de Estudiantes, FAU, Restobar Friends, the vegan pizza venture (titled with the Pyzza! wordmark), skills, education, contact.
4. The hero shows the name, "Asesor Informático", "Desarrollo Web, Sistemas Linux & IoT", the facts "25 años", "3 sistemas" and "Open source", a "Descargar CV" link that downloads `cv.pdf`, "Ver proyectos", "Contactame", the 3D figure of Ramón and, at the bottom right, the bdd-pipeline quality seal (Flow 29). In English the jumps read "See projects" and "Get in touch".
5. Every image loads.

## Flow 2 — Language toggle
1. Scroll to the Cinema CEFI panel and activate the globe button in the top-right corner.
2. Every visible string, image description, the page title and the description switch to English; the Cinema CEFI panel stays in view and focus stays on the globe button, whose label now reads "Cambiar el idioma a español" (it read "Switch language to English" in Spanish).
3. The panels keep the same order.
4. reiBOT's sample chat still reads in Spanish ("!g b taller", "Para ser invitado utiliza…"); the chat is announced as "Sample chat with reiBOT, in Spanish as the bot spoke". Role ids (`gherkin-writer`), commands (`bdd-pipeline acceptance-mutate`), technology names and the Student Union class frame captions "Git", "Commits", "CSS", "WebSocket", "socket.io" and "NAND" read the same as in Spanish.
5. Reload: the page is still in English. Switch back: it stays Spanish after a reload.

## Flow 3 — Theme toggle
1. Scroll to the Cinema CEFI panel and activate the sun button: the page switches to the light theme, the Cinema CEFI panel stays in view, focus stays on the button and it offers to switch back to dark.
2. In the light theme the hero, skills, education and contact panels turn light; every project panel from bdd-pipeline to the vegan pizzas, Mate, Tinta y Disparate and Turnero del CED included, keeps its dark palette, and each chapter label (Software, Hardware, UNLP, Gastronomía) keeps the colour it has in the dark theme.
3. Reload: the light theme is restored. Activate the moon button to return to dark.

## Flow 4 — Address follows the panel in view
1. No column of dots sits on the right edge. A thin bar across the top is empty on the first panel, grows as you scroll, is full on the contact panel, and takes the colour of the chapter of the panel in view: the UNLP colour over Turnero del CED, and the theme accent over the education and contact panels, which carry no label.
2. Scroll: the address bar ends with the name of the panel crossing the middle of the screen (`#formacion`); on the first panel it is plain `reimon.dev/`.
3. After scrolling, Back leaves the page instead of stepping through the panels.
4. Open each published address in a new tab: `#turnero`, `#neurohogar`, `#disparate`, `#bdd-pipeline`, `#proyectos`, `#ventiladores`, `#reibot`, `#cinema`, `#curso-inicial`, `#leadership`, `#fau`, `#friends`, `#pizzas`, `#conocimientos`, `#formacion` and `#contacto`. Each starts on its panel (Tareas Hogar, Mate, Tinta y Disparate, Germinator, archnas and the fan controller, Centro de Estudiantes, skills and education for the less obvious ones).
5. Open `reimon.dev/#hero` and `reimon.dev/#no-panel`: the page starts on the hero and the address keeps the hash.
6. On the hero, activate "Ver proyectos": the page moves to the bdd-pipeline panel and the address ends in `#bdd-pipeline`.

## Flow 5 — Keyboard
1. Press Tab once: the language button shows a lime focus ring. Enter switches to English, Space switches back.
2. Tab to the theme button: Enter switches to light, Space back to dark.

## Flow 6 — Touch targets
1. On a 390x844 phone, every link and button measures at least 44 by 44 pixels, including the Tareas Hogar repository link and each of the six Germinator phone captures; the six still fit one screen.
2. On the 360x640 and 390x844 phones, each of the nine Student Union class frames and the two course titles measure at least 44 by 44 pixels, and the panel still fits one screen.

## Flow 7 — One panel per screen
1. At every R14 size (360x640, 390x844, 768x1024, 1024x768, 1280x720, 1366x768, 1440x900, 1920x1080), in Spanish and English, each panel fits the screen with no text cut and no sideways scroll. The 360x640 phone is checked again with the six Germinator captures and the Tareas Hogar repository link showing.
2. On a landscape phone (844x390) panels may scroll vertically, never sideways.

## Flow 8 — Contrast
1. In both themes and both languages, every text has a contrast of at least 4.5 to 1 against the colour behind it. The one exception is the Pyzza! wordmark, a logotype that keeps the app's colours (Flow 21).

## Flow 9 — Browser print
1. Open the print preview with Ctrl+P, from a 1440x900 window and again from a 390x844 one: the result is the same.
2. All seventeen panels print as dark ink on white A4 portrait pages.
3. Not printed: the corner buttons, the progress bar, the hero buttons and 3D figure, the background artwork, the Given/When/Then ghost, the fan, the golden diagonal, the contact watermark and the bdd-pipeline terminal window.
4. Printed: the fan controller's board render; the Tareas Hogar repository link; every Tareas Hogar and Germinator bullet and chip; the bdd-pipeline stack chips and what each role does; the captions under the Turnero, Cinema CEFI, Pyzza! and Germinator screenshots; the five Pyzza! bullets whole (head and detail), the Margarita receipt, the Margarita costing capture and the two pizza polaroids with their captions; in the Centro de Estudiantes panel both course headings with their meta lines, the nine class frames with their captions and the chips; in the FAU panel the "Trabajo realizado" checklist, the chips, the four tiles and the photo with its "Tendido Ethernet propio" callout; in Mate, Tinta y Disparate the publish flow, the chips, the four bullets whole and both captures; in Curso Inicial the capture of the original timetable app in its window frame, the chips and the three bullets whole; reiBOT's chat header and quoted messages; all six Germinator captures; the bdd-pipeline insignia, the built-with marks of Tareas Hogar, Mate, Tinta y Disparate and Germinator and the hero's quality seal, every one with the dark plate (dark navy plate, white BDD), the seal without its shadow, as in Flow 29; Contacto prints no mark.
5. Start printing while the bdd-pipeline case is playing: the printed case is the finished one, every row green.
6. Printing is not the distributed CV: the "Descargar CV" link is.

## Flow 10 — Contact, facts and links
1. The contact panel reads "25 años en el mundo de las PC. Integro hardware, software e IA, del cliente a la solución.", shows `contacto@reimon.dev` as a mail link and the location, links to `github.com/reimonlp` and downloads `cv.pdf`.
2. In both languages there is no phone number, no "licenciado", no PHP, no Clojure and no 27-cell germinator.
3. The only links that leave the site are, in page order: the Tareas Hogar repository, the fan controller repository, the Mate, Tinta y Disparate live site `disparate.com.ar`, the "Taller Fullstack con React" playlist, the "Organización de Computadoras" playlist, the Facultad de Informática site, the IGA site, the Aguas Grandes Instagram profile and the GitHub profile. Each opens in a new tab, and the opened page cannot reach back to the portfolio (`window.opener` is null there).
4. In the education panel the IGA and Aguas Grandes logos are those links; a screen reader announces them as "Sitio de IGA La Plata" and "Aguas Grandes en Instagram".
5. Turnero del CED, bdd-pipeline, Germinator, reiBOT, Cinema CEFI, Curso Inicial 2022, FAU and the vegan pizzas show no link that leaves the site; `github.com/reimonlp/ingreso_info_unlp` is linked nowhere. Mate, Tinta y Disparate has one link only, the live site, and no repository link.

## Flow 11 — Static delivery
1. `npm run build` writes `dist/` with the page, `src/`, `assets/` (images and the three fonts), `CNAME` with `reimon.dev`, and `cv.pdf` and `cv.html` byte-identical to the root files.
2. While browsing, the page requests nothing outside the site, and Space Grotesk, Inter and JetBrains Mono load from `assets/fonts/`.
3. The browser console shows no errors.

## Flow 12 — Title, link preview and favicon
1. The tab shows the "r." favicon and the Spanish title.
2. Sharing `https://reimon.dev` shows the 1200x630 hero preview with the title and description.

## Flow 13 — Screenshot viewer
1. Click a Tareas Hogar screenshot: a full-screen viewer opens over the page with the full-size file fitted to the screen, its caption ("Pendientes · sin culpa"), the hint "Rueda, pellizco o doble toque para acercar · arrastrá para moverte" and the −, + and × buttons; focus sits on ×.
2. The wheel zooms in around the cursor; dragging moves the screenshot, and however far you drag, the zoomed screenshot keeps covering the screen (a fitted one stays centred); with the screenshot zoomed in, the arrow keys move it the same way; 0 fits it back; the + button zooms in and the − button out; a double click zooms in and a second one fits it back.
3. Press + repeatedly: the zoom stops growing at 4x. Press - repeatedly: it stops at the fitted size.
4. Escape closes it and focus returns to the screenshot. Enter on the focused screenshot opens it again; the + key zooms; the × button closes it.
5. Open the Cinema CEFI projected results: the viewer shows its description, as it has no caption. Switch to English and open a Tareas Hogar screenshot: caption, hint and button labels are in English.
6. On a phone (390x844), tap a Germinator phone: a two-finger pinch zooms in; while zoomed in, a tap beside the screenshot does not close the viewer; fit it back with a double tap, and a tap beside the screenshot closes it.
7. The Turnero, Tareas Hogar, Germinator, Cinema CEFI, Curso Inicial and Pyzza! screenshots and the nine Student Union class frames open the viewer (30 in all; the Pyzza! costing capture counts once, whether it shows in the browser window or as the fourth thumbnail); photos (the Student Union team photo, the FAU photo and the Restobar Friends photo included), the two Mate, Tinta y Disparate captures, the Curso Inicial seal, logos, the polaroids, the receipt, the board render and the skills figure do not.

## Flow 14 — Germinator captures
1. At every size of Flow 7 and on the 844x390 landscape phone, the Germinator panel shows its six phone captures at once.
2. Watch the panel for 30 seconds of the simulated clock, hover it and focus a capture: no capture alternates, fades or pauses; there is no set indicator. The same with reduced motion on (DevTools, Rendering, prefers-reduced-motion: reduce).
3. Tab through the panel: focus visits the six captures in reading order (climate, plants, energy, advisor, change history, plant history), and Enter on each opens it in the viewer.

## Flow 15 — bdd-pipeline case
1. Open `reimon.dev/#bdd-pipeline` with the simulated clock paused: before any time passes the case shows finished, every row green.
2. Let the simulated clock run with the panel fully on screen: the case starts from the analyst and plays row by row, in this order: analyst, spec-writer, gherkin-writer, my approval of the scenarios, core, acceptance, ui, cleaner, architect, hardener, qa, the final review and merge. Each row's line turns white while the role works, red when its gate fails, amber when it asks me or a stronger model takes over, and emerald when it passes; the narration line says what is happening.
3. While it plays: no row starts before every row above it is green; no row turns green straight from waiting, red or amber, only after white work; amber "a stronger model takes over" appears only after that row's second red; the case ends with every row green and holds there for a while before starting over from the analyst.
4. Scroll until only a tenth of the panel is on screen: the case stops playing. Scroll back until half the panel shows: it starts again from the analyst.
5. Check the accessibility tree: the drawing, the narration line and the terminal window are hidden from it; screen readers get the list of gate results as text, in order.
6. The panel wears the logo's identity, with no indigo left anywhere in it. Check it at 1440x900 and 390x844, in the dark theme and again in the light theme (the panel stays dark):
   - **Ground**: a near-black slate with a soft slate glow; the strokes are white.
   - **Accent**: an emerald green (#34d399) marks the emphasised word of the title, the chips, the terminal's `$` prompt and cursor, and the narration line.
   - **Gates**: pause the simulated clock at each state and zoom the browser to 200%. Every gate is a small rounded square, the logo's plate in small. Passed: a near-white plate with an emerald light. Failed: a red light. Asking me or a stronger model taking over: an amber light. Working: a dark plate with a white light that pulses. Not run yet: a dark plate with a dim light.
   - **Phase numbers**: the numbers 1 and 2 sit on the logo's dark navy plate.
   - **Ghost**: the "Given When Then" ghost is outlined, not filled.
   - **Unchanged**: the layout, the copy, the case and its timing are as steps 1 to 4 describe; only the colours and the gates' shape changed.
7. Contrast and states, in both themes. Every text of the panel has a contrast of at least 4.5 to 1 against the plate or ground right behind it: the label, the title and its emphasised word, the lead, the chips, the role names and what each role does, the narration, the terminal prompt and commands, and the phase numbers. Pause on a failed, an asking, a stronger-model and a passed row: the role chip ends in ✗↺, ?, ⇧ and ✓, and each mark has the same contrast. In a grayscale screenshot (DevTools, Rendering, emulate achromatopsia) every state is still told apart by its mark.
8. With reduced motion on, and in the print preview: the case is the finished one, every gate on the light plate with its emerald light and none pulsing.

## Flow 16 — Reduced motion
1. With reduced motion on, open the page and let the simulated clock run: the fan, the NAS disk light, the golden diagonal and its plus, and the gate pulse stand still, and the bdd-pipeline case shows finished even with its panel fully on screen.
2. Open a screenshot in the viewer and press +: the zoom jumps without a transition.

## Flow 17 — What drops by screen size
1. On both phones (360x640, 390x844): the hero's email button, the bdd-pipeline terminal window and the Given/When/Then ghost, the bdd-pipeline stack chips, the line saying what each role does, the FAU tiles and chips (the FAU photo goes on top), the Mate, Tinta y Disparate publish flow and chips and the detail after the colon of its four bullets (their heads stay), the Curso Inicial chips and the detail after the colon of its three bullets (their heads stay, and the capture of the app shows whole), the two Pyzza! polaroids, the detail after the colon of the five Pyzza! bullets (their heads stay), and the Student Union chips and captions under the class frames are not shown; the Tareas Hogar repository link `github.com/neurohogar/tareas-hogar` shows alone.
2. On the 360x640 phone also: Tareas Hogar and Germinator bullets from the third on and their chips, the captions under the Turnero, Cinema CEFI, Pyzza! and Germinator screenshots, the Pyzza! receipt, reiBOT's chat header and quoted messages, the fan controller's board render and the skills figure are not shown; the nine Student Union class frames and the two course titles still show, and so do the FAU lead, checklist and photo with its callout. On the 390x844 phone all of these show.
3. On the 844x390 landscape phone the bdd-pipeline terminal window is not shown; the Student Union chips and frame captions, the FAU tiles and chips, and everything of Mate, Tinta y Disparate and Curso Inicial show.
4. On the tablet and every desktop nothing of the above is hidden; on the tablet the Student Union chips and frame captions, the FAU tiles and chips, the Mate, Tinta y Disparate flow, chips and bullet details, and the Curso Inicial capture, chips and bullet details show, each with its figure on top. Restobar Friends and skills drop nothing at any size. At every size the Tareas Hogar repository link shows alone, with no note beside it, and the bdd-pipeline insignia, the three project marks and the hero's quality seal show (Flow 29).
5. At every size every link that leaves the site and every app screenshot of Flow 13 is on screen.
6. On the 360x640 phone, read the accessibility tree: every trimmed text of steps 1 and 2 is still there (the Pyzza! bullet details, the receipt, the polaroids' descriptions and captions, the Student Union chips and class frame captions, the FAU chips and tiles, the Mate, Tinta y Disparate flow, chips and bullet details, and the Curso Inicial chips and bullet details included, with the capture described as in Flow 26), and so are the descriptions of the board render and the skills figure; the hero's email button is not there. At every size reiBOT's chat header, the bdd-pipeline terminal window and the Given/When/Then ghost are absent from it.

## Flow 18 — Private browsing
1. Open the site in a private window of a browser that refuses local storage there.
2. Switch to English and to the light theme: both apply, and the page keeps working with no console errors.
3. Reload: the page opens again in Spanish and dark.

## Flow 19 — Printable CV
1. Open `reimon.dev/cv.pdf` and `reimon.dev/cv.html`: the masseur line reads "credencial obtenida en Aguas Grandes en 2018 (terapéutico y relajante)", with no link on Aguas Grandes.
2. The pizza venture entry ("Emprendimiento propio de pizzas veganas") has one more line on what Pyzza! does: the real cost of each recipe from its ingredients (with their trim waste), its preparations (recipes inside recipes, each with its own cost per unit), the box and the oven gas; dated prices that recalculate every recipe when one changes; an adjustable margin, the price rounded to $50 and a public menu with photo and price; the eleven pizzas. It names no Margarita figure, no onion yielding 80 % and no flour. `cv.pdf` says the same, is still two A4 pages and names no technology it did not name before; the rest of the CV reads as before.
3. The presidency entry ("Presidente — Centro de Estudiantes") has one more line with the two open courses, dated 2023: a fullstack workshop with React (Git, HTML/CSS, WebSocket, socket.io, Express) and three Organización de Computadoras practice classes for the intake, with more than 3.500 views. The line has no link. `cv.pdf` says the same and is still two A4 pages; nothing else in the CV changes.
4. The bdd-pipeline entry no longer says "integrada en Tareas Hogar": it says bdd-pipeline drives the development of Tareas Hogar, Germinator, Mate, Tinta y Disparate and this site today. A Mate, Tinta y Disparate entry (2026) is back: a site in Astro published on GitHub Pages on its own domain, a Decap CMS admin panel and an OAuth proxy on Cloudflare Workers, so its coordinator publishes without code, 93 BDD scenarios and the address disparate.com.ar. The personal finance app is mentioned nowhere, in the page, `cv.html` or `cv.pdf`. `cv.pdf` says the same, is still two A4 pages and `npm run check:cv` passes.
5. The FAU entry's title names the copy centre of the Centro de Estudiantes de la Facultad de Arquitectura y Urbanismo (CEFAU). Its bullets state the work of the panel's checklist, polished: the drives migrated to SATA, the operating systems reinstalled, the thermal paste and case cleaning, the network connections reorganised and the Ethernet cabling of the public service stations; the workstations, the file server, the plotters and the service to students and teachers are there too. It says no "Samba" and states no count of machines (no "7 computadoras", no "dos puestos"), and it has no Samba chip; Samba still shows in the skills section. `cv.pdf` says the same, names Samba only in its skills section and is still two A4 pages; `npm run check:cv` passes and nothing else in the CV changes.

## Flow 20 — Screenshot viewer on a slow network
Slow the network so each full-size screenshot takes a few seconds to arrive (DevTools Network throttling "Slow 3G" with the cache disabled, or a Playwright route that delays the full-size files and lets the small copies through). To catch a flash that lasts one frame, record the screen (Playwright video or DevTools Performance screenshots) and step through it frame by frame.
1. Scroll to Tareas Hogar and wait until its three screenshots show on the page. Click "Pendientes · sin culpa": the viewer opens at once, fitted, with focus on ×, its caption and hint; from the first frame it shows that screenshot, blurrier, filling the same box the sharp one will fill. When the full-size file arrives the screenshot sharpens in place: no fade, no jump, no change of size or position.
2. Press Escape and click "Panel · pasos y mínima" before its full-size file arrives: no frame of the recording shows "Pendientes · sin culpa"; the viewer shows the blurry "Panel · pasos y mínima" until its own sharp file arrives.
3. Click "Pendientes · sin culpa", press Escape at once and click "Historial · agrupado por día"; keep it open past the moment the first file would have arrived: it never turns into "Pendientes · sin culpa". Close it and reopen "Historial · agrupado por día": only that screenshot shows.
4. Reopen "Pendientes · sin culpa", whose full-size file already loaded: it opens sharp from the first frame, with no blurry step.
5. With a screenshot still downloading, press + and drag it aside: it zooms and moves; when the sharp file arrives it keeps the same zoom and position. While it downloads, ×, Escape and a tap beside the fitted screenshot each close the viewer.
6. Block the full-size file of a Cinema CEFI page (DevTools request blocking, or a route that aborts it) and open it: the blurry copy stays, with no message or broken-image icon, and zoom, pan and closing work the same.
7. Slow the small copies too, reload at `#proyectos` and click a Germinator capture before it shows on the page: the viewer shows its caption, hint and buttons and no image, never another screenshot, until the first of its two files arrives; then the rules above apply (a sharp file that arrives first is not replaced by the small copy).
8. In the accessibility tree, the open viewer is named after the screenshot and its image is described the same from the first frame, and neither changes when the sharp file arrives; screen readers are told nothing about the loading.
9. With reduced motion on, repeat step 1: the swap from blurry to sharp is just as instant.

## Flow 21 — Pyzza! panel
Open `reimon.dev/#pizzas` in Spanish, then repeat in English. Sizes as in Flow 7.
1. At 1440x900: the title is the Pyzza! wordmark, large: a pizza slice, then "Py" in blue #3776AB and "zza!" in grey #6c757d, slanted (italic 700), not in the heading font; it does not say "Pizzas veganas". In English it reads "Pyzza!" too. The label above it reads "Gastronomía · Negocio propio · 2018–2022" ("Food · My own business · 2018–2022") in the Gastronomía colour.
2. The panel is dark in the app's colours: a dark grey background (#2b3035 to #141719) with a soft red glow, basil green dots on the bullets and light blue #8bbce8 accents; it stays the same in the light theme.
3. Under the lead ("Hacía y vendía pizzas veganas en La Plata…") the five bullets read "Head: detail" with the head in bold, as a plain list with thin rules between them and no boxed card around the text. There is no link to the app.
4. The figure: the Margarita costing capture cropped to the app's navbar and its costing modal (no olive backdrop), large and readable, in a browser window with a thin bar (16px high, 6px dots, 8px radius), tilted about one degree, with nothing over it. Below it, the white till receipt "Margarita · costo real" and, beside the receipt, the two pizza polaroids with their captions. Under the text, the strip shows "Recetas", "Preparaciones" and "Ingredientes".
5. The receipt reads, in this order: "Ingredientes (5)" $67,92, "Preparaciones (3)" $74,84, "Caja" $23,00, "Costo" $165,76, "Gas · 20 min de horno" $1,06, "Con margen de 200 %" $500,46 and "Precio de venta" $500 on green; the note "Redondeado a $50 · precios de 2021". Open the costing capture in the viewer, captioned "Costeo": every receipt figure appears on it. In English the receipt uses decimal points and the note reads "Rounded to $50 · Argentine pesos, 2021 prices".
6. Same at 1024x768, 1280x720, 1366x768 and 1920x1080.
7. At 768x1024: no browser window; the strip shows four thumbnails, "Recetas", "Preparaciones", "Ingredientes" and "Costeo" ("Costing" in English), and "Costeo" opens the cropped capture in the viewer. The receipt shows with the two polaroids beside it, and the bullets show whole. The same on the 844x390 landscape phone (the panel may scroll there).
8. At 390x844: no browser window and no polaroids; the strip shows the four thumbnails and "Costeo" opens the viewer; the five bullets show only their heads; the receipt shows.
9. At 360x640: as at 390x844, without the receipt and without the captions under the four thumbnails.
10. At every size of Flow 7, in both languages, the panel fits one screen with nothing cut and no sideways scroll.
11. In the accessibility tree, at 360x640, 768x1024 and 1440x900: the title is "Pyzza!" and the slice is absent; the costing capture is there once, not twice; the receipt reads as label and value pairs in the page language; at 360x640 the bullet details, the receipt and the polaroids' descriptions and captions are there although not shown.

## Flow 22 — Student Union classes
Open `reimon.dev/#leadership` in Spanish, then repeat in English. Sizes as in Flow 7.
1. At 1440x900: the title still reads "Centro de Estudiantes" ("Student Union"), the label "UNLP · CEFI · 2023–2024" in both languages, in the UNLP colour, and there is no place line and no note. The lead reads "Ganamos la elección con mi equipo y presidí en 2024 el Centro de Estudiantes de la Facultad de Informática (CEFI)." ("My team and I won the election, and in 2024 I presided over the Computer Science School Student Union (CEFI).") and ends with "También di clases abiertas, grabadas en el canal de la agrupación: más de 3.500 vistas." ("I also taught open classes, recorded on the group's channel: over 3,500 views."). The panel stays dark, in the light theme too, and the team photo shows every face, with the copy card not covering it.
2. Under the team photo, two course cards, in this order. Each card's heading reads, for screen readers, "Taller Fullstack con React · 5 clases · 10 h · 2023" over five class frames captioned "Git", "Commits", "CSS", "WebSocket" and "socket.io"; then "Organización de Computadoras · 3 prácticas · ingreso 2023" over four frames captioned "Binario", "Compuertas", "NAND" and "Memoria" ("Fullstack workshop with React · 5 classes · 10 h · 2023", "Computer Organization · 3 practice classes · 2023 intake"; captions "Binary", "Gates", "NAND", "Memory" in English). On screen the " · " is not shown: the title sits on the left, followed by an accent ↗, and the meta sits on the right in small capitals; where the card is too narrow for both on one line (phones, and the longer Spanish heading at 1024x768) the meta wraps to its own line under the title. Only the course title is a link; the meta is plain text. The frames of a row fill its width, cropped alike to 16:10 with rounded corners, and each caption sits on a dark band across the frame's lower edge, readable over light slides too.
3. Each frame is a cropped class slide or whiteboard: no Zoom bar, no Windows taskbar, no Zoom chat, no student name or document number.
4. Activate "Taller Fullstack con React": its YouTube playlist opens in a new tab that cannot reach back to the portfolio (`window.opener` is null); the same for "Organización de Computadoras". While browsing the panel, the page requests nothing from YouTube and shows no video player.
5. Click "Ramas de git dibujadas en clase": the viewer opens fitted with the class frame, captioned "Git", with focus on ×; it zooms and pans as in Flow 13, and Escape returns focus to the frame. Tab through the panel: focus visits the course titles and the nine frames in reading order, each with a visible focus ring.
6. Same as step 1 to 5 at 1024x768, 1280x720, 1366x768 and 1920x1080.
7. At 768x1024: nothing drops; the chips and the nine captions show, and the team photo is shorter, framed so the faces still show.
8. At 390x844: the chips and the frame captions are not shown; both course headings and the nine frames show, each frame at least 44 by 44 pixels, and tapping one opens it in the viewer with its caption.
9. At 360x640: as at 390x844, with a shorter photo and a tighter card; the nine frames are still visible and open the viewer.
10. On the 844x390 landscape phone the chips and the captions show (the panel may scroll).
11. At every size of Flow 7, in both languages, the panel fits one screen with nothing cut and no sideways scroll, and every text, the course meta and captions included, has a contrast of at least 4.5 to 1.
12. In the accessibility tree, at 360x640, 768x1024 and 1440x900: both course headings with their links and meta, each frame as a button "Ampliar captura: <description>" ("Enlarge screenshot: <description>") with its caption, and the chips, at 360x640 too, although not shown there.
13. Print preview (as in Flow 9): both course headings with their meta, the nine frames with their captions and the chips print.

## Flow 23 — FAU technical support panel
Open `reimon.dev/#fau` in Spanish, then repeat in English. Sizes as in Flow 7.
1. At 1440x900: the panel sits after Centro de Estudiantes and before Restobar Friends. The label reads "UNLP · CEFAU · 2022–2024" in the UNLP colour and the title "Soporte técnico" ("Technical support"); there is no place line and no note.
2. The lead reads "Estuve a cargo del soporte técnico de la fotocopiadora del Centro de Estudiantes de la Facultad de Arquitectura y Urbanismo (CEFAU): renové y mantuve sus puestos de trabajo, el servidor de archivos y los plotters, y dejé la red lista para atender a estudiantes y docentes." ("I was in charge of technical support for the copy centre run by the School of Architecture and Urbanism Student Union (CEFAU): I renewed and maintained its workstations, file server and plotters, and left the network ready to serve students and teachers.").
3. Beside the photo, a work order: the checklist "Trabajo realizado" ("Work done") with five ticked rows, in order: "Migración de los discos a SATA", "Reinstalación de los sistemas operativos en todos los equipos", "Mantenimiento preventivo: pasta térmica y limpieza de gabinetes", "Reorganización de las conexiones de red", "Tendido Ethernet de los puestos de atención al público" ("Drives migrated to SATA", "Operating systems reinstalled on every machine", "Preventive maintenance: thermal paste and case cleaning", "Network connections reorganised", "Ethernet cabling for the public service stations"). Then the chips "Hardware", "Redes", "Cableado Ethernet", "Mantenimiento preventivo", "Atención al público" ("Hardware", "Networking", "Ethernet cabling", "Preventive maintenance", "Customer service").
4. The photo of the public PC stations is framed as proof, with the callout "Tendido Ethernet propio" ("My Ethernet cabling") on it. Clicking it opens nothing: it is a photo, not a screenshot. Under the work order, four tiles, each an icon and a name: "Puestos de trabajo", "Puestos de librería", "Servidor de archivos" and "Plotters" ("Workstations", "Bookshop stations", "File server", "Plotters").
5. Nowhere in the panel, in either language, does "Samba" appear, nor any count of machines (no number besides the label's years). Samba shows only in the skills panel. The panel has no link.
6. Switch to the light theme: the panel stays dark, and the label keeps the UNLP colour.
7. Same as steps 1 to 6 at 1024x768, 1280x720, 1366x768 and 1920x1080.
8. At 768x1024 nothing drops: the tiles and the chips show, with the photo beside or above the work order, all on one screen.
9. At 390x844: the photo goes on top, then the lead and the checklist; the tiles and the chips are not shown.
10. At 360x640: as at 390x844; nothing else drops, the lead, the whole checklist and the photo with its callout show, and the panel fits by tighter spacing.
11. On the 844x390 landscape phone the tiles and the chips show (the panel may scroll).
12. At every size of Flow 7, in both languages, the panel fits one screen with nothing cut and no sideways scroll, and every text, the callout and the tile names included, has a contrast of at least 4.5 to 1.
13. In the accessibility tree, at 360x640, 390x844, 768x1024 and 1440x900: the lead, the checklist with its five rows, the five chips and the four tile names are there (at the phones too, although the chips and tiles are not shown); the tile icons are absent; the photo is an image described as "Puestos de PC de atención al público de la fotocopiadora, con el cableado Ethernet que instalé" ("The copy centre's public PC stations, with the Ethernet cabling I installed") with the callout as its caption; it is not a button.
14. Print preview (as in Flow 9): the checklist, the chips, the four tiles and the photo with its callout print.

## Flow 24 — Panel labels
Open the site in Spanish, then repeat in English, at 1440x900 and again at 390x844.
1. Scroll through the page. Every project panel opens with one label of three parts joined by " · ", with nothing else above its title: no place line and no note under it anywhere.
   - bdd-pipeline, Tareas Hogar: "Software · Proyecto propio · 2026" ("Software · My own project · 2026"); Mate, Tinta y Disparate "Software · Taller literario · 2026" ("Software · Writing workshop · 2026").
   - No label says "Encargo", "Cliente" or a project type in its middle part.
   - Germinator, and both halves of archnas and the fan controller: "Hardware · Proyecto propio · 2026" ("Hardware · My own project · 2026").
   - Turnero del CED "UNLP · CED · 2023"; reiBOT "UNLP · CEFI · 2023"; Cinema CEFI and Curso Inicial "UNLP · CEFI · 2022"; Centro de Estudiantes "UNLP · CEFI · 2023–2024"; Soporte técnico "UNLP · CEFAU · 2022–2024" (the same in English).
   - Restobar Friends "Gastronomía · Negocio familiar · 2014–2016" ("Food · Family business · 2014–2016"); Pyzza! "Gastronomía · Negocio propio · 2018–2022" ("Food · My own business · 2018–2022").
2. Each label is in its chapter's colour, and the label text names that chapter: Turnero del CED is now in UNLP, its label and the progress bar over it in the UNLP colour, and the panel still dark in the light theme. The dash between two years is an en dash.
3. The hero, the skills, the education and the contact panels show no label. The skills panel keeps "CON QUÉ TRABAJO" ("WHAT I WORK WITH") as its title, and a screen reader names the section by it; education is titled "La formación detrás de mi trabajo" ("The training behind my work") and contact "Hablemos". Over the education and contact panels the progress bar takes the theme accent.
4. Every project lead reads exactly as in the R34 table of `docs/spec.md`, in both languages (archnas and the fan controller each have their own). Read them as a recruiter would: each states what he owned, how hard or large the problem was and the outcome, in a senior, professional voice; nothing sounds childish, junior, hedged or casual ("intenté", "ayudé a", "appcita", "pequeño" appear nowhere, nor any diminutive). The facts of the old place and note lines are there: Turnero names the copy centre of the Centro de Estudiantes de Derecho (CED) and that it went to production; Tareas Hogar the AGPL-3.0 and the evidence-based design; Germinator the distributed edge architecture; reiBOT, Cinema CEFI (with the "Sala CEFI") and Curso Inicial spell out the CEFI; Restobar Friends names La Plata. Each union is spelled out once, in its own panel. The bdd-pipeline lead ends at "…lo prueban." ("…prove it."): it no longer lists the projects it drives, which now carry the built-with mark instead (Flow 29), and the personal finance app is named nowhere.
5. Fit risk: the R34 leads are about as long as the ones they replace, some longer (bdd-pipeline, archnas, Turnero, Cinema CEFI). At 360x640 and at 768x1024, in both languages, every lead shows whole and every project panel still fits one screen with nothing cut and no sideways scroll; check bdd-pipeline, archnas and the fan controller, Turnero del CED, Cinema CEFI, Curso Inicial and Mate, Tinta y Disparate first.

## Flow 25 — Mate, Tinta y Disparate panel
Open `reimon.dev/#disparate` in Spanish, then repeat in English. Sizes as in Flow 7.
1. At 1440x900: the panel sits after Tareas Hogar and before Germinator. The label reads "Software · Taller literario · 2026" ("Software · Writing workshop · 2026") in the Software colour; the title "Mate, Tinta y Disparate" is the same in English and ends with the 28px built-with mark of bdd-pipeline (Flow 29). The lead is the one of R34 ("Diseñé, construí y puse en producción el sitio del taller…").
2. Four bullets "Head: detail", the head in bold: "Autonomía total", "Publicación automática", "Acceso seguro", "Calidad verificable" ("93 escenarios BDD lo respaldan.", with no mention of bdd-pipeline); in English "Full autonomy", "Automatic publishing", "Secure access", "Verifiable quality".
3. The publish flow, four steps in a row: "Edita en /admin", "Commit", "GitHub Actions", "Publicado" ("Edit in /admin", "Commit", "GitHub Actions", "Live"). The chips: Astro, Decap CMS, Cloudflare Workers, GitHub Actions, TypeScript.
4. The live link reads "En producción · disparate.com.ar ↗" ("Live · disparate.com.ar ↗"); activating it opens https://disparate.com.ar/ in a new tab that cannot reach back to the portfolio (`window.opener` is null). It is the panel's only link; no repository is linked.
5. The figure: a capture of the live site on desktop in a browser window, and the phone version over its corner. Clicking either opens nothing. In the accessibility tree both images are absent or have an empty name.
6. Switch to the light theme: the panel stays dark.
7. Same as steps 1 to 6 at 1024x768, 1280x720, 1366x768 and 1920x1080.
8. At 768x1024: the figure goes on top and nothing drops: flow, chips and the four bullets whole show. Fit risk: this is the tightest tablet layout; check in both languages that the panel fits one screen with nothing cut.
9. At 390x844: the figure on top; the flow and the chips are not shown, and the bullets show only their heads; the live link shows.
10. At 360x640: as at 390x844, and the panel fits one screen in both languages (fit risk: the lead is long).
11. On the 844x390 landscape phone the flow and the chips show (the panel may scroll).
12. At every size of Flow 7, in both languages, the panel fits one screen with no sideways scroll, and every text has a contrast of at least 4.5 to 1.
13. In the accessibility tree at 360x640 and 390x844: the flow steps, the chips and the bullet details are there although not shown.
14. Print preview (as in Flow 9): the flow, the chips, the four bullets whole and both captures print.

## Flow 26 — Curso Inicial panel
Open `reimon.dev/#curso-inicial` in Spanish, then repeat in English. Sizes as in Flow 7.
1. At 1440x900: the label "UNLP · CEFI · 2022", the title "Curso Inicial 2022" ("Intro Course 2022") and the lead of R34 (16 comisiones / 16 groups). There is no old blurry screenshot, no rotation chips, no repository link and no note; the panel has no link at all.
2. The protagonist is the original app, not a rebuild or a modernized version: one crisp capture of its real page inside a window frame. In it you see the app as it was: the search "Comisiones M6A a M10A", the title "Curso Inicial 2022 (01/02 - 04/03) - UNLP Informática" and the whole month, from 1/2 to 4/3, with its presencial, Webex and theory icons. Zoom the browser to 200%: the capture stays sharp, with no blur or pixelation. There is no grid, week heading or class built by the page around or over the capture, no outlined Wednesday class and no heading "Comisión M7A" ("Group M7A").
3. Hover and Tab to the capture: it is a button with a visible focus ring. In the accessibility tree it is named "Ampliar captura: Horarios del Curso Inicial 2022: búsqueda de Comisiones M6A a M10A y el mes completo, del 1/2 al 4/3" ("Enlarge screenshot: Curso Inicial 2022 timetables: search for Groups M6A to M10A and the whole month, from 1 Feb to 4 Mar"), and its image is described with that same description.
4. Activate it: the viewer opens fitted (1x) with focus on ×, captioned with that description and the usage hint; zoom in with + or the wheel until the class cells of one week read clearly, drag around the month, then press Escape: the viewer closes and focus returns to the capture.
5. Three bullets "Head: detail": "Un buscador por comisión", "Alternancia automática", "Todo el ingreso en una página" (16 comisiones, 5 semanas). The chips Python, Flask, FullCalendar, JavaScript. A seal "Ingreso 2022" ("2022 intake") over the window's corner. Click the exact centre of the seal: the viewer stays closed and nothing else opens; the click does not reach the capture under it. Clicking the capture beside the seal still opens the viewer.
6. The panel stays dark in the light theme. Same as steps 1 to 5 at 1024x768, 1280x720, 1366x768 and 1920x1080.
7. At 768x1024: the capture goes on top and nothing drops: the capture, the chips and the bullets whole. Fit risk: the month capture over the copy; check in both languages that the panel fits one screen with nothing cut.
8. At 390x844: the capture on top, whole (the whole month, not cut to a week or a corner); the chips and the bullet details are not shown; the bullet heads show. Tap the capture: the viewer opens, a pinch zooms in, and closing it returns to the capture.
9. At 360x640: as at 390x844, and the panel fits one screen in both languages (fit risk).
10. On the 844x390 landscape phone the capture and the chips show (the panel may scroll).
11. At every size of Flow 7, in both languages, the panel fits one screen with no sideways scroll, and every text of the panel outside the capture has a contrast of at least 4.5 to 1.
12. In the accessibility tree at 360x640 and 390x844: the capture's description, the chips and the bullet details are there although the chips and details are not shown.
13. Print preview (as in Flow 9): the capture in its window frame, the chips and the bullets whole print.

## Flow 27 — Restobar Friends panel
Open `reimon.dev/#friends` in Spanish, then repeat in English. Sizes as in Flow 7.
1. At 1440x900: the photo is the protagonist, sharp and framed, beside the copy: the label "Gastronomía · Negocio familiar · 2014–2016" ("Food · Family business · 2014–2016"), the title, the lead of R34 and the chips "Servicio", "Cocina", "Barra", "Soporte técnico", "Música" ("Service", "Kitchen", "Bar", "Technical support", "Music"). The photo is not a background, there is no neon, and clicking it opens nothing; in the accessibility tree it has an empty name.
2. The panel stays dark in the light theme. Same at 1024x768, 1280x720, 1366x768 and 1920x1080.
3. Below 960px (768x1024, 390x844, 360x640) the photo goes on top; nothing drops at any size.
4. At every size of Flow 7, in both languages, the panel fits one screen with nothing cut and no sideways scroll (fit risk at 360x640 and 768x1024 with the photo on top), and every text has a contrast of at least 4.5 to 1.

## Flow 28 — Skills panel
Open `reimon.dev/#conocimientos` in Spanish, then repeat in English. Sizes as in Flow 7.
1. At 1440x900: no label; the title "Con qué trabajo" ("What I work with"). Two columns: on the left the title, the grid of programming-language logos (Python, JavaScript, TypeScript, Java, C++, HTML / CSS) and the spoken languages; on the right one row per field, each with the field's name and its tools.
2. Every tool is written in the accent colour, none bolder, larger or highlighted over the others. The tools sit three per row in fixed, aligned columns, and no tool name wraps onto two lines.
3. Same at 1024x768, 1280x720, 1366x768 and 1920x1080.
4. Below 960px the two columns stack; still three tools per row, aligned, with no name broken across lines; nothing drops.
5. Switch to the light theme: the panel lightens and every text, the tools included, has a contrast of at least 4.5 to 1.
6. At every size of Flow 7, in both languages, the panel fits one screen with nothing cut and no sideways scroll. Fit risk: at 360x640 and 768x1024 the stacked columns are the tallest; check them first in English, whose tool names are longer.

## Flow 29 — bdd-pipeline logo
Open the site in Spanish, then repeat in English. Sizes as in Flow 7, plus the 844x390 landscape phone.
1. At 1440x900, on the bdd-pipeline panel: the logo stands large above the title as its insignia, about 120px wide, with the label and the title "bdd-pipeline" unchanged under it. The lead ends at "…lo prueban." ("…prove it.") and names no project. In the accessibility tree the insignia is an image named "bdd-pipeline", in both languages.
2. On Tareas Hogar, Mate, Tinta y Disparate and Germinator: a 28px logo sits right after the title, on the title's line (on Mate, after "Disparate", inside its emphasised part). Hover it: the tooltip reads "Construido con bdd-pipeline" ("Built with bdd-pipeline"); in the accessibility tree it is an image with that same name. The Mate bullet "Calidad verificable" says only "93 escenarios BDD lo respaldan." ("93 BDD scenarios back it.").
3. On the hero: the quality seal, the same logo, at the bottom right of the panel, larger than the project marks (about 72px wide at 1440x900) with a soft drop shadow, and the same tooltip and name. Contacto carries no mark at all, in either theme. No other panel (Turnero del CED, archnas and the fan controller, reiBOT, Cinema CEFI, Curso Inicial, Centro de Estudiantes, FAU, Restobar Friends, Pyzza!, skills, education, contact) carries a mark.
4. The seal sits clear of the hero's content. At 1280x720 and on the 844x390 landscape phone, in both languages and both themes, measure in DevTools the seal's box and the boxes of the name, "Asesor Informático", the subtitle, the three facts and the buttons "Descargar CV", "Ver proyectos" and "Contactame" ("See projects", "Get in touch"). The seal's box overlaps none of them, not even by 1px. Repeat by eye at every size of Flow 7. At no size does the seal make the hero taller than the screen or add a sideways scroll.
5. Click and Tab across every logo: none is a link, none opens the viewer, and focus never lands on one.
6. Plates in the dark theme: every logo (the insignia, the three project marks and the hero's seal) shows the light plate (a near-white plate with a dark navy BDD and a green light).
7. Activate the theme toggle: the hero turns light and its seal swaps to the dark plate (a dark navy plate with a white BDD and a green light) at once, with no reload and no flash of the other plate; the insignia and the three project marks keep the light plate, because their panels stay dark. Toggle back: the seal returns to the light plate.
8. Visual check of contrast, in both themes: zoom the browser to 200% and look at each logo against its own background. The plate's edge stands out from the panel around it and the BDD letters and the green light read clearly on the plate, on every project panel's dark palette (Tareas Hogar, Mate, Tinta y Disparate and Germinator each have their own) and on the hero, dark and light. No logo shows a light plate on a light background or a dark plate on a dark one.
9. Visual check of legibility at the smallest rendered size: measure each logo in DevTools (the rendered box, not the file). At 360x640 and 390x844 the marks are 28px, the insignia 72px and the seal 56px. At 768x1024 and above, and on the 844x390 landscape phone, the insignia is 120px, the marks 28px and the seal 72px. At a 600px wide window the seal is 56px; at 601px it is 72px. No logo renders under 16px at any size of Flow 7 or on the landscape phone. Take a screenshot of the 28px marks at 360x640 at 1x device pixel ratio and look at it at 100%: the plate, the letters BDD and the green light are each recognizable, not a blur or a blob, in both themes.
10. At every size of Flow 7, in both languages, the insignia, the three project marks and the seal show (none drops) and every panel still fits one screen with nothing cut and no sideways scroll. Fit risk: the 72px insignia on the 360x640 phone over the bdd-pipeline panel, and the mark on the longest titles (Mate, Tinta y Disparate in English at 360x640): the title may wrap, but the mark stays on the title's last line and is not cut. On the landscape phone the bdd-pipeline panel may scroll.
11. In the accessibility tree at 360x640, 390x844, 768x1024 and 1440x900: the insignia is read as "bdd-pipeline" and each mark, the seal included, as "Construido con bdd-pipeline" ("Built with bdd-pipeline").
12. Print preview (as in Flow 9), from the dark theme and again from the light theme: the insignia, the three project marks and the seal print, every one with the dark plate, on the light printed page; the seal prints without its shadow, and Contacto prints no mark.
13. In the Network pane, the logos load from `assets/site/bdd-logo.svg` and `assets/site/bdd-logo-light.svg` on the site itself; no request leaves the site.
