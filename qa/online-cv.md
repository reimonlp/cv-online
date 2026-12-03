# QA — online CV

Manual flows through the browser only. No network inspection is required except in Flow 7.

## Flow 1 — First visit
1. Open the site with a clean browser profile.
2. The page is in Spanish: headings, role subtitle, labels and section names are Spanish.
3. All sections (profile, featured projects, experience, categorized skills, other projects, leadership, education, complementary training, languages) are immediately visible and scannable with zero collapse buttons.

## Flow 2 — Language toggle
1. Activate the language toggle in the hero header.
2. Every visible string is in English, including role subtitle, section names, skill categories and button labels.
3. The sections appear in the same order as in Spanish.
4. Reload: the page is still in English.
5. Toggle back: the page is in Spanish and stays Spanish after a reload.

## Flow 3 — Theme toggle & Scannable structure
1. Featured projects appear as rich cards with technology chips and inline public repository links.
2. Technical skills are grouped in 6 category cards.
3. Activate the theme toggle: the page switches cleanly from layered dark mode to light mode and persists across reload.

## Flow 4 — Keyboard & Quick-jump navigation
1. Press Tab repeatedly from the top of the page; the language toggle, theme toggle, CV download link, contact links and quick-jump navigation pills receive focus in reading order.
2. A focused control shows a visible focus ring.
3. Press Enter or Space on the language or theme toggle; the state switches without a pointer.

## Flow 5 — Contact and links
1. The contact block shows only `contacto@reimon.dev` and `github.com/reimonlp`.
2. No phone number appears anywhere on the page.
3. The only public org/repo links (`[data-role="public-link"]`) are `github.com/neurohogar` (in the profile Neurohogar pill), `github.com/neurohogar/tareas-hogar` (inside the Tareas Hogar card) and `github.com/reimonlp/mate-tinta-disparate` (inside its card).
4. No link to `github.com/reimonlp/reibot` or `indoor.reimon.dev` exists.
5. The words "licenciado", any marital status and any health information are absent.

## Flow 6 — Browser print
1. The header shows a "Descargar CV (PDF A4)" link pointing to `cv.pdf` with the `download` attribute; activating it saves the printable CV built from `cv.html`.
2. Open the browser print preview with Ctrl+P for the on-screen portfolio.
3. Every section remains visible and expanded.
4. Language toggle, theme toggle, CV download link and quick-jump nav are hidden in the preview.
5. The paper size is A4 portrait with a light background and black/dark ink.

## Flow 7 — Static delivery
1. Run `npm run build`.
2. `dist/` contains the HTML, CSS and JavaScript of the site, with no backend files.
3. `dist/CNAME` contains `reimon.dev`.
4. `dist/cv.pdf` and `dist/cv.html` are byte-identical to the root CV files, so the site distributes the printable CV rather than a print of its own content.
5. Opening `dist/index.html` from disk shows the full portfolio with working toggles and zero network requests.

## Flow 8 — Real project captures
1. Mobile comes first: Germinator shows its live environment dashboard and plant management in mobile captures; Tareas Hogar shows the pending list and task editor in mobile captures.
2. Desktop is also represented: Germinator shows the 27-cell tray desktop view and the NAS fan controller shows its 3D board render.
3. Each frame is labelled "MÓVIL"/"MOBILE" or "DESKTOP", with a translated caption ("CAPTURA REAL" / "REAL CAPTURE") and descriptive alt text in the active language.
4. Images load lazily from local `assets/shots/` files; no third-party host is contacted.

## Flow 9 — Contrast
1. In Spanish and English, and in both dark and light themes, primary text meets WCAG AAA (7:1) and secondary text exceeds 4.5:1.
