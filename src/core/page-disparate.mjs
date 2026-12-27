// The data of the project page served at `disparate/`, in both languages. The browser loads this module on that page only.
// The page goes through the five moments of one of the workshop's meetings, as its own posts tell them: opening, reading
// aloud, taking it apart, production and the clothesline ("tendal") where what was made is hung.
import { contactCall, fromPanel, pipelinePageLink, talkButton, windowCapture } from './page-parts.mjs';
import { panel, shot, t, tech } from './panels.mjs';

// R64 (S10): the longest answer the visitor can hang.
export const ANSWER_LIMIT = 140;

// R64 (S10): what the visitor's answer turns into: the lines of the repository's file, the changed ones marked, and the text
// the site shows, its spaces joined and its ends trimmed, also where the limit cuts it. An empty answer is the one there was,
// as the CMS does not save an empty reply.
export function publishAnswer(before, written) {
  const answer = String(written ?? '').replace(/\s+/g, ' ').trim().slice(0, ANSWER_LIMIT).trimEnd() || before;
  const changed = answer !== before;
  return { answer, changed, lines: changed ? [{ mark: '-', text: before }, { mark: '+', text: answer }] : [{ mark: ' ', text: before }] };
}

function disparatePage() {
  const project = panel('disparate');
  const answer = t('Dos horas reloj. Apertura, lectura, debate, producción y tendal.', 'Two hours by the clock. Opening, reading, debate, production and clothesline.');

  return {
    id: 'disparate',
    documentTitle: t('Mate, Tinta y Disparate — reimon.dev'),
    description: t(
      'Mate, Tinta y Disparate: la identidad, los impresos y el sitio de un taller de lectura y escritura, que su coordinadora edita sin tocar código.',
      'Mate, Tinta y Disparate: the identity, the printed pieces and the site of a reading and writing workshop, edited by its coordinator without touching code.'
    ),
    ...fromPanel(project),
    highlight: project.highlight,
    pitch: t(
      'Los encuentros de este taller de lectura y escritura tienen cinco momentos y terminan en un tendal: lo que se produjo, colgado y a la vista. Esta página es un encuentro más, con lo que hice yo: la identidad, los impresos y el sitio.',
      'The meetings of this reading and writing workshop have five moments and end at a clothesline: whatever was made, hung up in plain sight. This page is one more meeting, with what I made: the identity, the printed pieces and the site.'
    ),
    actions: [
      talkButton(),
      { href: project.live.href, label: project.live.label },
      { href: '#produccion', label: t('Colgar algo tuyo ↓', 'Hang something of yours ↓') }
    ],
    // What hangs in the first screen: the live site, the flyer and the card that says what the workshop is.
    hung: {
      window: windowCapture(shot('mtd-desktop.webp', t('El sitio en vivo: el logo del mate, el nombre en crema y mostaza sobre verde y la presentación de la coordinadora', 'The live site: the mate logo, the name in cream and mustard on green, and the coordinator’s introduction'), t('disparate.com.ar'))),
      flyer: shot('mtd-panfleto.webp', t('Panfleto en blanco y negro: «Vení a probar, vení a inventar, vení a desordenar», con el logo como sello y un código QR', 'Black and white flyer: “Come and try, come and invent, come and make a mess”, with the logo as a stamp and a QR code')),
      card: shot('mtd-placa-animarnos.webp', t('Placa de Instagram: «No venimos a escribir bien. Venimos a animarnos.»', 'Instagram card: “We don’t come to write well. We come to dare.”'))
    },
    moments: {
      opening: { mark: t('Momento 1 · Apertura', 'Moment 1 · Opening') },
      reading: {
        id: 'lectura',
        mark: t('Momento 2 · Lectura en voz alta', 'Moment 2 · Reading aloud'),
        title: t('Primero, la voz', 'First, the voice'),
        lead: t(
          'La guía de estilo dice cómo habla el taller antes de decir de qué color. Un ejemplo de lo que no se escribe, y de lo que sí:',
          'The style guide says how the workshop speaks before it says in what colour. One example of what it never writes, and of what it does:'
        ),
        never: t('Un espacio mágico para despertar el escritor que llevás dentro.', 'A magical space to awaken the writer inside you.'),
        always: t('No hace falta saber de literatura. Hace falta tener ganas.', 'You don’t need to know about literature. You need to feel like it.'),
        logo: shot('mtd-logo.webp', t('Logo de Mate, Tinta y Disparate: un mate verde cuya bombilla es la letra I de TINTA, escrita en gotas mostaza', 'Mate, Tinta y Disparate logo: a green mate gourd whose straw is the letter I of TINTA (“ink”), written in mustard drops')),
        closed: t('La paleta es cerrada: tres colores y dos letras. Esta página también la cumple.', 'The palette is closed: three colours and two typefaces. This page keeps to it too.'),
        colours: [
          { name: t('Crema', 'Cream'), hex: '#F0EBD8', use: t('el papel', 'the paper') },
          { name: t('Verde mate', 'Mate green'), hex: '#2D4A2D', use: t('la voz', 'the voice') },
          { name: t('Mostaza', 'Mustard'), hex: '#C9922A', use: t('la tinta que salpica', 'the ink that splashes') }
        ],
        letters: [
          { name: t('Playfair Display'), use: t('para decir', 'to say it') },
          { name: t('DM Sans'), use: t('para explicar', 'to explain it') }
        ]
      },
      debate: {
        id: 'debate',
        mark: t('Momento 3 · Desarme y debate', 'Moment 3 · Taking it apart'),
        title: t('Lo que taché', 'What I crossed out'),
        lead: t(
          'En el taller nadie corrige con lápiz rojo. En mi código, sí. La primera versión andaba, pero pedía un servidor siempre encendido, así que la reescribí:',
          'At the workshop nobody corrects with a red pencil. In my code, I do. The first version worked, but it needed a server that was always on, so I rewrote it:'
        ),
        // A sentence cut where it was corrected: what stays, what was struck and what replaced it.
        draft: [
          { text: t('El sitio vive en', 'The site lives on'), struck: t('un servidor con Docker', 'a server with Docker'), now: t('GitHub Pages.') },
          { text: t('Se edita desde', 'It is edited from'), struck: t('un panel hecho a mano', 'a hand-made panel'), now: t('Decap CMS.') },
          { text: t('Se entra con', 'You sign in with'), struck: t('usuario, clave y JWT', 'a user, a password and a JWT'), now: t('la cuenta de GitHub.', 'a GitHub account.') },
          { text: t('Y cada cambio lo publica', 'And each change goes live through'), struck: t('una cola y un webhook', 'a queue and a webhook'), now: t('un commit.', 'a commit.') }
        ],
        tally: t('Fue un solo commit: 126 líneas nuevas, 1.766 borradas.', 'It was a single commit: 126 lines added, 1,766 deleted.'),
        postscript: {
          mark: t('P. D.', 'P.S.'),
          text: t(
            'Quedó una sola pieza de servidor. Para dejar entrar, GitHub pide un secreto, y un secreto no puede vivir en el navegador. Lo guarda un Cloudflare Worker que hace ese intercambio y nada más: comprueba que quien vuelve es quien salió, con un código que vence a los diez minutos.',
            'One piece of server was left. To let someone in, GitHub asks for a secret, and a secret cannot live in the browser. A Cloudflare Worker keeps it, makes that one exchange and nothing else: it checks that whoever comes back is whoever left, with a code that expires in ten minutes.'
          )
        }
      },
      production: {
        id: 'produccion',
        mark: t('Momento 4 · Producción', 'Moment 4 · Production'),
        title: t('Ahora escribí vos', 'Now you write'),
        lead: t(
          'Así publica la coordinadora: escribe, y listo. Cambiá la respuesta y mirá los otros dos papeles. Es el mismo texto: como lo guarda el repositorio y como lo lee quien entra al sitio.',
          'This is how the coordinator publishes: she writes, and that’s it. Change the answer and watch the other two sheets. It is the same text: as the repository keeps it, and as whoever visits the site reads it.'
        ),
        question: t('¿Cuánto dura cada encuentro?', 'How long is each meeting?'),
        answer,
        limit: ANSWER_LIMIT,
        editor: { where: t('En el panel', 'In the panel'), kind: t('Editar duda', 'Edit question'), question: t('Pregunta', 'Question'), answer: t('Respuesta', 'Answer'), hint: t('Escribí acá', 'Write here') },
        file: { where: t('En el repositorio', 'In the repository'), path: t('src/content/dudas/duracion.md'), commit: t('CMS: editar Duda "duracion"') },
        site: { where: t('En el sitio', 'On the site') },
        note: t('En el sitio real, GitHub Actions compila y publica solo. Acá, lo que escribas no sale de tu navegador.', 'On the real site, GitHub Actions builds and publishes on its own. Here, what you write never leaves your browser.')
      },
      line: {
        id: 'tendal',
        mark: t('Momento 5 · Tendal', 'Moment 5 · Clothesline'),
        title: t('Efímero, visible, colectivo', 'Ephemeral, visible, collective'),
        lead: t('Así define el taller a su tendal. Acá cuelgan un dibujo, un fanzine a medio hacer, las placas de Instagram y lo que acabás de escribir, que se va cuando cierres la página.', 'That is how the workshop defines its clothesline. Here hang a drawing, a half-made fanzine, the Instagram cards and what you just wrote, which will be gone when you close the page.'),
        region: t('El tendal, se desliza hacia los costados', 'The clothesline, scrolls sideways'),
        yours: t('Lo tuyo', 'Yours'),
        pieces: [
          shot('mtd-dibujo.webp', t('Dibujo con marcadores de un árbol de círculos de colores y un sol, con un texto a mano: «Es una tarde gris, pero pinté un árbol de colores y salió el sol para alumbrar esta bella reunión, con sonidos de colores»', 'Marker drawing of a tree of coloured circles and a sun, with a handwritten text: “It is a grey afternoon, but I painted a tree of colours and the sun came out to light up this lovely gathering, with sounds of colours”')),
          shot('mtd-placa-entender.webp', t('Placa de Instagram: «No entiendo nada pero me gustó. Eso también es una respuesta lectora.»', 'Instagram card: “I don’t get any of it, but I liked it. That is a reader’s answer too.”')),
          shot('mtd-fanzine.webp', t('Manos con un marcador negro sobre la tapa de un fanzine de papel doblado', 'Hands holding a black marker over the cover of a folded paper fanzine')),
          shot('mtd-placa-correccion.webp', t('Placa de Instagram: «La corrección gramatical punitiva mata más escritores que la hoja en blanco.»', 'Instagram card: “Punitive grammar correction kills more writers than the blank page.”')),
          shot('mtd-placa-lecturas.webp', t('Placa de Instagram: «No hay respuesta correcta. Hay muchas lecturas.»', 'Instagram card: “There is no right answer. There are many readings.”'))
        ]
      }
    },
    // The note that closes a printed book: how it was made.
    colophon: {
      id: 'colofon',
      title: t('Colofón', 'Colophon'),
      text: t(
        'Compuesto en Playfair Display y DM Sans. Los panfletos salen de a cuatro por hoja A4, con línea de corte. El sitio, el panel y el Worker tienen cada regla escrita en Gherkin, y el código pasa por pruebas de propiedades y de mutación.',
        'Set in Playfair Display and DM Sans. The flyers print four to an A4 sheet, with cutting lines. The site, the panel and the Worker have every rule written in Gherkin, and the code goes through property and mutation tests.'
      ),
      chips: tech('Astro', 'TypeScript', 'Decap CMS', 'Cloudflare Workers', 'GitHub Actions', 'GitHub Pages', 'Vitest', 'fast-check', 'Playwright'),
      more: pipelinePageLink()
    },
    contact: contactCall(project,
      t('¿Tenés algo para colgar?', 'Got something to hang up?'),
      t('Puedo hacer la identidad, el sitio y la manera de que lo mantengas sin depender de mí.', 'I can make the identity, the site and the way for you to keep it going without depending on me.'))
  };
}

export const page = disparatePage();
