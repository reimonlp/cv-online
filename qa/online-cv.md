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
1. Press Tab repeatedly from the top of the page; the language toggle, theme toggle, print button, contact links and quick-jump navigation pills receive focus in reading order.
2. A focused control shows a visible focus ring.
3. Press Enter or Space on the language or theme toggle; the state switches without a pointer.

## Flow 5 — Contact and links
1. The contact block shows only `contacto@reimon.dev` and `github.com/reimonlp`.
2. No phone number appears anywhere on the page.
3. The only public org/repo links (`[data-role="public-link"]`) are `github.com/neurohogar` (in the profile Neurohogar pill), `github.com/neurohogar/tareas-hogar` (inside the Tareas Hogar card) and `github.com/reimonlp/mate-tinta-disparate` (inside its card).
4. No link to `github.com/reimonlp/reibot` or `indoor.reimon.dev` exists.
5. The words "licenciado", any marital status and any health information are absent.

## Flow 6 — Print
1. Open the print preview (or click the Print / PDF A4 button).
2. Every section remains visible and expanded.
3. Language toggle, theme toggle, print button and quick-jump nav are hidden in the preview.
4. The paper size is A4 portrait with a light background and black/dark ink.

## Flow 7 — Static delivery
1. Run `npm run build`.
2. `dist/` contains the HTML, CSS and JavaScript of the site, with no backend files.
3. `dist/CNAME` contains `reimon.dev`.
4. Opening `dist/index.html` from disk shows the full portfolio with working toggles and zero network requests.

## Flow 8 — Contrast
1. In Spanish and English, and in both dark and light themes, primary text meets WCAG AAA (7:1) and secondary text exceeds 4.5:1.
