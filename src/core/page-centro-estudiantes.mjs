// The data of the project page served at `centro-estudiantes/`, in both languages. The browser loads this module on that page only.
import { contactCall, fromPanel, groupedNumber, PORTFOLIO, talkButton } from './page-parts.mjs';
import { panel, shot, site, t } from './panels.mjs';

function centroPage() {
  const project = panel('centro-estudiantes');
  const [photo] = project.photos;
  // The 2023 election as the list's own reel showed it: votes and share of each list.
  const lists = [
    { name: t('Franja Morada'), note: t('mi lista', 'my list'), votes: 1670, percent: t('61,92 %', '61.92%') },
    { name: t('La Fuente'), note: t('la segunda lista', 'the runner-up list'), votes: 782, percent: t('29 %', '29%') }
  ];
  const largest = Math.max(...lists.map((list) => list.votes));
  // A card names its project as the panel does, unless R56 gives it another title.
  const built = (id, text, title = panel(id).title) => ({ title, text, href: `${PORTFOLIO}${id}/` });

  return {
    id: 'centro-estudiantes',
    documentTitle: t('Centro de Estudiantes — reimon.dev', 'Student Union — reimon.dev'),
    description: t(
      'Centro de Estudiantes de la Facultad de Informática de la UNLP: la elección de 2023, ganada con el 61,92 % de los votos, la presidencia en 2024, las clases abiertas y el software hecho para los estudiantes.',
      "The Student Union of the UNLP School of Computer Science: the 2023 election, won with 61.92% of the vote, the 2024 presidency, the open classes and the software built for the students."
    ),
    ...fromPanel(project),
    highlight: t('Centro', 'Student'),
    pitch: t(
      'En noviembre de 2023 nuestra lista, Franja Morada, ganó la elección del Centro de Estudiantes de la Facultad de Informática con más del doble de votos que la segunda, y en 2024 lo presidí. Además di clases abiertas y desarrollé el software que usaron los estudiantes.',
      'In November 2023 our list, Franja Morada, won the election of the Student Union of the School of Computer Science with more than twice the votes of the runner-up, and in 2024 I presided over it. I also taught open classes and built the software the students used.'
    ),
    capture: { src: photo, alt: t('El equipo de Franja Morada frente a la Facultad de Informática', 'The Franja Morada team in front of the School of Computer Science'), frame: 'photo' },
    actions: [
      talkButton(),
      { href: '#election-title', label: t('Ver la elección ↓', 'See the election ↓') }
    ],
    figures: [
      { value: t('61,92 %', '61.92%'), label: t('de los votos en 2023', 'of the vote in 2023') },
      { value: t('+888'), label: t('votos de ventaja sobre la segunda lista', 'votes ahead of the runner-up list') },
      { value: t('+3.500', '3,500+'), label: t('vistas en clases abiertas', 'views on open classes') }
    ],
    sections: [
      {
        id: 'election',
        name: t('01 · La elección', '01 · The election'),
        title: t('Más del doble que la segunda lista', 'More than twice the runner-up'),
        lead: t(
          'Elección del Centro de Estudiantes de la Facultad de Informática, noviembre de 2023. Votos de cada lista:',
          'Election of the Student Union of the School of Computer Science, November 2023. Votes for each list:'
        ),
        lists: lists.map((list) => ({ ...list, count: groupedNumber(list.votes), share: list.votes / largest })),
        // R56 (S8): the word that follows each list's votes under its bar.
        votesWord: t('votos', 'votes')
      },
      {
        id: 'built',
        name: t('02 · Software para el CEFI', '02 · Software for the union'),
        title: t('Tres sistemas para los estudiantes', 'Three systems for the students'),
        lead: t(
          'Además de representar, construí las herramientas que el Centro de Estudiantes necesitaba:',
          'Besides representing the students, I built the tools the union needed:'
        ),
        apps: [
          built('reibot', t('El bot de WhatsApp que administraba los grupos de estudiantes de la Facultad.', "The WhatsApp bot that ran the School's student groups.")),
          built('cinema', t('La web que elegía por votación la película de cada miércoles en la Sala CEFI.', 'The web app where students voted for the film shown every Wednesday in the CEFI room.')),
          built('curso-inicial', t('Los horarios de las 16 comisiones del curso de ingreso, virtual y presencial.', 'The timetables of the 16 groups of the intake course, online and on site.'), t('Curso Inicial 2022', 'Curso Inicial 2022'))
        ],
        more: t('Ver el proyecto →', 'See the project →')
      },
      {
        id: 'lessons',
        name: t('03 · Clases abiertas', '03 · Open classes'),
        title: t('Lo que enseñé, grabado', 'What I taught, on record'),
        lead: t(
          'Dos cursos abiertos para toda la Facultad, grabados en el canal de la agrupación:',
          "Two courses open to the whole School, recorded on the group's channel:"
        ),
        // R29 (S14, S15): the open classes taught, oldest first; each title links to its playlist (R5), the frames are self-hosted (R8).
        courses: [
          {
            title: t('Taller Fullstack con React', 'Fullstack workshop with React'),
            meta: t('5 clases · 10 h · 2023', '5 classes · 10 h · 2023'),
            link: 'https://www.youtube.com/playlist?list=PLLuqkgNymP2MELoC_qBfZJiS0UElaGcym',
            shots: [
              shot('clase-git-ramas.webp', t('Ramas de git dibujadas en clase', 'Git branches drawn in class'), t('Git')),
              shot('clase-git-flujo.webp', t('Del archivo al repositorio: stage, commit y push', 'From file to repository: stage, commit and push'), t('Commits')),
              shot('clase-css-cajas.webp', t('HTML y CSS con el resultado al lado', 'HTML and CSS with the result beside it'), t('CSS')),
              shot('clase-websocket.webp', t('Upgrade de HTTP a WebSocket entre cliente y servidor', 'HTTP upgraded to WebSocket between client and server'), t('WebSocket')),
              shot('clase-socketio.webp', t('Servidor de chat con Express y socket.io, comentado línea por línea', 'Chat server with Express and socket.io, commented line by line'), t('socket.io'))
            ]
          },
          {
            title: t('Organización de Computadoras', 'Computer Organization'),
            meta: t('3 prácticas · ingreso 2023', '3 practice classes · 2023 intake'),
            link: 'https://www.youtube.com/playlist?list=PLLuqkgNymP2O31A8dexjSWuKbp6mZvDl_',
            shots: [
              shot('clase-binario.webp', t('Binario a decimal: cada bit por su potencia de 2', 'Binary to decimal: each bit times its power of 2'), t('Binario', 'Binary')),
              shot('clase-compuertas.webp', t('Tablas de verdad de las compuertas lógicas', 'Truth tables of the logic gates'), t('Compuertas', 'Gates')),
              shot('clase-nand.webp', t('AND, OR y NOT hechas solo con NAND', 'AND, OR and NOT built only from NAND'), t('NAND')),
              shot('clase-memoria.webp', t('Memoria que necesita una terminal, en bits y bytes', 'Memory a terminal needs, in bits and bytes'), t('Memoria', 'Memory'))
            ]
          }
        ]
      }
    ],
    contact: contactCall(project,
      t('¿Necesitás a alguien que lidere y también construya?', 'Need someone who leads and also builds?'),
      t('Coordiné un equipo, representé a miles de estudiantes y escribí el software que usaban. Puedo hacer lo mismo en tu equipo.', 'I coordinated a team, represented thousands of students and wrote the software they used. I can do the same in your team.'))
  };
}

export const page = centroPage();
