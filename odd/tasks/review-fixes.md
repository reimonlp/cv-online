# review-fixes

What the user picked from the read-only UI/UX review of 2026-12-25 (site at `51d4dac`).
Branches: `fix/review-fixes` (T1), `feat/review-fixes-flow` (T2, the sample), `feat/cv-en` (T3), `feat/review-visuals` (T4). T1, T3 and T4 reached master by fast-forward and are live since 2026-12-26; the four branches are deleted (L9).
Tests: `npm test`, `npm run fit`, `npm run qa` (on a loopback-only network on this machine).

## Specs

- **S1** The CV downloads with a name of its own, `Ramon-Ligorria-CV.pdf`, from the hero and from the contact panel. The address stays `cv.pdf` with its version.
- **S2** No title parts a word at its hyphen and no text parts a name that goes on with a capital or a number (narrowed, see L4 and L5): seen in "From the line-up to the podium" (1440, 1280, 390 and 360), "The team edits the line-up, the site updates itself" (820, 390, 360) "(AGPL-3.0)" in the Tareas Hogar panel (390, 360) and "Wi-Fi" in the Germinator panel (360, English). The text stays as written, so it is copied and found as one word.
- **S3** The English site downloads an English CV, `cv-en.pdf`, whose text the user approved (L7). It says what the Spanish one says, with the same entries, figures, links and technologies. The NAS entry of both names Jellyfin and Nginx Proxy Manager, and no other program.
- **S4** Four visual changes, first as a sample, which the user approved (L7):
  - the shadows of phones, windows and photos stay behind the neighbouring text: "Clima · en vivo" in the Germinator panel reads at 2.56 to 1 at 1440x900, 3.21 at 820x1180 and 4.23 at 390x844, and R11 asks for 4.5; the same shadow dims, above 4.5, texts of the FAU and the Mate, Tinta y Disparate panels;
  - the title of Mate, Tinta y Disparate is drawn in Playfair Display, the serif of that site's own logo, hosted by the site (R8, R13); until now the page asked for it without hosting it, so each system drew another serif;
  - the six programming languages show their names on phones (R39 says nothing drops there; R24 does not list it);
  - the six captures that enlarge show a mark that says so, at every size.

## Tasks

- [x] **T1** (S1, S2) inline: rule, tests, browser flow, fix. Observed on 2026-12-25: `npm test` exit 0 (374 unit, acceptance, hardening, CV and dist checks), `npm run fit` 176 OK, `npm run qa` exit 0 with its 50 flows; Flow 50 fails against the older rule ("Wi-Fi" at 360x640).
- [x] **T2** (S4) inline: the sample and its before and after, then stop for the approval. Approved on 2026-12-26 with Mate's title in Playfair Display (L7).
- [x] **T3** (S3) inline: the English CV as HTML and PDF, for the user's review (approved, L7), then its links, build and checks. Observed on 2026-12-26: the tests red before the code; `npm test` exit 0 (381 unit, acceptance, hardening, CV and dist checks); browser flows 1, 10, 11, 19, 44 and 45 OK; the Spanish PDF differs from the former one only in the NAS entry, compared page by page. The full QA runs once, with T4.
- [x] **T4** (S4) inline: the approved sample as rules, scenarios and code, one commit for each change (L8). Observed on 2026-12-26: every new check red before its code; `npm test` exit 0 (383 unit, 3141 acceptance and hardening, CV and dist checks), `npm run fit` exit 0, `npm run qa` exit 0 (50 flows), with T3 in it; the captures of the changed panels looked at on desktop and phone.

## Log

- **L1** (2026-12-25) The user, verbatim: `/flawless-ui-ux review`. Then, on the three numbered questions of the report, verbatim: "1 si / 2 si / 3 no, no quiero usarlo". The questions, verbatim: "¿Arranco con el nombre del CV, el aviso «(Spanish)» y los guiones? No necesitan muestra. Después armaría una muestra con sombras, tipografía de Mate, nombres de lenguajes y marca de ampliar, para que la apruebes."; "¿Preparo el CV en inglés para que lo revises?"; the third offered one more contact link: none is added.
- **L2** (2026-12-25) Open, reported and not picked: the kiosk photo of the Turnero panel hides its six queues from 960px; captures of the project pages do not enlarge (R17, R49, R58); on the bdd-pipeline page the filled button is GitHub (R48); the hero does not show the address behind "Contactame" (R62); the education cards state unfinished studies only in small text; the order of the projects; a way to reach skills and contact from the first screens; Pyzza!'s crop on phones leaves out cost and price (R27); and the small points of copy and spacing.
- **L3** (2026-12-25) "(Spanish)" on the hero's CV button does not fit phones: measured in English, the three buttons need 370px and have 316 at 360 wide and 346 at 390, and R62 keeps them on one row. The English CV (S3) makes the notice unnecessary, so it is made first and the notice is left out.
- **L4** (2026-12-25) The first version of S2 held every word with a hyphen in an element. Flows 15, 23 and 37 failed: the accessibility tree got "Ethernet cabling and network " and "tidy-up" as two texts, and some screen readers (VoiceOver on phones) stop at each. S2 now covers titles, five of them, and the names with a number ("AGPL-3.0", "ESP32-C3", "HMAC-SHA256", "SHA-256"); the other words of a text break at their hyphen, as in print. The flows were right and did not change.
- **L5** (2026-12-25) With L4's rule the English Germinator panel still cut "Wi-/Fi" at 360x640. A name now is a word that goes on with a capital or a number after its hyphen, which takes in "Wi-Fi" and leaves out "KiCad-designed", "AI-assisted" and "offline-first".
- **L6** (2026-12-25) What the sample decides, for the user to approve on `feat/review-fixes-flow`:
  - shadows: a panel paints its words over its figures, with `z-index` alone on the grid items, because `position` on a copy would move the BDD badge placed by its panel;
  - Mate's title: Space Grotesk, like every other title (R13). It adds no file and does not repeat the logo that the window beside it already shows. The other option is Playfair Display, hosted as an exception: two more font files, whose download needs the user's permission;
  - languages on phones: a 24px logo with its name beside it, in the same three columns as the tools under them; nothing changes from 720px up;
  - the mark: a dark circle with two arrows on the lower left corner of the frame, part of the button that opens the viewer, taking the panel's accent on hover and focus. On a phone's frame it hangs further out, clear of the first tab's name.
  T4 will touch R11, R13, R17, R24, R27, R35, R39 and R43 with their scenarios, tests and flows.
- **L7** (2026-12-26) The user, verbatim: "1 quiero playfair, te doy permiso / 2 si / 3 si / 4 no". The questions: "¿Aprobás la muestra con Space Grotesk? Si preferís Playfair, necesito tu permiso para bajar dos archivos de Google Fonts."; "¿Está bien el texto del CV en inglés? Con tu OK, el sitio en inglés pasa a descargar ese."; the third, whether the NAS entry of both CVs drops two of its programs; "¿Hago push de los arreglos?". So the sample is approved with Playfair Display, and only its two font files may be downloaded; the English CV is linked; the NAS entry loses the two programs; nothing is pushed.
- **L8** (2026-12-26) What T4 settled on the way from the sample to the code:
  - shadows: Flow 8 now measures every text of the panels and of the project pages as it is painted. It found three shortfalls the sample had left: the gold of Mate's title over the light of its ground (2.9 to 1), a word of Germinator's lead over the traces of its board, and the red words of reiBOT's page over its rings on phones. The light of Mate's ground moved behind its window, the board is quieter under the copy from 960px and the rings fade before the words;
  - the mark: its accent is the panel's own, it changes at once, with no fade, and its strokes take the text colour, which high contrast modes keep;
  - languages: one rule holds the columns of the logos and of the tools, so they stay aligned on short phones too;
  - Mate's title: it takes the two lines of the logo at every size; the picture of the sample showed three on phones. The two files hold only its letters, about 2 KB each.
- **L9** (2026-12-26) The user, verbatim: "si", to the two questions of the final report: "¿Hago push de los 10 commits? Eso publica todo en reimon.dev."; "¿Borro la copia de trabajo de la muestra y las cuatro ramas de estos arreglos? La de la muestra no está en `master`, pero todo lo que aprobaste sí." Pushed `d2799ca..6190d64`; CI run 51966745552 green, with its deploy. The live site serves the tested build: 75 of 75 pages, styles, modules, fonts and CVs, byte by byte. The sample worktree and the four branches are deleted; the sample was `2eec92c`.
