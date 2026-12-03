# QA — online CV

Manual flows through the browser only. No network inspection is required except in Flow 7.

## Flow 1 — First visit
1. Open the site with a clean browser profile.
2. The page is in Spanish: headings, labels and section names are Spanish.
3. Header and profile are visible; every other section shows only its heading and a collapse control.

## Flow 2 — Language toggle
1. Activate the language toggle in the header.
2. Every visible string is in English, including section names and control labels.
3. The sections appear in the same order as in Spanish.
4. Reload: the page is still in English.
5. Toggle back: the page is in Spanish and stays Spanish after a reload.

## Flow 3 — Expand and collapse
1. Expand **Proyectos destacados** with a click; its content appears under the heading.
2. Collapse it; the content disappears and the heading remains.
3. Repeat with every other collapsible section.
4. Header and profile never show a collapse control.

## Flow 4 — Keyboard
1. Press Tab repeatedly from the top of the page; the language toggle and every collapse control receive focus in reading order.
2. A focused control shows a visible focus ring.
3. Press Enter or Space on a collapse control; the section changes state without a pointer.

## Flow 5 — Contact and links
1. The contact block shows only contact@reimon.dev and github.com/reimonlp.
2. No phone number appears anywhere on the page.
3. The only external links are github.com/neurohogar/tareas-hogar and github.com/reimonlp/mate-tinta-disparate.
4. No link to github.com/reimonlp/reibot or indoor.reimon.dev exists.
5. The words "licenciado", any marital status and any health information are absent.

## Flow 6 — Print
1. With several sections collapsed, open the print preview.
2. Every section is expanded in the preview.
3. No toggle or collapse control is visible in the preview.
4. The paper size is A4 portrait and all content fits the page.

## Flow 7 — Static delivery
1. Run `npm run build`.
2. `dist/` contains the HTML, CSS and JavaScript of the site, with no backend files.
3. `dist/CNAME` contains `reimon.dev`.
4. Opening `dist/index.html` from disk shows the full portfolio with working language and collapse controls, with no network requests.

## Flow 8 — Contrast
1. In Spanish and in English, body text and headings are clearly legible against the background.
2. A contrast check reports at least 4.5 to 1 for every text/background pair.

## Flow 9 — Visual design
1. The screen background is dark, with a green and cyan accent.
2. Technical data (skills, dates, technologies) uses a monospace face; the remaining text uses a sans-serif face.
3. The header stays fixed at the top while scrolling and shows the name, the role and the language toggle.
4. Below it the sections are a single-column accordion.
5. The print preview uses a light background and black text regardless of the dark screen theme.
