// The data of the project page served at `curso-inicial/`, in both languages. The browser loads this module on that page only.
import { contactCall, fromPanel, talkButton, windowCapture } from './page-parts.mjs';
import { panel, t, tech } from './panels.mjs';

// R53 (S10, S11): the week label of a Curso Inicial section, its course week and the date it starts, in the gutter.
const courseWeek = (number, date) => ({ label: t(`SEM ${number}`, `WK ${number}`), date: t(date) });

// The Curso Inicial page, the case of the web app that published the 2022 intake timetables.
// Its facts come from the app's code; it gives no usage figures and does not link its repository.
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
      'Tras la pandemia, el ingreso a la Facultad de Informática volvió al aula a medias: cada clase podía ser presencial o por Webex según la división, el día y la semana. Desarrollé la aplicación que le mostraba a cada ingresante su mes completo con solo escribir su comisión.',
      "After the pandemic, the School of Computer Science's intake went back to the classroom only halfway: each class could be in person or on Webex depending on the division, the day and the week. I built the app that showed every incoming student their whole month from nothing but their group."
    ),
    capture: windowCapture(timetable, t('Curso Inicial 2022 - UNLP Informática')),
    actions: [
      talkButton(),
      { href: '#advisor-title', label: t('Ver cómo se usa ↓', 'See how it works ↓') }
    ],
    figures: [
      { value: t('16'), label: t('comisiones, cada una con su propio horario', 'groups, each with its own timetable') },
      { value: t('5'), label: t('semanas de cursada, del 1/2 al 4/3', 'weeks of classes, from 1 Feb to 4 Mar') },
      { value: t('3'), label: t('materias: MAT0, EPA y COC', 'subjects: MAT0, EPA and COC') },
      { value: t('2'), label: t('modalidades: el aula y Webex', 'modes: the classroom and Webex') }
    ],
    sections: [
      {
        id: 'problem',
        name: t('01 · El problema', '01 · The problem'),
        week: courseWeek(1, '1/2'),
        title: t('Un horario distinto para cada comisión', 'A different timetable for every group'),
        body: t(
          'Tres materias, prácticas y teorías, mañana y tarde, y dos divisiones que se turnaban el aula: ninguna comisión cursaba igual que otra y ninguna semana se repetía del todo. Cada ingresante necesitaba ver su propio mes, con el día, la hora y si cada clase era en el aula o por Webex, sin descifrar la grilla de todo el curso.',
          'Three subjects, practice classes and lectures, morning and afternoon, and two divisions taking turns in the classroom: no group had the same schedule as another and no week quite repeated. Every incoming student needed their own month, with the day, the time and whether each class was in the classroom or on Webex, without decoding the grid of the whole course.'
        )
      },
      {
        id: 'advisor',
        name: t('02 · Cómo se usa', '02 · How it is used'),
        week: courseWeek(2, '7/2'),
        title: t('Tu comisión, tu mes', 'Your group, your month'),
        steps: [
          { lead: t('Escribir.', 'Type.'), text: t('El ingresante escribe su comisión, `M7A` por ejemplo; la app la pasa a mayúsculas y, si no existe, vuelve al inicio.', 'The incoming student types their group, `M7A` for instance; the app turns it to capitals and, if it does not exist, goes back to the start.') },
          { lead: t('Ver el mes.', 'See the month.'), text: t('El calendario muestra del 1/2 al 4/3 cada clase con su materia, su horario y un ícono: un edificio para el aula, una cámara para Webex, un diagrama para la teoría.', 'The calendar shows every class from 1 Feb to 4 Mar with its subject, its time and an icon: a building for the classroom, a camera for Webex, a diagram for lectures.') },
          { lead: t('Compartir.', 'Share.'), text: t('Cada horario tiene su propia dirección, así el mismo enlace sirve para todo el grupo.', 'Every timetable has an address of its own, so one link serves the whole group.') },
          { lead: t('Imprimir.', 'Print.'), text: t('Al imprimir, el mes sale sobre fondo blanco y sin el botón de búsqueda.', 'Printed, the month comes out on a white background, without the search button.') }
        ]
      },
      {
        id: 'gates',
        name: t('03 · Las reglas', '03 · The rules'),
        week: courseWeek(3, '14/2'),
        title: t('La alternancia, calculada', 'The rotation, worked out'),
        lead: t(
          'La app no guarda ningún horario: arma el de cada comisión a partir de una sola grilla semanal y de estas reglas:',
          'The app stores no timetable: it builds each group\'s from a single weekly grid and these rules:'
        ),
        cards: [
          { title: t('Turno y división', 'Shift and division'), text: t('Mañana o tarde, A o B: la comisión elige su fila de la grilla y sus horarios.', 'Morning or afternoon, A or B: the group picks its row of the grid and its times.') },
          { title: t('Dos divisiones, un aula', 'Two divisions, one classroom'), text: t('A y B comparten horario: mientras una cursa en el aula, la otra sigue por Webex, y otro día de la semana se invierten.', 'A and B share a time slot: while one is in the classroom the other follows on Webex, and another day of the week they swap.') },
          { title: t('Teoría por Webex', 'Lectures on Webex'), text: t('Las clases de teoría van siempre por Webex, para todas las comisiones.', 'Lectures are always on Webex, for every group.') },
          { title: t('COC semana por medio', 'COC every other week'), text: t('Los miércoles de COC alternan aula y Webex cada semana y terminan después de la cuarta.', 'The Wednesday COC classes switch between classroom and Webex every week and end after the fourth.') }
        ]
      },
      {
        id: 'safety',
        name: t('04 · Del código al calendario', '04 · From the code to the calendar'),
        week: courseWeek(4, '21/2'),
        title: t('Un mes armado en una sola pasada', 'A month built in a single pass'),
        lead: t(
          'Todo pasa en el servidor, cada vez que alguien busca su comisión:',
          'It all happens on the server, every time someone looks up their group:'
        ),
        cuts: [
          { title: t('Lee la comisión', 'Reads the group'), text: t('Flask valida el código y lo traduce a su horario.', 'Flask validates the code and maps it to its timetable.') },
          { title: t('Recorre el curso', 'Walks the course'), text: t('Día por día, del 1/2 al 4/3, toma de la grilla las clases que le tocan.', 'Day by day, from 1 Feb to 4 Mar, it takes the classes that belong to it from the grid.') },
          { title: t('Decide la modalidad', 'Decides the mode'), text: t('Aula o Webex, según la división, el día y la semana.', 'Classroom or Webex, by division, day and week.') },
          { title: t('Entrega el mes', 'Hands over the month'), text: t('FullCalendar dibuja cada clase con su ícono y su horario, en español.', 'FullCalendar draws each class with its icon and time, in Spanish.') }
        ]
      },
      {
        id: 'stack',
        name: t('05 · Con qué está hecho', '05 · What it is built with'),
        week: courseWeek(5, '28/2'),
        title: t('Sin base de datos ni cuentas', 'No database, no accounts'),
        chips: tech('Python', 'Flask', 'Jinja', 'FullCalendar', 'JavaScript', 'Bootstrap', 'jQuery'),
        body: t(
          'Una aplicación Flask con plantillas Jinja: la grilla de la semana vive en el código, el servidor arma los eventos de cada comisión y FullCalendar los muestra con Bootstrap. No hay base de datos ni usuarios: escribir la comisión alcanza.',
          'A Flask app with Jinja templates: the weekly grid lives in the code, the server builds each group\'s events and FullCalendar shows them with Bootstrap. There is no database and no sign-in: typing the group is enough.'
        )
      }
    ],
    contact: contactCall(project,
      t('¿Tus horarios cambian según quién los mire?', 'Do your timetables change depending on who reads them?'),
      t('Puedo convertir una grilla complicada en la vista que cada persona necesita.', 'I can turn a complicated grid into the view each person needs.'))
  };
}

export const page = cursoInicialPage();
