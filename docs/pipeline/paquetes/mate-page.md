# mate-page

Mate, Tinta y Disparate (`#disparate`) gets a project page, the eleventh, at `disparate/`. Its design comes from its content and does not follow the structure of the others: the page is one of the workshop's meetings, with its five moments, and everything made hangs from a clothesline.

The implementation is the approved design gate sample, the last two commits of branch `feat/mate-page-flow` (`6e17e35` and the one after it; worktree `../cv-worktrees/mate-page`), not on master: read it there. It is merged into the roles' branch after the scenarios are approved and before core (`docs/pipeline/design-gate.md` step 6). Its texts are in `src/core/page-disparate.mjs`, its behaviour in `src/ui/draft.mjs`, its layout in `disparateLayout` of `src/ui/project.mjs` and its styles in the block "Mate, Tinta y Disparate" of `src/ui/project.css`.

The task it belongs to: `odd/tasks/mate-page.md`.

## Specs

- **S1** (R64, D1, D2, D6, D18, D23): «**R64** The Mate, Tinta y Disparate project page, at `reimon.dev/es/disparate/` and `reimon.dev/en/disparate/` (R18), does not follow the structure of the others: it is one of the workshop's meetings, moment by moment, and what was made hangs from clotheslines, as the workshop does with what is written there. It shows the workshop's identity, printed pieces and site as the author's work. It follows R48's rules for every project page (content as data, language, name, top bar, contact, no horizontal scroll at R48's sizes), with R10 and R11, and R8's static build; its facts are the project's own, so R6 and the CV's list of technologies do not limit them, and the CV does not change. Its content has five moments and a colophon in place of R48's sections: no section name lines and no figures. No text, title, description or image alternative of the page names a person, and it names no endpoint (R47): `src/content/dudas/duracion.md` is a file's path. The workshop's repository is not linked.»
- **S2** (R64 Mate title and description, D5, D20): «**Mate title and description**: "Mate, Tinta y Disparate — reimon.dev" in both languages; "Mate, Tinta y Disparate: la identidad, los impresos y el sitio de un taller de lectura y escritura, que su coordinadora edita sin tocar código." / "Mate, Tinta y Disparate: the identity, the printed pieces and the site of a reading and writing workshop, edited by its coordinator without touching code." Its share cards are `assets/og/disparate.jpg` and `assets/og/en/disparate.jpg` (R16, §6).»
- **S3** (R64 Mate back link, D6): «**Mate back link**: "← Volver al portfolio" / "← Back to the portfolio", to `../#disparate`, in the top bar with the language toggle.»
- **S4** (R64 Mate look, D4, D7, D8, D13): «**Mate look**: the one light page of the site (R20), in the closed palette of the workshop's style guide, which the page shows: cream #F0EBD8 (and its darker shade #E8E0C8), mate green #2D4A2D and mustard #C9922A, with shades of them and white where one writes. The top bar is mate green, and so are the first moment, the fourth and the contact, these three with the rings of the workshop's site; the third moment is on the darker cream; the rest is on the cream. Playfair Display (upright and italic) says, DM Sans explains, and the repository's file, commit message and path and the hexadecimal codes are in JetBrains Mono (R8, R13). The ropes, the pegs and the rings are decoration, hidden from assistive technology.»
- **S5** (R64 Order, D9): «**Order**: the five moments, the colophon and the contact. Each moment opens on its mark: "Momento 1 · Apertura" / "Moment 1 · Opening", "Momento 2 · Lectura en voz alta" / "Moment 2 · Reading aloud", "Momento 3 · Desarme y debate" / "Moment 3 · Taking it apart", "Momento 4 · Producción" / "Moment 4 · Production" and "Momento 5 · Tendal" / "Moment 5 · Clothesline".»
- **S6** (R64 Moment 1, opening, D5, D9): «**Moment 1, opening**: across the screen, on one rope, hang the flyer, the window of the live site (header `disparate.com.ar`, R43) and a card. Under them: the mark; the panel's label, "Software · Taller literario · 2026" / "Software · Writing workshop · 2026" (R31), in one colour ("Software" does not take the chapter colour of R4, which is not in the palette); the title `h1` "Mate, Tinta y Disparate", not translated, with "y Disparate" in italic, in a lighter mustard, on a line of its own; the pitch "Los encuentros de este taller de lectura y escritura tienen cinco momentos y terminan en un tendal: lo que se produjo, colgado y a la vista. Esta página es un encuentro más, con lo que hice yo: la identidad, los impresos y el sitio." / "The meetings of this reading and writing workshop have five moments and end at a clothesline: whatever was made, hung up in plain sight. This page is one more meeting, with what I made: the identity, the printed pieces and the site."; and three buttons, "Hablemos" / "Let's talk" (to `#contacto` of the page), "Visitar disparate.com.ar ↗" / "Visit disparate.com.ar ↗" (the panel's live link, R35) and "Colgar algo tuyo ↓" / "Hang something of yours ↓" (to the fourth moment).»
- **S7** (R64 Moment 2, reading aloud, D5, D9): «**Moment 2, reading aloud**: heading "Primero, la voz" / "First, the voice"; lead "La guía de estilo dice cómo habla el taller antes de decir de qué color. Un ejemplo de lo que no se escribe, y de lo que sí:" / "The style guide says how the workshop speaks before it says in what colour. One example of what it never writes, and of what it does:"; the sentence it never writes, struck through, "Un espacio mágico para despertar el escritor que llevás dentro." / "A magical space to awaken the writer inside you."; and the one it does, the largest text of the moment, "No hace falta saber de literatura. Hace falta tener ganas." / "You don’t need to know about literature. You need to feel like it." Then the workshop's logo and "La paleta es cerrada: tres colores y dos letras. Esta página también la cumple." / "The palette is closed: three colours and two typefaces. This page keeps to it too.", over three colours, each a drop with its name, code and use: "Crema" / "Cream", #F0EBD8, "el papel" / "the paper"; "Verde mate" / "Mate green", #2D4A2D, "la voz" / "the voice"; "Mostaza" / "Mustard", #C9922A, "la tinta que salpica" / "the ink that splashes"; and the two typefaces, "Playfair Display" "para decir" / "to say it" and "DM Sans" "para explicar" / "to explain it".»
- **S8** (R64 Moment 3, taking it apart, D9, D18): «**Moment 3, taking it apart**: heading "Lo que taché" / "What I crossed out"; lead "En el taller nadie corrige con lápiz rojo. En mi código, sí. La primera versión andaba, pero pedía un servidor siempre encendido, así que la reescribí:" / "At the workshop nobody corrects with a red pencil. In my code, I do. The first version worked, but it needed a server that was always on, so I rewrote it:". Then the architecture as one corrected paragraph of four sentences, each struck part (`del`) followed by what replaced it (`ins`):

    | Sentence | Struck | Replaced by |
    | --- | --- | --- |
    | "El sitio vive en" / "The site lives on" | "un servidor con Docker" / "a server with Docker" | "GitHub Pages." |
    | "Se edita desde" / "It is edited from" | "un panel hecho a mano" / "a hand-made panel" | "Decap CMS." |
    | "Se entra con" / "You sign in with" | "usuario, clave y JWT" / "a user, a password and a JWT" | "la cuenta de GitHub." / "a GitHub account." |
    | "Y cada cambio lo publica" / "And each change goes live through" | "una cola y un webhook" / "a queue and a webhook" | "un commit." / "a commit." |

    Under it, the tally of that commit, "Fue un solo commit: 126 líneas nuevas, 1.766 borradas." / "It was a single commit: 126 lines added, 1,766 deleted." (a past commit, a figure that does not age), and a postscript, "P. D." / "P.S.": "Quedó una sola pieza de servidor. Para dejar entrar, GitHub pide un secreto, y un secreto no puede vivir en el navegador. Lo guarda un Cloudflare Worker que hace ese intercambio y nada más: comprueba que quien vuelve es quien salió, con un código que vence a los diez minutos." / "One piece of server was left. To let someone in, GitHub asks for a secret, and a secret cannot live in the browser. A Cloudflare Worker keeps it, makes that one exchange and nothing else: it checks that whoever comes back is whoever left, with a code that expires in ten minutes."»
- **S9** (R64 Moment 4, production, D9, D10): «**Moment 4, production**: heading "Ahora escribí vos" / "Now you write"; lead "Así publica la coordinadora: escribe, y listo. Cambiá la respuesta y mirá los otros dos papeles. Es el mismo texto: como lo guarda el repositorio y como lo lee quien entra al sitio." / "This is how the coordinator publishes: she writes, and that’s it. Change the answer and watch the other two sheets. It is the same text: as the repository keeps it, and as whoever visits the site reads it.". Three sheets, in this order, on a rope, about one question, "¿Cuánto dura cada encuentro?" / "How long is each meeting?", whose former answer is "Dos horas reloj. Apertura, lectura, debate, producción y tendal." / "Two hours by the clock. Opening, reading, debate, production and clothesline.":

    - "En el panel" / "In the panel": "Editar duda" / "Edit question", the question under "Pregunta" / "Question", and a text field with the answer, which the visitor can change, under "Respuesta" / "Answer" and the hint "Escribí acá" / "Write here".
    - "En el repositorio" / "In the repository": the commit message `CMS: editar Duda "duracion"` and the path `src/content/dudas/duracion.md`, both the same in both languages, and the file: a line `---`, "pregunta: " with the question of the page's language, `orden: 4`, a line `---` and the answer.
    - "En el sitio" / "On the site": the question and the answer.

    Under the sheets: "En el sitio real, GitHub Actions compila y publica solo. Acá, lo que escribas no sale de tu navegador." / "On the real site, GitHub Actions builds and publishes on its own. Here, what you write never leaves your browser."»
- **S10** (R64 Live answer, D10): «**Live answer**: as the visitor types, the file shows the former answer struck, marked "-", and the new one highlighted, marked "+", and the site's sheet and the visitor's piece on the clothesline show the new one. The field takes at most 140 characters. Line breaks and runs of spaces become one space and the ends are trimmed: "  Tres   horas,", Enter and "con mate.  " show "Tres horas, con mate.". A field left empty, or with only spaces and line breaks, or with the former answer, shows the former answer with no mark and nothing struck. What is typed is shown as text, never read as HTML: "<b>Hola</b>" shows those characters. It is neither stored nor sent anywhere: after a reload, a change of language, or leaving the page and coming back (Back included), the field and the other three places hold the former answer. There is no live region, so screen readers are not interrupted while the visitor types.»
- **S11** (R64 Moment 5, clothesline, D9, D12): «**Moment 5, clothesline**: heading "Efímero, visible, colectivo" / "Ephemeral, visible, collective"; lead "Así define el taller a su tendal. Acá cuelgan un dibujo, un fanzine a medio hacer, las placas de Instagram y lo que acabás de escribir, que se va cuando cierres la página." / "That is how the workshop defines its clothesline. Here hang a drawing, a half-made fanzine, the Instagram cards and what you just wrote, which will be gone when you close the page.". On the line, in this order: the visitor's piece, "Lo tuyo" / "Yours" with the answer; the drawing; the card "No entiendo nada"; the fanzine; the card "La corrección gramatical"; and the card "No hay respuesta correcta". The line is a strip from one side of the screen to the other that slides sideways inside the page where its pieces do not fit: a region named "El tendal, se desliza hacia los costados" / "The clothesline, scrolls sideways", reached with Tab and moved with the arrow keys. The page itself never scrolls sideways, and the check of that (R48, `npm run fit`) measures the strip, not what slides inside it.»
- **S12** (R64 Pieces, D3, D19): «**Pieces**: they are the workshop's as they were published, in Spanish in both languages (the flyer keeps the days and places it was printed with), still images that are not enlarged (R17), each described with its words in the page's language:

    | Piece | Spanish | English |
    | --- | --- | --- |
    | Window of the live site | "El sitio en vivo: el logo del mate, el nombre en crema y mostaza sobre verde y la presentación de la coordinadora" | "The live site: the mate logo, the name in cream and mustard on green, and the coordinator’s introduction" |
    | Flyer | "Panfleto en blanco y negro: «Vení a probar, vení a inventar, vení a desordenar», con el logo como sello y un código QR" | "Black and white flyer: “Come and try, come and invent, come and make a mess”, with the logo as a stamp and a QR code" |
    | Card of the first screen | "Placa de Instagram: «No venimos a escribir bien. Venimos a animarnos.»" | "Instagram card: “We don’t come to write well. We come to dare.”" |
    | Logo | "Logo de Mate, Tinta y Disparate: un mate verde cuya bombilla es la letra I de TINTA, escrita en gotas mostaza" | "Mate, Tinta y Disparate logo: a green mate gourd whose straw is the letter I of TINTA (“ink”), written in mustard drops" |
    | Drawing | "Dibujo con marcadores de un árbol de círculos de colores y un sol, con un texto a mano: «Es una tarde gris, pero pinté un árbol de colores y salió el sol para alumbrar esta bella reunión, con sonidos de colores»" | "Marker drawing of a tree of coloured circles and a sun, with a handwritten text: “It is a grey afternoon, but I painted a tree of colours and the sun came out to light up this lovely gathering, with sounds of colours”" |
    | Card "No entiendo nada" | "Placa de Instagram: «No entiendo nada pero me gustó. Eso también es una respuesta lectora.»" | "Instagram card: “I don’t get any of it, but I liked it. That is a reader’s answer too.”" |
    | Fanzine | "Manos con un marcador negro sobre la tapa de un fanzine de papel doblado" | "Hands holding a black marker over the cover of a folded paper fanzine" |
    | Card "La corrección gramatical" | "Placa de Instagram: «La corrección gramatical punitiva mata más escritores que la hoja en blanco.»" | "Instagram card: “Punitive grammar correction kills more writers than the blank page.”" |
    | Card "No hay respuesta correcta" | "Placa de Instagram: «No hay respuesta correcta. Hay muchas lecturas.»" | "Instagram card: “There is no right answer. There are many readings.”" |»
- **S13** (R64 Colophon, D9, D17): «**Colophon**: "Colofón" / "Colophon": "Compuesto en Playfair Display y DM Sans. Los panfletos salen de a cuatro por hoja A4, con línea de corte. El sitio, el panel y el Worker tienen cada regla escrita en Gherkin, y el código pasa por pruebas de propiedades y de mutación." / "Set in Playfair Display and DM Sans. The flyers print four to an A4 sheet, with cutting lines. The site, the panel and the Worker have every rule written in Gherkin, and the code goes through property and mutation tests."; in one line, "Astro · TypeScript · Decap CMS · Cloudflare Workers · GitHub Actions · GitHub Pages · Vitest · fast-check · Playwright"; and the link "Ver cómo funciona bdd-pipeline →" / "See how bdd-pipeline works →" to `../bdd-pipeline/`.»
- **S14** (R64 Mate contact, D6, D9): «**Mate contact** (`#contacto` of the page): "¿Tenés algo para colgar?" / "Got something to hang up?", "Puedo hacer la identidad, el sitio y la manera de que lo mantengas sin depender de mí." / "I can make the identity, the site and the way for you to keep it going without depending on me.", and two buttons, contacto@reimon.dev as a `mailto:` link and "Volver al portfolio" / "Back to the portfolio" to `../#disparate`. No phone number appears (R3).»
- **S15** (R64 Mate links, D18): «**Mate links**: besides the language toggle, seven anchors: the back link and the contact's "Volver al portfolio", the jumps to `#contacto` and to the fourth moment, the live site (a public link, R5, in a new tab without access to the opener), `../bdd-pipeline/` and the `mailto:`.»
- **S16** (R64 Mate sizes, D13): «**Mate sizes**: from 720px wide the first screen hangs the flyer, the window and the card; below it two pieces, the window and the flyer, and the card drops from view only, its description still read (R25). From 960px the three sheets hang side by side from one rope; below it one under the other, each from its own stretch of rope. Nothing else drops.»
- **S17** (R64 Motion, D14): «**Motion**: a hung piece or sheet sways once under the pointer; with reduced motion nothing moves (R21).»
- **S18** (R64 Without scripts, D11): «**Without scripts**: the three sheets and the clothesline show the former answer, typing in the field changes nothing else, and everything else is as with scripts.»
- **S19** (R64 Mate shared names, D16): «**Mate shared names** (R59): the window of the live site, the title and the label; everything else crosses with the fade.»
- **S20** (§1, D17): «for eleven of its projects, a scrolling detail page of its own (R48 to R57, R64).»
- **S21** (§2 Project page, D17): «Each of the eleven (bdd-pipeline, Germinator, reiBOT, Curso Inicial, Cinema CEFI, Pyzza!, Centro de Estudiantes, Turnero del CED, Tareas Hogar, Menú and Mate, Tinta y Disparate) has a layout of its own (R61, R49, R52, R53, R54, R55, R56, R51, R50, R57, R64) and travels to and from its panel with a view transition (R59).»
- **S22** (§3, D15): «its lead, the button that leads to its detail page, its live link, the publish flow and the desktop window of the site; the rules are R35, R43 and R58»
- **S23** (R5, D17): «Cinema CEFI, Pyzza!, Centro de Estudiantes and Mate, Tinta y Disparate panels to their detail pages (R48, R49, R50, R57, R51, R52, R53, R54, R55, R56, R64) lead inside the site and do not count among them»
- **S24** (R8, D4, D8): «The project page `disparate/` (R64), and no other page, loads Playfair Display, upright and italic, and DM Sans: three self-hosted files in `assets/fonts/` (SIL Open Font License). The panel keeps its own subset of Playfair Display.»
- **S25** (R13, D7, D8): «One page is neither dark nor set like the rest, `disparate/` (R64): it is light, in the workshop's own colours, with its headings in Playfair Display and its running text in DM Sans (R8); the repository's file, its commit message and path and the hexadecimal codes stay in JetBrains Mono.»
- **S26** (R16, D17, D20): «Every page the build prerenders, the portfolio and the eleven project pages in each language, carries its own canonical address»
- **S27** (R18, D1, D17): «the one of Menú `/menu/` (R57) and the one of Mate, Tinta y Disparate `/disparate/` (R64).»
- **S28** (R19, D17): «on the portfolio and on the eleven project pages.»
- **S29** (R20, D7): «One page is light, `disparate/` (R64), because its matter is paper: it is not a theme and it has no toggle.»
- **S30** (§5 Dark theme, D7): «The only screen theme (R20); `disparate/` is the one light page (R64).»
- **S31** (§5 Live answer, D10): «| Live answer former / changed | On `disparate/`: former until the visitor types an answer of their own; changed while the field holds one, which the repository's file, the site's sheet and the clothesline show (R64). |»
- **S32** (§5 Project page, D17): «A page of the site of its own, `/bdd-pipeline/` (R48), `/germinator/` (R49) or another of the eleven (R18), that scrolls;»
- **S33** (R34, D17): «The facts a lead leaves out are on the project pages (R48 to R57, R64) and in the CV.»
- **S34** (R35 Page button, D15): «**Page button**: "Ver el tendal →" / "To the clothesline →" (R58), the first of the panel's two links, filled in mustard (#c9922a), leads to the project page `disparate/` (R64), inside the site and in the same tab.»
- **S35** (R35 Live link, D15): «**Live link**: "Visitar disparate.com.ar ↗" / "Visit disparate.com.ar ↗", a public link (R5) to https://disparate.com.ar/ that opens in a new tab without access to the opener. It stands beside the page button (under it on phones), outlined and not filled. The repository is not linked.»
- **S36** (R43, D9): «The frames are the Mate, Tinta y Disparate desktop window (R35), the same window on its project page (R64), the Curso Inicial browser (R37)»
- **S37** (R43 Titles, D9): «`disparate.com.ar` on the Mate, Tinta y Disparate windows, the panel's and its page's;»
- **S38** (R43 Readers and print, D9): «the Mate panel's figure, its window, is decorative and hidden, while the window of its page has its header read and its capture described (R64);»
- **S39** (R48, D6, D17): «and the rules every project page follows (R49 to R57, R64); the page of R64 is light, has its own colours and typefaces, and has no sections or figures.»
- **S40** (R48 Content as data, D6, D17): «Each of the eleven project pages has a layout of its own:»
- **S41** (R48 Content as data, D6): «the Menú page (R57) and the Mate, Tinta y Disparate page (R64), whose data has no `sections`: it has five `moments` and a `colophon`.»
- **S42** (R58 table of buttons, D15, D17): «| Mate, Tinta y Disparate | "Ver el tendal →" | "To the clothesline →" | `disparate/` |»
- **S43** (R58 Where the rest went, D17): «| Mate, Tinta y Disparate | the phone version, the bullets and the chips | the phone version leaves the site; the technologies of the chips stay in the CV (R36) and are in the page's colophon (R64) |»
- **S44** (R59, D16, D17): «Turnero del CED, Tareas Hogar, Menú and Mate, Tinta y Disparate pages and their panels travel to each other»
- **S45** (R59 Shared elements, D16): «Menú's phone, title and label, and Mate, Tinta y Disparate's window of the live site, title and label, and no others; everything else of the eleven pages crosses with a fade.»
- **S46** (R59 Shared elements, D16): «Nor are Mate, Tinta y Disparate's panel's lead, buttons, flow and badge, or its page's pitch, buttons, ropes, hung pieces but the window, sheets and moments: they cross with the fade.»
- **S47** (R60, D17): «the portfolio and the eleven project pages, on a direct visit, a reload and a transition (R59)»
- **S48** (R61, D17): «The bdd-pipeline page has a layout of its own, as R49 to R57 and R64 do:»
- **S49** (§6 Project pages, D17): «**Project pages**: the eleven detail pages, one scrolling column with a top bar, a header, sections (moments in Mate, Tinta y Disparate's, R64) and a contact call to action (R48 to R57, R64).»
- **S50** (§6 Project pages, D17): «Tareas Hogar R50, Menú R57 and Mate, Tinta y Disparate R64), with unnumbered sections or moments, and reaches its panel and is reached from it with a view transition (R59).»

## Decisions

- D1 (2026-12-26, usuario): L1, a page of its own for this project, with a design that follows its content.
- D2 (2026-12-26, usuario): L2, the page shows the whole identity as the author's work.
- D3 (2026-12-26, usuario): L3, the workshop's published photos are used.
- D4 (2026-12-26, usuario): L4, both typefaces, self-hosted.
- D5 (2026-12-26, usuario): L5, the approved sample is the design, its texts in both languages included.
- D6 (2026-12-26, orchestrator): the rule. A new one, R64, holds the page: address `disparate/`, content, layout, live answer, links and sizes. R48's rules for every project page hold (content as data, language, name, top bar, contact, no horizontal scroll, focus and 44px targets), except its palette and its section names: this page has no numbered sections, no figures and no `sections` in its data, but five `moments` and a `colophon`.
- D7 (2026-12-26, orchestrator): the page is light, the one light page of the site, because its matter is paper: cream #F0EBD8 (and its darker shade #E8E0C8), mate green #2D4A2D and mustard #C9922A, the closed palette of the workshop's style guide, which the page shows. It is no theme and has no toggle. R13 and R20 name it as their exception. R11 holds on it as anywhere.
- D8 (2026-12-26, orchestrator): the typefaces, Playfair Display (upright and italic) and DM Sans, are three files in `assets/fonts/` (OFL), loaded on this page only. The panel keeps its own subset of Playfair Display. R8 and R13 say it. The file of the repository, the hexadecimal codes and the path stay in JetBrains Mono.
- D9 (2026-12-26, orchestrator): the order. Moment 1, opening: the flyer, the window of the live site and a card hang from one rope across the screen, over the label, the title, the pitch and three buttons ("Hablemos", the live site, and the jump to moment 4). Moment 2, reading aloud: the sentence the workshop never writes, struck, and the one it does, the largest text of the page; the logo, the three colours and the two typefaces. Moment 3, taking it apart: the architecture as a corrected sentence, each struck part (`del`) followed by what replaced it (`ins`), the tally of that commit and a postscript on the Worker. Moment 4, production: the live answer (D10). Moment 5, clothesline: the visitor's text and the workshop's pieces on a line. Then the colophon, with the technologies and the link to the bdd-pipeline page, and the contact.
- D10 (2026-12-26, orchestrator): the live answer. Three sheets hang from one rope: the panel's form, with the answer in a text field the visitor can change; the file in the repository, with the commit message; the answer on the site. As the visitor types, the file shows the former answer struck and the new one marked, and the site's sheet and the visitor's piece of the clothesline show the new one. Rules: at most 140 characters; line breaks and runs of spaces become one space, and the ends are trimmed; an empty answer is the former one, with nothing struck; the text is always shown as text, never read as HTML; it is neither stored nor sent anywhere, so a reload, a change of language and leaving the page bring the former answer back. Screen readers are not interrupted while the visitor types: no live region.
- D11 (2026-12-26, orchestrator): with scripts off the page shows the former answer on the three sheets and on the line, and everything else as it is.
- D12 (2026-12-26, orchestrator): the clothesline is a strip that slides sideways inside the page, from one side of the screen to the other, where its pieces do not fit. It is a named region reached with Tab and moved with the arrow keys; the page itself never scrolls sideways. `npm run fit` measures the strip and not what slides inside it (the sample already changed `scripts/fit.mjs`), and the browser QA of R48 does the same.
- D13 (2026-12-26, orchestrator): sizes. Below 720px the first screen hangs two pieces, the window and the flyer, and the card drops; below 960px the three sheets hang one under the other, each from its own stretch of rope. Nothing else drops. The ropes, the pegs and the rings of the ground are decoration, hidden from assistive technology.
- D14 (2026-12-26, orchestrator): motion. A piece sways once under the pointer; with reduced motion nothing moves (R21).
- D15 (2026-12-26, orchestrator): the panel gains the page's button, "Ver el tendal →" / "To the clothesline →" (at most 20 characters, R58), in mustard, the first of its two; the live link stays beside it (under it on phones), now with an outline. R35 no longer says the live link is the panel's only link. The badge keeps its 93.
- D16 (2026-12-26, orchestrator): R59. The panel and the page share three elements: the window of the live site, the title and the label. Everything else crosses with the fade. The sample carries the names; its frames were not looked at, so **ui** and **qa** look at them, both ways, on desktop and on a phone.
- D17 (2026-12-26, orchestrator): the ten project pages become eleven wherever the spec, the features, the QA procedure and the checks count or list them: R5 (the panels' links inside the site), R16, R18, R48, R58 (the table of buttons), R59, R60 and §6. The row "Mate, Tinta y Disparate" of the bdd-pipeline page still leads to the panel, `../#disparate`.
- D18 (2026-12-26, orchestrator): no name of a person is on the page (R48), nor an endpoint (R47). The path `src/content/dudas/duracion.md` is a file, not an address. The repository of the workshop is not linked. The one figure of the page, the lines of one past commit, does not age.
- D19 (2026-12-26, orchestrator): the pieces are the workshop's as they were published: the flyer keeps the days and places it was printed with. Every piece has a description in both languages that gives its words, since the pieces are in Spanish.
- D20 (2026-12-26, orchestrator): the share cards of the page, `assets/og/disparate.jpg` and `assets/og/en/disparate.jpg`, are taken with `npm run og` (R16), by **ui**, and no other card. `docs/cloudflare.md` gains the two addresses of the page, by **ui**; the user changes Cloudflare by hand.
- D21 (2026-12-26, orchestrator): how the page prints does not matter to the user: no rule, scenario, QA step or fix on it. If a check of R7 turns red, the smallest fix.
- D22 (2026-12-26, orchestrator): the unit tests the sample turns red, 25 in all, are of three kinds: those that list or count the pages and the panels with one (they gain this page); those that read `sections` on every page (they cover the pages that have them, and this page gets checks of its own); and those that ask for what D20 adds. None says the sample is wrong but one, already mended: a text of the data the page did not show. **core** and **ui** go through the 25 one by one and say in their commit what each was.
- D23 (2026-12-26, orchestrator): the CV does not change.
- D24 (2026-12-26, orchestrator): the sample stays on its branch until the scenarios are approved; the specification roles read it there and commit no `src/` change on master.
- D25 (2026-12-26, user): the scenarios and the QA flow are approved. The capture of the live site stays as the panel shows it, with what the public site says inside it; the rule on names is about the page's own texts and descriptions.

## Open questions

None.

## Artifacts

- Gherkin: `features/disparate-page.feature` (S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S24, S25, S26, S27, S28, S29, S30, S31, S36, S37, S38, S39, S40, S41, S49), new, 51 scenarios, "Disparate page 1" to "Disparate page 51". Changed, by rows or by a count: `features/mate-panel.feature` (S22, S23, S24, S33, S34, S35, S43): 4 reads the panel's two links in order, instead of "only link"; new: 12, the page button, and 13, where it leads. `features/project-page.feature` (S20, S21, S27, S28, S32, S40, S48, S49): 1, 2, 51 and 63, eleven pages. `features/panels-variety.feature` (S34, S42, S43): 12, two rows; 13, 11 page buttons. `features/view-transition.feature` (S3, S19, S21, S44, S45, S46, S47, S50): 1 to 10 and 13, this page's rows; 12 stays with its three pages. `features/first-frame.feature` (S18, S20, S26, S32, S47): 1, 2 and 6. `features/language.feature` (S27): 10, `/disparate/`. No scenario is retired or renumbered. Nothing on print (D21).
- QA: `qa/online-cv.md`, Flow 51 (new, the page) and Flow 2 step 6, Flow 3 step 4 (new), Flow 6 step 1, Flow 8 step 2, Flow 9 step 4 (only the count of the page buttons and the new label), Flow 10 step 5, Flow 11 steps 1 and 2, Flow 12 step 2d (new), Flow 16 step 3, Flow 25 steps 3, 3b (new) and 6, Flow 31 step 1, Flow 44, Flow 46 step 7, Flow 47 steps 3l (new) and 6, Flow 48 steps 2 and 5, Flow 49 step 1.
- Pending: `disparate-page`, `first-frame`, `language`, `mate-panel`, `panels-variety`, `project-page`, `view-transition`. The whole acceptance suite was run on the sample before these changes: only `mate-panel`, `panels-variety` and `project-page` were red, for the counts that change here.

### Traceability (@s ↔ test)

- S1: disparate-page «Disparate page 1», «Disparate page 2», «Disparate page 3», «Disparate page 4», «Disparate page 5», «Disparate page 48», «Disparate page 49», «Disparate page 50»; QA Flow 51 (steps 9 to 11: nothing sent, no person named)
- S2: disparate-page «Disparate page 6», «Disparate page 7»; QA Flow 12 step 2d
- S3: disparate-page «Disparate page 8», «Disparate page 9»; view-transition «View transition 5»; QA Flow 51 step 2
- S4: disparate-page «Disparate page 10», «Disparate page 11», «Disparate page 14», «Disparate page 50»; QA Flow 51 steps 1 and 13 (the contrast painted over the rings)
- S5: disparate-page «Disparate page 15», «Disparate page 16»; QA Flow 51 steps 3 to 10
- S6: disparate-page «Disparate page 17», «Disparate page 18», «Disparate page 19», «Disparate page 20», «Disparate page 21», «Disparate page 22»; QA Flow 51 step 3; QA Flow 44
- S7: disparate-page «Disparate page 23», «Disparate page 24», «Disparate page 25», «Disparate page 26», «Disparate page 27»; QA Flow 51 step 5
- S8: disparate-page «Disparate page 23», «Disparate page 28», «Disparate page 29»; QA Flow 51 step 6
- S9: disparate-page «Disparate page 23», «Disparate page 30», «Disparate page 31», «Disparate page 32», «Disparate page 33»; QA Flow 51 step 7
- S10: disparate-page «Disparate page 35», «Disparate page 36», «Disparate page 37», «Disparate page 38», «Disparate page 39»; QA Flow 51 steps 8 and 9 (the reload, the change of language and Back are only there)
- S11: disparate-page «Disparate page 23», «Disparate page 41», «Disparate page 42», «Disparate page 43»; QA Flow 51 step 10
- S12: disparate-page «Disparate page 44», «Disparate page 45»; QA Flow 51 steps 4 and 14
- S13: disparate-page «Disparate page 46»; QA Flow 51 step 11
- S14: disparate-page «Disparate page 47»; QA Flow 51 step 11
- S15: disparate-page «Disparate page 20», «Disparate page 48»; QA Flow 51 step 11
- S16: disparate-page «Disparate page 21», «Disparate page 34»; QA Flow 51 steps 3, 4, 7 and 15
- S17: disparate-page «Disparate page 51»; QA Flow 51 step 12
- S18: disparate-page «Disparate page 40»; first-frame «First frame 6»; QA Flow 48 step 5; QA Flow 51 step 16
- S19: view-transition «View transition 2», «View transition 3»; QA Flow 47 step 3l
- S20: project-page «Project page 1», «Project page 51»; first-frame «First frame 1»
- S21: project-page «Project page 51»; view-transition «View transition 1», «View transition 5», «View transition 6»
- S22: mate-panel «Mate panel 3», «Mate panel 4», «Mate panel 5», «Mate panel 12» (3 and 5 unchanged); QA Flow 25
- S23: mate-panel «Mate panel 12», «Mate panel 13»; delivery «Delivery 8» (unchanged); QA Flow 10 step 5
- S24: disparate-page «Disparate page 11», «Disparate page 12», «Disparate page 13»; mate-panel «Mate panel 11» (unchanged, the panel's own subset); QA Flow 11 step 2 (what each page requests)
- S25: disparate-page «Disparate page 10», «Disparate page 11»; QA Flow 51 step 1
- S26: disparate-page «Disparate page 7»; first-frame «First frame 1»; QA Flow 12 step 3
- S27: disparate-page «Disparate page 1»; project-page «Project page 1», «Project page 2»; language «Language 10»; QA Flow 49
- S28: disparate-page «Disparate page 5»; project-page «Project page 63»; QA Flow 2 step 6
- S29: disparate-page «Disparate page 8», «Disparate page 10»; design «Design 2» (unchanged); QA Flow 3 step 4
- S30: disparate-page «Disparate page 8», «Disparate page 10»; QA Flow 3 step 4
- S31: disparate-page «Disparate page 31», «Disparate page 32», «Disparate page 33», «Disparate page 35», «Disparate page 36», «Disparate page 41»; QA Flow 51 step 8
- S32: project-page «Project page 1»; first-frame «First frame 1»
- S33: mate-panel «Mate panel 1» (unchanged: the lead stays short); the facts are in disparate-page «Disparate page 23», «Disparate page 28», «Disparate page 46»
- S34: mate-panel «Mate panel 4», «Mate panel 12», «Mate panel 13»; panels-variety «Panels variety 12»; QA Flow 25 step 3b
- S35: mate-panel «Mate panel 4», «Mate panel 6»; delivery «Delivery 1» (unchanged); QA Flow 25 steps 3 and 3b (beside the button, under it on phones)
- S36: disparate-page «Disparate page 22»; window-frames «Window frames 1» (unchanged, the panel's window); QA Flow 31
- S37: disparate-page «Disparate page 22»; window-frames «Window frames 1» (unchanged, the panel's window)
- S38: disparate-page «Disparate page 22»; window-frames «Window frames 9» (unchanged, the panel's figure is hidden); QA Flow 51 step 14
- S39: disparate-page «Disparate page 3»; QA Flow 51 steps 1 and 15
- S40: disparate-page «Disparate page 2», «Disparate page 15»; project-page «Project page 51»
- S41: disparate-page «Disparate page 3»
- S42: panels-variety «Panels variety 12», «Panels variety 13»; QA Flow 46 step 7
- S43: disparate-page «Disparate page 46»; mate-panel «Mate panel 2» (unchanged); panels-variety «Panels variety 4», «Panels variety 15» (unchanged)
- S44: view-transition «View transition 1», «View transition 4» to «View transition 10»; QA Flow 47 step 3l
- S45: view-transition «View transition 2», «View transition 3»; QA Flow 47 step 3l
- S46: view-transition «View transition 4», «View transition 13»; QA Flow 47 step 3l
- S47: first-frame «First frame 1», «First frame 2», «First frame 6»; view-transition «View transition 10»; QA Flow 48 step 2
- S48: project-page «Project page 51»
- S49: disparate-page «Disparate page 15»; project-page «Project page 51»
- S50: view-transition «View transition 2», «View transition 5»; disparate-page «Disparate page 16»; QA Flow 47 step 3l

## core
**Allowed edits**: `src/core/page-disparate.mjs`, `src/core/pages.mjs`, `src/core/panels.mjs`, `src/core/rules.mjs`, `tests/core/`, `tests/ui/`, `tests/hardening/`, `acceptance/oracle.ts`, `docs/cloudflare.md`, `assets/og/disparate.jpg`, `assets/og/en/disparate.jpg`
**Rules**: S1 to S18 (the data), S31, S34, S35, S40, S41.
- The sample comes merged into the branch (the package's introduction): do not rewrite it. Its data was compared with the tables of the scenarios, which are the spec's words.
- `publishAnswer` is the rule of S10. Its edges: a run of spaces, tabs and line breaks is one space; an answer that is the former one once trimmed has no mark; at most 140 characters, and it never ends in a space, also when character 140 of a longer text is one (today it trims before it cuts). The limit is `ANSWER_LIMIT`, once.
- The gate of this role runs `tests/ui/` too, so all of D22's 25 tests have to be green here, one by one, each named in the commit with its kind. Two of them, in `tests/ui/build.test.mjs`, ask for what D20 gives to ui: the two addresses in the rules of `docs/cloudflare.md` (`"/disparate" "/disparate/"`) and the two share cards. That is why both are in this surface: write the addresses, and take a first pair of cards (`npm run build`, `npm run og -- disparate`, `npm run build`). ui takes the cards again when the page is final.
- Tests on every page that read `sections`: they cover the pages that have them, and this page gets its own (five moments, a colophon, neither sections nor figures).
- Comments that count the pages or call the live link the panel's only one (`pages.mjs`, `panels.mjs`) say what is now true.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: every S.
- The page's name in the steps is `Mate, Tinta y Disparate`, as the panel's: `SUBJECTS` of `project.ts` (id and panel `disparate`, chapter Software, whose colour the label does not take), `PROJECT_PAGES` of `world.ts`, `SHARED` and the pieces of `flow.ts`, the lists of names in the patterns of `project.ts` and `index.ts` (the title of a page, the detail link and its fill, which gains the word `mustard`, the negative lookaheads) and `pieces.ts` (`Mate, Tinta y Disparate detail link`). The name has commas: a step that splits a list by commas must not split it.
- Shared steps that read `sections` of the data (`everyText`, the contact, the names of the usage rows) have to work on a page that has none. `everyText` also meets the lines of the repository's file, whose `pregunta: `, `orden: 4` and `---` are of the layout and not of the data (R64 gives them).
- Shared steps with a longer list in their pattern: `dist/ ships no project page other than …, menu/ and disparate/`; `no link of … leads to a project page other than …, menu/ and disparate/`; `the header button "…" jumps to #produccion of …`; `the labels of the 11 page buttons all differ`; `no <piece> of the <project> project page carries a transition name`, with `rope`, `hung flyer`, `hung card`, `sheet`, `piece on the clothesline`, `moment after the first`; the share card's step, of the Turnero until now.
- Typing: `I replace the answer of <page> with <typed>` empties the field, puts what the text says and fires `input`, as a visitor does. `<typed>` is a list of quoted texts and `Enter`, separated by commas outside the quotes: `"  Tres   horas,", Enter, "con mate.  "` is one text with a line break inside. jsdom does not hold a script to `maxlength`: `I type an answer of <typed> characters …` types letter by letter and stops at the field's limit, as a browser does, and fails if the field declares none.
- New forms of `disparate-page` (P is "Mate, Tinta y Disparate project page"):
  - `the page data of the P in src/core holds <moments> moments and a colophon, and neither sections nor figures`
  - `the <part> of the P stands on <ground>, <rings>` (top bar, first to fifth moment, colophon, contact)
  - `the P sets its <piece> in <typeface>, served from assets/fonts`; `the P takes <face> from assets/fonts/<file>`; `no text of the <page> is set in the typeface files of the P`
  - `the <decoration> of the P are hidden from assistive technology` (ropes, pegs, rings)
  - `the P holds, in order and only, the five moments, the colophon and the contact`; `moment <moment> of the P opens on its mark "<mark>"`; `the heading of moment <moment> of the P reads "<heading>"`; `the lead of moment <moment> of the P reads "<lead>"`
  - `the label of the P is in one colour, with no chapter colour`; `"<words>" in the title of the P is in italic, on a line of its own, in a mustard lighter than <mustard>`
  - `the first moment of the P holds, in order, the hung pieces, the mark, the label, the title, the pitch and the buttons`
  - `one rope across the first moment of the P holds, from left to right, <pieces>` (by where the stylesheet places each at that width, not by the order of the DOM)
  - `the description of every piece hung in the first moment of the P is read by screen readers, the card's included`; `what drops from view on the P is <dropped>` (`nothing`; `the card of the first screen`)
  - `the window of the live site of the P has the shared dark window header with "disparate.com.ar" on the left`; `the header of the window of the live site of the P is read by screen readers`
  - `the second moment of the P shows "<never>" struck through and, after it, "<always>"`; `"<always>" is the largest text of the second moment of the P`; `after its voice the second moment of the P holds, in order, the logo, "<closed>", three colours and two typefaces`
  - `colour <position> of the P is a drop of <code> with its name "<name>", its code and its use, "<use>"`; `typeface <position> of the P reads "<typeface>" with "<use>"`
  - `the corrected paragraph of the P has four sentences`; `sentence <position> of the corrected paragraph of the P reads "<sentence>", then "<struck>" as deleted text, then "<replacement>" as inserted text`; `under the corrected paragraph the P reads "<tally>"`; `the postscript of the P reads "<mark>" and "<postscript>"`
  - `sheet <position> of the P is headed "<where>"`; `the panel's sheet of the P reads "<kind>"`; `the panel's sheet of the P shows "<question>" under "<question_label>"`; `the answer field of the P holds "<answer>", under "<answer_label>" and the hint "<hint>"` (its label names it)
  - `the repository's sheet of the P shows the commit message "…" and the path "…"`; `line <line> of the repository's file of the P reads "<text>"`; `the site's sheet of the P reads "<question>" with "<answer>"`; `under the sheets the P reads "<note>"`; `the three sheets of the P hang <layout>`
  - `the repository's file of the P shows the former answer struck, marked "-", and then "<shown>" highlighted, marked "+"`; `the repository's file of the P shows the former answer with no mark and nothing struck`; `the site's sheet of the P shows the answer "…"`; `the visitor's piece on the clothesline of the P shows the answer "…"`
  - `the answer field of the P holds <kept> characters`; `the site's sheet of the P shows an answer of <kept> characters`; `the repository's file, the site's sheet and the visitor's piece of the P show the characters "<typed>"`; `what I typed adds no element to the P`; `no part of the P is a live region` (`aria-live`, and the roles that imply it: status, alert, log, timer, and `output`)
  - `the visitor's piece on the clothesline of the P reads "<yours>" with "<answer>"`; `the clothesline of the P holds six pieces`; `piece <position> on the clothesline of the P is the <piece>`; `the clothesline of the P spans the screen from side to side and slides sideways inside it`; `the clothesline of the P is a region named "<name>", reached with Tab`
  - `the <piece> in the <place> of the P is described as "<description>"`; `the pieces of the P are the same pictures in both languages`; `no piece of the P is a button`
  - `the colophon of the P is headed "<heading>" and reads "<text>"`; `the colophon of the P names in one line "…"`; `the link of the colophon of the P reads "<link>" and leads to ../bdd-pipeline/`
  - `the answer field and the clothesline of the P are reached with Tab and show a visible focus ring when focused`
  - `I hover over the <piece> of the P`; `the <piece> under the pointer <motion>` (`sways once`, one iteration; `stays still`)
- New forms of `mate-panel`: `the links of the Mate, Tinta y Disparate panel are, in order and only, "<page>" and "<live>"`; `the Mate, Tinta y Disparate live link is outlined and not filled`. Retired, nothing calls it: `the Mate, Tinta y Disparate panel's only link reads "…"`.
- In `acceptance/oracle.ts`, from the spec and not from the page: the palette, the moments' marks, the order of the clothesline, the former answer in both languages and the 140 characters.
- `pendientes.txt`: what is green leaves it here. `disparate-page` stays until ui, red on the sample at 21 (below 720px the card is not read). Any other red is of the step, or a finding for ui.

## ui
**Allowed edits**: `src/ui/draft.mjs`, `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/render.mjs`, `src/ui/styles.css`, `src/pages/disparate.mjs`, `disparate/index.html`, `scripts/fit.mjs`, `scripts/vt.mjs`, `tests/ui/`, `tests/hardening/`, `e2e/online-cv.mjs`, `docs/cloudflare.md`, `assets/og/disparate.jpg`, `assets/og/en/disparate.jpg`, `docs/pipeline/pendientes.txt`
**Rules**: S1 to S19, S24, S34, S35, S45, S46.
- What the user saw stays as approved (D5). What is missing, seen by reading the sample:
  - S16: below 720px `.md-card` is `display: none`, so its description is not read. It has to leave the view and stay in the accessibility tree, as the pieces the panels drop (R25).
  - S10: the browser's Back can bring the page back whole, with what was typed (the back/forward cache), and a reload can restore the field; `draft.mjs` keeps what a reload brings. The page has to open on the former answer in the four places each time it is shown.
  - S35: the live link beside the button, and under it on both phones, in both languages: look at it at every size.
  - D16: the frames of the transition were not looked at. `node scripts/vt.mjs` freezes them, both ways, on desktop and phone.
- `e2e/online-cv.mjs`: Flow 51 and the steps the Artifacts list; `PAGE_BUTTON_PANELS`, `PROJECTS` of Flow 11 and the other lists of pages gain `disparate`; the check of R48 that nothing goes past the sides measures the clothesline and not what slides inside it, as `scripts/fit.mjs` (D12).
- D20: the two share cards again, once the page is final: `npm run build`, `npm run og -- disparate`, `npm run build`. Look at both. No other card changes.
- `pendientes.txt` is empty when this role ends.
QA flows to run before the gate (every flow of `qa/online-cv.md` that touches what this feature changes: new or edited flows, tab order, print, `dist/` contents, counts): `npm run qa -- 2 3 6 7 8 9 10 11 12 16 17 25 29 31 44 46 47 48 49 50 51`

## cleaner
Files to clean (the ones this feature changes): `src/core/page-disparate.mjs`, `src/core/pages.mjs`, `src/core/panels.mjs`, `src/core/rules.mjs`, `src/ui/draft.mjs`, `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/render.mjs`, `src/ui/styles.css`, `src/pages/disparate.mjs`, `scripts/fit.mjs`, `scripts/vt.mjs`, `acceptance/steps/project.ts`, `acceptance/steps/flow.ts`, `acceptance/steps/index.ts`, `acceptance/steps/pieces.ts`, `acceptance/steps/world.ts`, `acceptance/oracle.ts`, `acceptance/equivalence.ts`, `tests/core/`, `tests/ui/`, `tests/hardening/`, `e2e/online-cv.mjs`.
- `acceptance/steps/project.ts` is past 4,800 lines: the steps of this page belong in a module of their own, as `photo.ts` is.

## architect
Boundaries to check, and the invariants worth a property test:
- `publishAnswer`, over any text: the answer shown has no line break, no two spaces together and none at its ends, and at most 140 characters; publishing it again changes nothing; it is changed exactly when it is not the former answer; the lines are the former one alone, or the former one with "-" and the new one with "+".
- Whatever is typed, `src/ui/draft.mjs` adds no element but the lines of the file, and the three places show the same answer.
- The rule of the answer lives in `src/core`, and `src/ui/draft.mjs` neither stores nor sends: no storage, cookie, address or request.
- Only `src/pages/disparate.mjs` loads this page's data and `draft.mjs`; the portfolio does not.
- A page has either `sections` or `moments`, never both; every image it names is a registered one with its description in both languages.

## hardener
Core files and features to mutate: `src/core/page-disparate.mjs`, `src/core/pages.mjs`, `src/core/panels.mjs`, `src/core/rules.mjs`; `features/disparate-page.feature`, `features/mate-panel.feature`, `features/project-page.feature`, `features/panels-variety.feature`, `features/view-transition.feature`, `features/first-frame.feature`, `features/language.feature`.

## qa
New or changed flows, and what only QA covers: `npm run qa -- 2 3 6 7 8 9 10 11 12 16 17 25 29 31 44 46 47 48 49 50 51`
- Flow 51 step 9: the former answer after a reload, a change of language and Back. Only a browser has the back/forward cache and restores fields: it is the rule most likely to break.
- Flow 51 step 13: the contrast as painted, with a ring under the text.
- Flow 51 step 4: nothing covers the pieces, and each hangs from its rope. Look at the pictures at 360x640, 719x900, 720x900, 960x900 and 1920x1080, at least.
- Flow 51 step 10: the strip moved with the arrow keys, and the page still.
- Flow 47 step 3l: the frames both ways, on desktop and on a phone (D16).
- Flow 11 step 2: the three font files are requested on this page and on no other.
- Flow 12 step 2d: the two share cards, looked at.
- Flow 25 step 3b: the two links of the panel at every size.
- That no text or picture of the page names a person (Flow 51 step 11).

## Log

- L1 (2026-12-26): the user's request, verbatim: «hagamos una pagina de detalles para mate tinta disparate, no necesita cumplir la misma estructura q de diseño q las otras paginas, yo prefierro q el diseño se adpate al contenido y no al reves».
- L2 (2026-12-26): asked which pieces they made and the page can show as their work, the user chose: "Panfleto y fanzine", "Placas de Instagram", "Logo y guía de estilo" (besides the site).
- L3 (2026-12-26): asked about the workshop's photos already published at disparate.com.ar (drawings, texts and hands, no face), the user chose: "Sí, usalas". The drawing that carries a child's name stays out.
- L4 (2026-12-26): asked about hosting Playfair Display and DM Sans, downloaded from Google Fonts (OFL), the user chose: "Sí, las dos".
- L5 (2026-12-26): the sample was shown on desktop and phone, told that the page is light, that the flyer may carry old days and places and that the visitor's text never leaves the browser; asked «¿La aprobás y sigo con el pipeline, o querés cambiar algo?», the user answered, verbatim: «si, aprobado, seguí con el pipeline».
