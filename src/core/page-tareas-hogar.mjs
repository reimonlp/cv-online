// The data of the project page served at `tareas-hogar/`, in both languages. The browser loads this module on that page only.
import { captureFrom, contactCall, fromPanel, groupedNumber, pipelinePageLink, talkButton } from './page-parts.mjs';
import { panel, shot, t, tech } from './panels.mjs';

// R50: Tareas Hogar's page, in the palette of its panel; only this page links the repository (R5).
const TAREAS_HOGAR_REPOSITORY = 'https://github.com/neurohogar/tareas-hogar';

function tareasHogarPage() {
  const project = panel('tareas-hogar');
  const shots = [
    ...project.shots,
    shot('th-panel.webp', t('Panel de tarea con primer paso, otros pasos y versión mínima', 'Task panel with first step, further steps and minimum version'), t('Panel · pasos y mínima', 'Panel · steps and minimum')),
    shot('th-history.webp', t('Historial agrupado por día con una mínima marcada', 'History grouped by day with one minimum marked'), t('Historial · agrupado por día', 'History · grouped by day'))
  ];
  const capture = captureFrom(shots);
  // R50 (S26, S27): by name only, in an order written here and not sorted by any number; a count per area would go stale with every release.
  const areas = [
    { name: t('Estado y textos sin culpa', 'Guilt-free status and texts') },
    { name: t('Primer paso y pasos', 'First step and steps') },
    { name: t('Versión mínima', 'Minimum version') },
    { name: t('Horarios, recurrencia y orden', 'Schedules, recurrence and order') },
    { name: t('Posponer, pausar y reprogramar', 'Snooze, pause and reschedule') },
    { name: t('Edición y cambios sin guardar', 'Editing and unsaved changes') },
    { name: t('Historial, avisos y deshacer', 'History, notices and undo') },
    { name: t('Carga y actualizaciones', 'Loading and updates') }
  ];

  return {
    id: 'tareas-hogar',
    documentTitle: t('Tareas Hogar — reimon.dev'),
    description: t(
      'Tareas Hogar: una lista de tareas del hogar para cabezas que olvidan, se traban o se saturan. Una PWA offline-first diseñada desde la investigación sobre TDAH, autismo y altas capacidades.',
      'Tareas Hogar: a household task list for minds that forget, freeze or get overwhelmed. An offline-first PWA designed from research on ADHD, autism and giftedness.'
    ),
    ...fromPanel(project),
    pitch: t(
      'Una lista de tareas del hogar tranquila, para cabezas que olvidan, se traban o se saturan. Cada decisión de diseño sale de la investigación sobre TDAH, autismo y altas capacidades.',
      'A calm household task list for minds that forget, freeze or get overwhelmed. Every design decision comes from research on ADHD, autism and giftedness.'
    ),
    // R50, R41 (S10): the panel's own callout, never a second copy of its text.
    callout: project.callout,
    capture: capture('th-pending'),
    actions: [
      talkButton(),
      { href: TAREAS_HOGAR_REPOSITORY, label: t('Ver el código en GitHub ↗', 'View the code on GitHub ↗') }
    ],
    // R50 (S13, S14, S15): the first is counted from the areas above; none is kept up to date with the app.
    figures: [
      { value: groupedNumber(areas.length), label: t('áreas de la app con escenarios Gherkin, cada uno probado por mutación', 'areas of the app with Gherkin scenarios, each one tested by mutation') },
      { value: t('4'), label: t('informes de investigación detrás del diseño', 'research reports behind the design') },
      { value: t('0'), label: t('rachas, puntos o contadores de atrasadas', 'streaks, points or overdue counters') },
      { value: t('3'), label: t('funciones retiradas porque no se usaban', 'features retired because nobody used them') }
    ],
    sections: [
      {
        id: 'problem',
        name: t('01 · El problema', '01 · The problem'),
        title: t('Lo difícil no es acordarse: es empezar', 'The hard part is not remembering: it is starting'),
        body: t(
          'Casi todas las apps de tareas dan por hecho que el problema es la memoria. Para muchas personas con TDAH, autismo o altas capacidades, lo difícil es arrancar, y lo segundo es no sentirse mal por lo que quedó atrás. Tareas Hogar está diseñada alrededor de esas dos cosas, para una persona sola o para quienes comparten la casa.',
          'Nearly every task app assumes the problem is memory. For many people with ADHD, autism or giftedness, the hard part is getting started, and the second hardest is not feeling bad about what slipped. Tareas Hogar is designed around both, for one person or for people who share a home.'
        )
      },
      {
        id: 'safety',
        name: t('02 · Diseño basado en evidencia', '02 · Evidence-based design'),
        title: t('Cuatro reglas que salen de la investigación', 'Four rules that come from the research'),
        lead: t(
          'Antes de escribir código reuní cuatro informes sobre investigación publicada: TDAH, autismo, altas capacidades y doble excepcionalidad, y hogares compartidos. Cada hallazgo lleva sus fuentes y la solidez de su evidencia. Toda función respeta estas reglas:',
          'Before writing code I put together four reports on published research: ADHD, autism, giftedness and twice-exceptionality, and shared homes. Every finding carries its sources and the strength of its evidence. Every feature follows these rules:'
        ),
        cuts: [
          { title: t('Empezar cuesta menos', 'Starting costs less'), text: t('Un primer paso concreto y una tarea por vez.', 'A concrete first step, and one task at a time.') },
          { title: t('Cero culpa', 'Zero guilt'), text: t('Sin rachas que se rompen ni contadores de atrasadas que crecen.', 'No streaks to break and no overdue counters that keep growing.') },
          { title: t('Invitar, no ordenar', 'Invite, do not order'), text: t('La persona decide de qué se entera y cuándo; la app no cambia nada por su cuenta.', 'The person decides what they hear about and when; the app changes nothing on its own.') },
          { title: t('Tono adulto', 'Adult tone'), text: t('Sin puntos, medallas ni mascotas: describe hechos, no felicita ni reta.', 'No points, badges or mascots: it states facts, and neither praises nor scolds.') }
        ]
      },
      {
        id: 'advisor',
        name: t('03 · Cómo se usa', '03 · How it works'),
        title: t('Cada tarea dice por dónde empezar', 'Every task says where to start'),
        steps: [
          { lead: t('Primer paso.', 'First step.'), text: t('La fila muestra el primer paso concreto, y las tareas largas avanzan de a un paso con «Hecho».', 'The row shows the first concrete step, and long tasks move forward one step at a time with "Done".') },
          { lead: t('Versión mínima.', 'Minimum version.'), text: t('«Solo el inodoro» también cuenta: «Hice la mínima» la marca como hecha y el historial lo recuerda.', '"Just the toilet" counts too: "I did the minimum" marks it done, and the history remembers it.') },
          { lead: t('Sin culpa.', 'No guilt.'), text: t('Lo atrasado se lee «Tocaba el lunes 13 20:00 · hace 2 días»: un dato, no una advertencia.', 'An overdue task reads "Was due Monday 13 20:00 · 2 days ago": a fact, not a warning.') },
          { lead: t('Vuelve sola.', 'It comes back.'), text: t('Las recurrentes vuelven cada tantos días u horas, o ciertos días de la semana o del mes, con franja horaria si hace falta.', 'Recurring tasks come back every so many days or hours, or on chosen days of the week or month, with a time window when needed.') }
        ],
        capture: capture('th-panel')
      },
      {
        id: 'app',
        name: t('04 · La app', '04 · The app'),
        title: t('Tres pantallas, nada de ruido', 'Three screens, no noise'),
        screens: [
          { ...capture('th-pending'), title: t('Pendientes', 'Pending'), text: t('Lo que toca ahora, con su primer paso y su versión mínima a mano.', 'What is due now, with its first step and its minimum version at hand.') },
          { ...capture('th-panel'), title: t('Panel de tarea', 'Task panel'), text: t('El primer paso, los pasos siguientes y la versión mínima de cada tarea.', 'The first step, the next steps and the minimum version of each task.') },
          { ...capture('th-history'), title: t('Historial', 'History'), text: t('Lo hecho, agrupado por día, con las mínimas marcadas y la opción de deshacer.', 'What was done, grouped by day, with the minimum ones marked and the option to undo.') }
        ]
      },
      {
        id: 'speed',
        name: t('05 · Cómo evoluciona', '05 · How it evolves'),
        title: t('Lo que no se usa, se saca', 'What nobody uses comes out'),
        rows: [
          { tag: t('12 nov', '12 Nov'), text: t('Publicación con licencia AGPL-3.0 y un plan de doce épicas ordenadas a partir de la investigación.', 'Public release under AGPL-3.0, and a plan of twelve epics ordered from the research.') },
          { tag: t('13 nov', '13 Nov'), text: t('Estado sin culpa y primer paso: lo atrasado deja de decir «Atrasada».', 'Guilt-free status and first step: overdue tasks stop saying "Overdue".') },
          { tag: t('15 nov', '15 Nov'), text: t('Versión mínima, que queda marcada en el historial.', 'Minimum version, marked as such in the history.') },
          { tag: t('17 nov', '17 Nov'), text: t('Etiquetas y esfuerzo, fuera: nadie los usaba. Se borraron del código, de los tests y de los datos guardados.', 'Labels and effort removed: nobody used them. They are gone from the code, the tests and the stored data.') },
          { tag: t('20 nov', '20 Nov'), text: t('Las anotaciones, fuera: cada función se evalúa por lo que cuentan quienes la usan y por los datos que ya guarda.', 'Annotations removed: every feature is judged by what its users report and by the data it already stores.') },
          { tag: t('24 nov', '24 Nov'), text: t('Reprogramar en bloque: todas las recurrentes vencidas de una vez, con vista previa y 5 segundos para deshacer.', 'Block rescheduling: every overdue recurring task at once, with a preview and 5 seconds to undo.') }
        ]
      },
      {
        id: 'tested',
        name: t('06 · Cómo está probado', '06 · How it is tested'),
        title: t('Todo probado, de la fila al historial', 'Everything tested, from the row to the history'),
        lead: t(
          'Cada regla está escrita en Gherkin y desarrollada con bdd-pipeline: mutación del código y del Gherkin, complejidad, duplicación y una suite de Playwright contra los emuladores de Firebase.',
          'Every rule is written in Gherkin and developed with bdd-pipeline: code and Gherkin mutation, complexity, duplication, and a Playwright suite against the Firebase emulators.'
        ),
        uses: areas,
        more: pipelinePageLink()
      },
      {
        id: 'stack',
        name: t('07 · Con qué está hecho', '07 · What it is built with'),
        title: t('Funciona sin conexión, en cualquier teléfono', 'It works offline, on any phone'),
        chips: tech('SvelteKit', 'TypeScript', 'Vite', 'Firebase Auth', 'Firestore', 'PWA', 'Vitest', 'Playwright', 'AGPL-3.0'),
        body: t(
          'Funciona sin conexión y sincroniza entre dispositivos cuando vuelve. Trae su propia tipografía, Atkinson Hyperlegible, y sus emoji, así se ve igual en cualquier teléfono. Es software libre: cualquiera puede publicar su propia copia con un proyecto gratuito de Firebase.',
          'It works offline and syncs across devices when the connection comes back. It bundles its own typeface, Atkinson Hyperlegible, and its emoji, so it looks the same on every phone. It is free software: anyone can publish their own copy with a free Firebase project.'
        )
      }
    ],
    contact: contactCall(project,
      t('¿Un producto que tiene que cuidar a quien lo usa?', 'A product that has to look after the people who use it?'),
      t('Puedo diseñarlo desde la evidencia y probarlo regla por regla.', 'I can design it from the evidence and test it rule by rule.'))
  };
}

export const page = tareasHogarPage();
