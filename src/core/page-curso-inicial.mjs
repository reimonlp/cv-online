// The data of the project page served at `curso-inicial/`, in both languages. The browser loads this module on that page only.
import { contactCall, fromPanel, windowCapture } from './page-parts.mjs';
import { panel, t, tech } from './panels.mjs';
import { FIRST_GROUP, LONGEST_NAME, sheetOf } from './timetable.mjs';

// The Curso Inicial page, the case of the web app that published the 2022 intake timetables.
// It does what the app did: the visitor types a group and sees its month, worked out by core/timetable. It gives no usage
// figures and does not link the app's repository.
function cursoInicialPage() {
  const project = panel('curso-inicial');
  const [timetable] = project.shots;

  return {
    id: 'curso-inicial',
    documentTitle: t('Curso Inicial 2022 — reimon.dev', 'Intro Course 2022 — reimon.dev'),
    description: t(
      'Curso Inicial 2022: la aplicación web que publicó los horarios del ingreso a la Facultad de Informática de la UNLP. Cada ingresante escribía su comisión y veía su mes, en el aula o por Webex.',
      'Intro Course 2022: the web app that published the timetables of the intake at the School of Computer Science, UNLP. Each incoming student typed their group and saw their month, in the classroom or on Webex.'
    ),
    ...fromPanel(project),
    highlight: project.highlight,
    pitch: t(
      'En 2022, el ingreso a la Facultad de Informática volvió al aula a medias: la otra mitad seguía por Webex. Hice la aplicación que le mostraba a cada ingresante su mes con solo escribir su comisión.',
      "In 2022, the School of Computer Science's intake went back to the classroom only halfway: the other half followed on Webex. I built the app that showed every incoming student their month from nothing but their group."
    ),
    // What the page says on arrival, and what the field takes; ui/month works out the sheet of any other group.
    first: { ...sheetOf(FIRST_GROUP), longest: LONGEST_NAME },
    weekdays: [t('Lunes', 'Monday'), t('Martes', 'Tuesday'), t('Miércoles', 'Wednesday'), t('Jueves', 'Thursday'), t('Viernes', 'Friday')],
    months: { 2: t('feb', 'Feb'), 3: t('mar', 'Mar') },
    modes: { room: t('En el aula', 'In the classroom'), webex: t('Por Webex', 'On Webex') },
    lecture: t('teoría', 'lecture'),
    until: t('a', 'to'),
    ask: {
      label: t('Escribí tu comisión', 'Type your group'),
      hint: t('Mañana o tarde (M o T), 1 a 20, división A o B.', 'Morning or afternoon (M or T), 1 to 20, division A or B.'),
      wrong: t('{group} no existe. Probá con M o T, un número del 1 al 20 y A o B.', '{group} does not exist. Try M or T, a number from 1 to 20 and A or B.'),
      swap: t('Ver la división {division}', 'See division {division}')
    },
    month: {
      title: t('El mes de {group}', "{group}'s month"),
      shared: t('El mismo que de {first} a {last}, del 1 de febrero al 4 de marzo.', 'The same from {first} to {last}, 1 February to 4 March.')
    },
    subjects: [
      { id: 'MAT0', name: t('Matemática 0', 'Mathematics 0') },
      { id: 'EPA', name: t('Expresión de Problemas y Algoritmos', 'Expressing Problems and Algorithms') },
      { id: 'COC', name: t('Conceptos de Organización de Computadoras', 'Concepts of Computer Organization') }
    ],
    room: {
      id: 'aula',
      title: t('Dos divisiones, un aula', 'Two divisions, one classroom'),
      lead: t(
        'Cuando la división A tenía práctica en el aula, la B la seguía desde su casa. En MAT0 y EPA cada división tenía su día de aula; en COC se turnaban semana por medio, hasta la cuarta. Las teorías fueron siempre por Webex, para todos.',
        'While division A had its practice in the classroom, B followed it from home. In MAT0 and EPA each division had its classroom day; in COC they took turns every other week, up to the fourth. Lectures were always on Webex, for everyone.'
      ),
      caption: t('Las prácticas de {group}: quién iba al aula cada día', "{group}'s practice classes: who went to the classroom each day"),
      place: t('El aula', 'The classroom'),
      week: t('Semana {week}', 'Week {week}'),
      home: t('{division} por Webex', '{division} on Webex')
    },
    grid: {
      id: 'grilla',
      title: t('Todo el ingreso, en una sola grilla', 'The whole intake, in a single grid'),
      lead: t(
        'De esta semana salen los horarios de las 16 comisiones. Está resaltado lo que le toca a {group}; la aplicación hacía esa lectura por cada ingresante.',
        "This one week holds the timetables of all 16 groups. What belongs to {group} is highlighted; the app did that reading for every incoming student."
      ),
      caption: t('La grilla semanal de todas las comisiones', 'The weekly grid of every group'),
      shifts: { M: t('Mañana', 'Morning'), T: t('Tarde', 'Afternoon') },
      practices: t('prácticas', 'practice classes'),
      lectures: t('teorías', 'lectures'),
      key: { room: t('en el aula', 'in the classroom'), webex: t('por Webex', 'on Webex'), weekly: t('se turnan cada semana', 'they take turns every week') }
    },
    code: {
      id: 'codigo',
      title: t('Cuatro bits por comisión', 'Four bits per group'),
      parts: { shift: t('turno {shift}', 'shift {shift}'), division: t('división {division}', 'division {division}'), numbers: t('del {first} al {last}', '{first} to {last}') },
      texts: [
        t('La app no guardaba ningún horario. Traducía la comisión a un código de cuatro bits, lo buscaba en la grilla y recorría el curso día por día para decidir qué clase tocaba y si era en el aula o por Webex.',
          'The app stored no timetable. It turned the group into a four-bit code, looked it up in the grid and walked the course day by day to decide which class came next and whether it was in the classroom or on Webex.'),
        t('El código era también la dirección de cada horario, `/c/{code}`: un solo enlace le servía a todo el grupo.',
          'The code was also the address of each timetable, `/c/{code}`: one link was enough for the whole group.')
      ]
    },
    original: {
      id: 'original',
      title: t('Así lo veía cada ingresante', 'What every incoming student saw'),
      text: t(
        'Un mes por pantalla, con la materia, la hora y un ícono para el aula, la cámara o la teoría; también se podía imprimir. Sin cuentas ni base de datos: la comisión alcanzaba.',
        'One month per screen, with the subject, the time and an icon for the classroom, the camera or the lecture; it could be printed too. No accounts and no database: the group was enough.'
      ),
      chips: tech('Python', 'Flask', 'Jinja', 'FullCalendar', 'JavaScript', 'Bootstrap', 'jQuery')
    },
    capture: windowCapture(timetable, t('Curso Inicial 2022 - UNLP Informática')),
    contact: contactCall(project,
      t('¿Tus horarios cambian según quién los mire?', 'Do your timetables change depending on who reads them?'),
      t('Puedo convertir una grilla complicada en la vista que cada persona necesita.', 'I can turn a complicated grid into the view each person needs.'))
  };
}

export const page = cursoInicialPage();
