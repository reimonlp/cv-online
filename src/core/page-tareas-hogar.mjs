// The data of the project page served at `tareas-hogar/`, in both languages. The browser loads this module on that page only.
// The page behaves as one of the app's tasks: it has a minimum version and a first step, the visitor does a chore in a row
// of the app, and what comes after keeps the app's own rules: one thing at a time, facts and no noise.
import { captureFrom, contactCall, fromPanel, pipelinePageLink, talkButton } from './page-parts.mjs';
import { panel, shot, t, tech } from './panels.mjs';

// R50: only this page links the repository (R5).
const TAREAS_HOGAR_REPOSITORY = 'https://github.com/neurohogar/tareas-hogar';

function tareasHogarPage() {
  const project = panel('tareas-hogar');
  const capture = captureFrom([
    ...project.shots,
    shot('th-panel.webp', t('Panel de tarea con primer paso, otros pasos y versión mínima', 'Task panel with first step, further steps and minimum version'), t('Panel · pasos y mínima', 'Panel · steps and minimum')),
    shot('th-history.webp', t('Historial agrupado por día con una mínima marcada', 'History grouped by day with one minimum marked'), t('Historial · agrupado por día', 'History · grouped by day'))
  ]);

  return {
    id: 'tareas-hogar',
    documentTitle: t('Tareas Hogar — reimon.dev'),
    description: t(
      'Tareas Hogar: una lista de tareas del hogar para cabezas que olvidan, se traban o se saturan. Una PWA offline-first diseñada desde la investigación sobre TDAH, autismo y altas capacidades.',
      'Tareas Hogar: a household task list for minds that forget, freeze or get overwhelmed. An offline-first PWA designed from research on ADHD, autism and giftedness.'
    ),
    ...fromPanel(project),
    pitch: t(
      'Una lista de tareas del hogar para cabezas que olvidan, se traban o se saturan. La diseñé desde la investigación sobre TDAH, autismo y altas capacidades, y la desarrollé de punta a punta.',
      'A household task list for minds that forget, freeze or get overwhelmed. I designed it from research on ADHD, autism and giftedness, and built it end to end.'
    ),
    capture: capture('th-pending'),
    // The page as one of the app's tasks: what is enough, and where to start.
    start: {
      minimum: { lead: t('Mínima:', 'Minimum:'), text: t('quedarte con esas dos frases.', 'keep those two sentences.'), action: talkButton() },
      first: { lead: t('Primer paso:', 'First step:'), text: t('lavar la ropa, acá abajo.', 'do the laundry, right below.'), action: { href: '#tarea', label: t('Empezar ↓', 'Start ↓') } }
    },
    chore: {
      id: 'tarea',
      title: t('Lo difícil no es acordarse: es empezar', 'The hard part is not remembering: it is starting'),
      lead: t(
        'Casi todas las apps de tareas dan por hecho que el problema es la memoria. Para muchas personas, lo que cuesta es arrancar. Esta es una fila de la app. Probala.',
        'Nearly every task app assumes the problem is memory. For many people, the hard part is getting started. This is a row of the app. Try it.'
      ),
      name: t('Lavar la ropa', 'Do the laundry'),
      check: t('Completar Lavar la ropa', 'Complete Do the laundry'),
      stepLead: t('Primer paso:', 'First step:'),
      laterLead: t('Paso:', 'Step:'),
      steps: [t('Separar la ropa blanca', 'Set the whites apart'), t('Poner el lavarropas', 'Start the washing machine'), t('Colgar la ropa', 'Hang the clothes')],
      done: t('Hecho', 'Done'),
      previous: t('Paso anterior', 'Previous step'),
      minimum: { lead: t('Mínima:', 'Minimum:'), text: t('Solo una carga', 'Just one load'), action: t('Hice la mínima', 'I did the minimum') },
      back: { lead: t('Vuelve el', 'Back on'), distance: t('en 7 días', 'in 7 days') },
      undo: t('Deshacer', 'Undo'),
      // Why the row is as it is, said beside it at each moment.
      reasons: {
        steps: [
          t('Un solo paso a la vista, el más chico. Verlos todos juntos devuelve el agobio.', 'Only one step in view, the smallest. Seeing them all at once brings the overwhelm back.'),
          t('El siguiente aparece recién cuando hace falta.', 'The next one shows up only when it is needed.'),
          t('Queda el último. Y si hoy no da para más, la mínima también cuenta.', 'One left. And if that is all you have today, the minimum counts too.')
        ],
        whole: t('Sin confeti ni puntos. La app dice qué pasó y cuándo vuelve.', 'No confetti, no points. The app says what happened and when it comes back.'),
        minimum: t('Una carga también es lavar la ropa. Queda anotada como mínima, no como un fracaso.', 'One load is doing the laundry too. It is logged as a minimum, not as a failure.')
      },
      history: { title: t('Historial', 'History'), empty: t('Todavía no completaste nada', 'You haven’t completed anything yet'), today: t('Hoy', 'Today'), minimum: t('Mínima', 'Minimum') }
    },
    late: {
      id: 'atraso',
      title: t('¿Y si se pasó la fecha?', 'And when the date slips by?'),
      line: { due: t('Tocaba el lunes 13 20:00', 'Was due Monday 13 20:00'), ago: t('hace 2 días', '2 days ago') },
      text: t(
        'Un dato, no una advertencia. Sin rojo y sin un contador que crece. Antes decía «Atrasada»: fue lo primero que la investigación me hizo cambiar.',
        'A fact, not a warning. No red, and no counter that keeps growing. It used to say “Overdue”: that was the first thing the research made me change.'
      )
    },
    rules: {
      id: 'evidencia',
      title: t('Cuatro reglas, con su evidencia a la vista', 'Four rules, with their evidence in plain sight'),
      lead: t(
        'Antes de diseñar esta versión reuní cuatro informes con más de cien fuentes, sobre TDAH, autismo, altas capacidades y hogares compartidos. Cada hallazgo dice qué tan firme es.',
        'Before designing this version I put together four reports with over a hundred sources, on ADHD, autism, giftedness and shared homes. Every finding says how solid it is.'
      ),
      items: [
        { title: t('Ni puntos ni premios', 'No points, no prizes'), strength: t('Evidencia fuerte.', 'Strong evidence.'), text: t('En 128 experimentos, los premios prometidos bajaron la motivación propia. La app describe lo que hiciste y nada más.', 'Across 128 experiments, promised rewards lowered people’s own motivation. The app states what you did and nothing else.') },
        { title: t('Hacer menos también cuenta', 'Doing less counts too'), strength: t('Evidencia fuerte.', 'Strong evidence.'), text: t('El miedo a hacerlo mal va de la mano con postergar. Por eso cada tarea puede tener una versión mínima.', 'Fear of doing it badly goes hand in hand with putting it off. That is why every task can have a minimum version.') },
        { title: t('Ninguna racha', 'No streaks'), strength: t('Evidencia moderada.', 'Moderate evidence.'), text: t('Las rachas motivan hasta que se cortan. Cuando se cortan, la gente tiende a abandonar.', 'Streaks motivate until they break. When they break, people tend to quit.') },
        { title: t('Un paso por vez', 'One step at a time'), strength: t('Evidencia moderada, indirecta.', 'Moderate, indirect evidence.'), text: t('Planificar en pasos ayuda. Que alcance con mostrar solo el primero no lo probó ningún ensayo que haya encontrado.', 'Planning in steps helps. That showing only the first is enough has not been tested by any trial I found.') }
      ],
      unknown: t(
        'Lo que no encontré estudiado: las tareas del hogar en adultos con altas capacidades. Ahí la app es una hipótesis, y la pone a prueba el uso.',
        'What I found no study of: household chores in gifted adults. There the app is a hypothesis, and daily use puts it to the test.'
      )
    },
    screens: {
      id: 'pantallas',
      title: t('Tres pantallas. La primera ya la usaste.', 'Three screens. You have already used the first.'),
      items: [
        { ...capture('th-panel'), title: t('Tarea', 'Task'), text: t('Los pasos y la versión mínima los escribe cada persona, con sus palabras.', 'Each person writes the steps and the minimum version, in their own words.') },
        { ...capture('th-history'), title: t('Historial', 'History'), text: t('Responde «¿cuándo limpié el baño por última vez?». Todo se puede borrar.', 'It answers “when did I last clean the bathroom?”. Everything can be deleted.') }
      ]
    },
    removed: {
      id: 'fuera',
      title: t('Lo que no se usa, se saca', 'What nobody uses comes out'),
      lead: t(
        'En noviembre saqué tres funciones terminadas y probadas. No quedaron escondidas: se borraron del código, de los tests y de los datos guardados.',
        'In November I removed three finished, tested features. They were not hidden: they were deleted from the code, the tests and the stored data.'
      ),
      items: [
        { name: t('Etiquetas', 'Labels'), why: t('Nadie las usaba.', 'Nobody used them.') },
        { name: t('Nivel de esfuerzo', 'Effort level'), why: t('Tampoco.', 'Nobody used it either.') },
        { name: t('Anotaciones', 'Annotations'), why: t('No ayudaban y se prestaban a confusión.', 'They did not help, and they were ambiguous.') }
      ]
    },
    made: {
      id: 'hecha',
      title: t('Cómo está hecha', 'How it is made'),
      texts: [
        t('Funciona sin conexión y sincroniza entre dispositivos cuando vuelve. Trae su propia tipografía, Atkinson Hyperlegible, dibujada para que ninguna letra se confunda con otra. Es la que estás leyendo.', 'It works offline and syncs across devices when the connection comes back. It bundles its own typeface, Atkinson Hyperlegible, drawn so that no letter is mistaken for another. It is the one you are reading.'),
        t('Cada regla está escrita en Gherkin y probada por mutación, con una suite de Playwright contra los emuladores de Firebase. Es software libre: cualquiera puede publicar su propia copia.', 'Every rule is written in Gherkin and tested by mutation, with a Playwright suite against the Firebase emulators. It is free software: anyone can publish their own copy.')
      ],
      chips: tech('SvelteKit', 'TypeScript', 'Vite', 'Firebase Auth', 'Firestore', 'PWA', 'Vitest', 'Playwright', 'AGPL-3.0'),
      links: [{ href: TAREAS_HOGAR_REPOSITORY, label: t('Ver el código en GitHub ↗', 'View the code on GitHub ↗') }, pipelinePageLink()]
    },
    contact: contactCall(project,
      t('¿Un producto que tiene que cuidar a quien lo usa?', 'A product that has to look after the people who use it?'),
      t('Puedo diseñarlo desde la evidencia y probarlo regla por regla.', 'I can design it from the evidence and test it rule by rule.'))
  };
}

export const page = tareasHogarPage();
