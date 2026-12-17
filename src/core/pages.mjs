// Copy of the project pages (R48, R49), one entry per project, each text in both languages side by side.
// One template renders any entry, so another project gets a page by adding its data here.
// Addresses are relative to the page, which lives one level below the portfolio.
import { PROFILE, panel, t, tech, textPairs } from './panels.mjs';

const PORTFOLIO = '../';
const panelAddress = (id) => `${PORTFOLIO}#${id}`;

// R48 (S21): a whole number as text, its thousands grouped with a point in Spanish and a comma in English.
export function groupedNumber(number) {
  const en = number.toLocaleString('en-US');
  return t(en.replaceAll(',', '.'), en);
}

// R48 (S28): the usage rows with `share`, the length of each bar: its count over the largest one (1 is the full bar).
export function usageRows(uses) {
  const largest = Math.max(0, ...uses.map((use) => use.count));
  return uses.map((use) => ({ ...use, share: largest ? use.count / largest : 0 }));
}

// R48 (S22): a text cut into parts in order; what stands between backticks is code (role ids), the rest is prose.
export function codeParts(text) {
  return text.split('`').map((part, index) => ({ text: part, code: index % 2 === 1 })).filter((part) => part.text);
}

// R5, R48: the public repository, linked from the project page only.
const BDD_PIPELINE_REPOSITORY = 'https://github.com/reimonlp/bdd-pipeline';

function bddPipelinePage() {
  const project = panel('bdd-pipeline');
  const contactId = 'contacto';
  const roles = project.loop.phases.flatMap((phase) => phase.roles);
  // A project of the portfolio: its badge's count (R40) and its panel.
  const portfolioUse = (id, note) => ({ name: panel(id).title, note, count: panel(id).scenarios, href: panelAddress(id) });
  // The counts with no badge are the `Scenario` lines of each repository's features/ on 2026-12-17.
  // The rows go from the largest count to the smallest (R48).
  const uses = usageRows([
    portfolioUse('neurohogar', t('PWA offline-first para hogares neurodivergentes', 'offline-first PWA for neurodivergent households')),
    { name: t('Este sitio', 'This site'), note: t('el portfolio que estás leyendo', 'the portfolio you are reading'), count: 332, href: PORTFOLIO },
    portfolioUse('proyectos', t('IoT de punta a punta: firmware, gateway y web', 'end-to-end IoT: firmware, gateway and web')),
    portfolioUse('disparate', t('sitio en producción de un taller literario', "a writing workshop's site, live in production")),
    { name: project.title, note: t('se desarrolla con su propia copia estable', 'developed with its own stable copy'), count: 48, href: BDD_PIPELINE_REPOSITORY }
  ].sort((a, b) => b.count - a.count));
  const scenarios = uses.reduce((sum, use) => sum + use.count, 0);

  return {
    id: project.id,
    documentTitle: t('bdd-pipeline — reimon.dev'),
    description: t(
      'bdd-pipeline: una CLI que obliga a los agentes de IA a demostrar su trabajo. Cómo funciona, qué revisa cada gate y dónde se usa.',
      'bdd-pipeline: a CLI that makes AI agents prove their work. How it works, what each gate checks and where it is used.'
    ),
    back: { href: panelAddress(project.id), label: t('← Volver al portfolio', '← Back to the portfolio') },
    chapter: project.chapter,
    eyebrow: project.eyebrow,
    title: project.title,
    highlight: project.highlight,
    pitch: t(
      'Una CLI que obliga a los agentes de IA a demostrar su trabajo: cada rol escribe, un gate determinista lo juzga y el siguiente arranca solo en verde.',
      'A CLI that makes AI agents prove their work: each role writes, a deterministic gate judges it, and the next one starts only on green.'
    ),
    actions: [
      { href: BDD_PIPELINE_REPOSITORY, label: t('Ver el código en GitHub ↗', 'View the code on GitHub ↗') },
      { href: `#${contactId}`, label: t('Hablemos', "Let's talk") }
    ],
    // The project's own figures on 2026-12-17 (R48 names the source of each).
    figures: [
      { value: groupedNumber(scenarios), label: t(`escenarios Gherkin verificados en ${uses.length} proyectos`, `verified Gherkin scenarios across ${uses.length} projects`) },
      { value: groupedNumber(roles.length), label: t('roles, cada uno con su propio gate', 'roles, each with its own gate') },
      { value: groupedNumber(0), label: t('dependencias en tiempo de ejecución', 'runtime dependencies') },
      { value: groupedNumber(163), label: t('commits en 6 semanas', 'commits in 6 weeks') }
    ],
    sections: [
      {
        id: 'problem',
        name: t('01 · El problema', '01 · The problem'),
        title: t('Que un agente diga «listo» no prueba nada', 'An agent saying "done" proves nothing'),
        body: t(
          'Los agentes de IA escriben código en minutos, pero su propia evaluación no es evidencia: pueden dar por terminada una tarea con tests que no verifican nada o con un requisito a medias. Diseñé bdd-pipeline para reemplazar la confianza por verificación. Entre cada par de roles hay un gate escrito en código, no un modelo, que decide si el trabajo avanza.',
          'AI agents write code in minutes, but their own assessment is not evidence: they can call a task finished with tests that verify nothing or a requirement half met. I designed bdd-pipeline to replace trust with verification. Between every pair of roles sits a gate written in code, not a model, that decides whether the work moves on.'
        )
      },
      {
        id: 'how',
        name: t('02 · Cómo funciona', '02 · How it works'),
        title: t('Dos cadenas de roles y mi aprobación en el medio', 'Two chains of roles and my approval in between'),
        // Each step reads "lead text"; codeParts() splits its role ids from the prose.
        steps: [
          { lead: t('Especificar.', 'Specify.'), text: t(
            '`analyst` detecta las decisiones abiertas y me las pregunta; `spec-writer` las convierte en reglas y `gherkin-writer` en escenarios ejecutables.',
            '`analyst` finds the open decisions and asks me about them; `spec-writer` turns them into rules and `gherkin-writer` into executable scenarios.'
          ) },
          { lead: t('Aprobar.', 'Approve.'), text: t(
            'No se escribe una línea de código hasta que apruebo los escenarios.',
            'Not a line of code is written until I approve the scenarios.'
          ) },
          { lead: t('Implementar.', 'Build.'), text: t(
            'Siete roles, de `core` a `qa`, trabajan por turnos en un worktree compartido, cada uno desde el commit del anterior. Mientras tanto, la feature siguiente ya se puede especificar.',
            "Seven roles, from `core` to `qa`, work in turns in a shared worktree, each from the previous one's commit. Meanwhile, the next feature can already be specified."
          ) },
          { lead: t('Corregir.', 'Fix.'), text: t(
            'Si QA encuentra un problema, la cadena se reabre desde el rol afectado.',
            'If QA finds a problem, the chain reopens from the affected role.'
          ) }
        ],
        // The window frame around the panel's case diagram (`loop` of the panel with the page's id).
        caption: t('un caso típico, cuadro por cuadro', 'a typical case, frame by frame')
      },
      {
        id: 'gates',
        name: t('03 · Los gates', '03 · The gates'),
        title: t('Qué revisa cada gate', 'What each gate checks'),
        lead: t(
          'Cada rol tiene sus propios pasos, definidos en la configuración del proyecto. Si uno falla, el rol vuelve con el primer error a la vista; al segundo intento fallido, lo toma un modelo más potente o me pregunta.',
          "Each role has its own steps, defined in the project's configuration. If one fails, the role comes back with the first error in view; after a second failed attempt, a stronger model takes over or it asks me."
        ),
        cards: [
          { title: t('Tests'), text: t(
            'Unitarios y de aceptación: cada escenario Gherkin corre contra el código real.',
            'Unit and acceptance: every Gherkin scenario runs against the real code.'
          ) },
          { title: t('Mutación del código', 'Code mutation'), text: t(
            'Altera las líneas que cambió la feature. Un mutante que sobrevive es un test que falta.',
            'It alters the lines the feature changed. A surviving mutant is a missing test.'
          ) },
          { title: t('Mutación del Gherkin', 'Gherkin mutation'), text: t(
            'Altera los ejemplos de los escenarios y encuentra los que ningún test verifica de verdad.',
            'It alters the examples of the scenarios and finds the ones no test truly verifies.'
          ) },
          { title: t('Complejidad y duplicación', 'Complexity and duplication'), text: t(
            'CRAP ≤ 10 en cada función y nada de código duplicado.',
            'CRAP ≤ 10 in every function and no duplicated code.'
          ) },
          { title: t('Superficie', 'Surface'), text: t(
            'Cada rol solo toca los archivos que le corresponden.',
            'Each role touches only the files that belong to it.'
          ) },
          { title: t('Firma', 'Signature'), text: t(
            'Cada commit lleva el rol que lo hizo, y el gate lo verifica.',
            'Every commit carries the role that made it, and the gate verifies it.'
          ) }
        ]
      },
      {
        id: 'speed',
        name: t('04 · Velocidad', '04 · Speed'),
        title: t('Rápido, sin saltear controles', 'Fast, without skipping checks'),
        rows: [
          { tag: t('ya pasó, no se repite', 'already passed, never repeated'), text: t(
            'Un gate que ya pasó en un commit no vuelve a correr, y los archivos que ya pasaron en la feature se saltean.',
            'A gate that already passed on a commit does not run again, and files that already passed in the feature are skipped.'
          ) },
          { tag: t('mutate'), text: t(
            'La mutación se limita a las líneas cambiadas, corta en el primer test que falla y no repite mutantes ya eliminados.',
            'Mutation is limited to the changed lines, stops at the first failing test and does not repeat mutants already killed.'
          ) },
          { tag: t('acceptance-mutate'), text: t(
            'La mutación del Gherkin corre en el mismo proceso, cada worker en su propia copia del proyecto, y puede repetir solo los mutantes que sobrevivieron: en una feature de este sitio bajó de 42 s a 2 s.',
            'Gherkin mutation runs in-process, each worker in its own copy of the project, and can rerun only the mutants that survived: on a feature of this site it went from 42 s to 2 s.'
          ) },
          { tag: t('skip'), text: t(
            'Un rol sin trabajo se saltea con un commit vacío que su gate verifica igual.',
            'A role with no work is skipped with an empty commit that its gate verifies all the same.'
          ) },
          { tag: t('roles.parallel'), text: t(
            'Los roles independientes corren en paralelo, cada uno en su propio worktree.',
            'Independent roles run in parallel, each in its own worktree.'
          ) },
          { tag: t('eta'), text: t(
            'Estima cuánto falta por rol con tiempos medidos y registra cuánto se desvió cada estimación.',
            'It estimates the time left for each role from measured timings and records how far each estimate was off.'
          ) },
          { tag: t('init --preset'), text: t(
            'Arranca en proyectos TypeScript, Flutter o Python con la configuración de su stack.',
            "It starts on TypeScript, Flutter or Python projects with their stack's configuration."
          ) }
        ]
      },
      {
        id: 'used',
        name: t('05 · En uso', '05 · In use'),
        title: t('Dónde se usa', 'Where it is used'),
        lead: t(
          'Todo lo que lleva el sello de bdd-pipeline en este portfolio pasó por estos gates.',
          'Everything that carries the bdd-pipeline seal in this portfolio went through these gates.'
        ),
        uses
      },
      {
        id: 'stack',
        name: t('06 · Con qué está hecho', '06 · What it is built with'),
        title: t('TypeScript sin build, sin dependencias', 'TypeScript with no build step, no dependencies'),
        chips: tech('TypeScript', 'Node 24', 'Claude Code', 'Gherkin / APS', 'Vitest', 'Mutation testing', 'GPLv3'),
        body: t(
          'Corre TypeScript directo sobre Node 24, sin paso de compilación. Se apoya en la Acceptance Pipeline Specification y en las herramientas de calidad de Robert C. Martin (Uncle Bob), y se desarrolla con su propia copia estable: cada feature de bdd-pipeline pasó por sus propios gates.',
          'It runs TypeScript directly on Node 24, with no compilation step. It builds on the Acceptance Pipeline Specification and on the quality tools of Robert C. Martin (Uncle Bob), and is developed with its own stable copy: every bdd-pipeline feature went through its own gates.'
        )
      }
    ],
    contact: {
      id: contactId,
      title: t('¿Tu equipo trabaja con agentes de IA?', 'Does your team work with AI agents?'),
      text: t('Puedo ayudarte a que lo que entregan llegue probado.', 'I can help make sure what they deliver arrives tested.'),
      actions: [
        { href: `mailto:${PROFILE.email}`, label: t(PROFILE.email) },
        { href: panelAddress(project.id), label: t('Volver al portfolio', 'Back to the portfolio') }
      ]
    }
  };
}

function germinatorPage() {
  const project = panel('proyectos');
  const scenarios = groupedNumber(project.scenarios);
  const contactId = 'contacto';
  // A capture of the panel, with the panel's own description (R17, R45).
  const capture = (name) => {
    const { src, alt } = project.shots.find((shot) => shot.src.endsWith(`/${name}.webp`));
    return { src, alt };
  };
  // The `Scenario` lines of the repository's features/ on 2026-12-17, by area; they add up to the badge's count (R49).
  const areas = usageRows([
    { name: t('Asesor con IA', 'AI advisor'), count: 298 },
    { name: t('Cámara y timelapse', 'Camera and timelapse'), count: 188 },
    { name: t('Plantas', 'Plants'), count: 145 },
    { name: t('Telemetría y energía', 'Telemetry and energy'), count: 137 },
    { name: t('Relés y escrituras firmadas', 'Relays and signed writes'), count: 102 },
    { name: t('Control de clima', 'Climate control'), count: 64 },
    { name: t('Alertas', 'Alerts'), count: 63 },
    { name: t('Seguridad de actuadores', 'Actuator safety'), count: 62 },
    { name: t('Programas agronómicos', 'Growing programmes'), count: 41 }
  ]);

  return {
    id: 'germinator',
    documentTitle: t('Germinator — reimon.dev'),
    description: t(
      'Germinator: un germinador que se cuida solo. Firmware propio en un ESP32-C3, un teléfono reciclado como servidor y una web app con asesor de IA.',
      'Germinator: a germination chamber that looks after itself. My own firmware on an ESP32-C3, a recycled phone as the server and a web app with an AI advisor.'
    ),
    back: { href: panelAddress(project.id), label: t('← Volver al portfolio', '← Back to the portfolio') },
    chapter: project.chapter,
    eyebrow: project.eyebrow,
    title: project.title,
    pitch: t(
      'Un germinador que se cuida solo: una placa con firmware propio sostiene el clima, un teléfono reciclado hace de servidor y todo se maneja desde el celular.',
      'A germination chamber that looks after itself: a board with my own firmware holds the climate, a recycled phone is the server, and everything is run from a phone.'
    ),
    capture: capture('clima-mobile'),
    actions: [
      { href: `#${contactId}`, label: t('Hablemos', "Let's talk") },
      { href: `${PORTFOLIO}bdd-pipeline/`, label: t('Cómo lo pruebo', 'How I test it') }
    ],
    figures: [
      { value: scenarios, label: t('escenarios Gherkin en 9 áreas del sistema', 'Gherkin scenarios across 9 areas of the system') },
      { value: t('2 s'), label: t('entre un control de seguridad y el siguiente', 'between one safety check and the next') },
      { value: t('5'), label: t('condiciones que cortan el calefactor por sí solas', 'conditions that each cut the heater on their own') },
      { value: t('90 días', '90 days'), label: t('de historial de clima, minuto a minuto', 'of climate history, minute by minute') }
    ],
    sections: [
      {
        id: 'problem',
        name: t('01 · El problema', '01 · The problem'),
        title: t('Un calefactor de 250 W no puede depender del wifi', 'A 250 W heater cannot depend on the Wi-Fi'),
        body: t(
          'Una plántula necesita calor, luz y humedad estables las 24 horas, en un ambiente que en invierno ronda los 4 °C. Automatizarlo es fácil; lo difícil es que siga siendo seguro cuando se cae la red, falla un sensor o alguien toca el botón equivocado. Germinator está diseñado alrededor de esos casos.',
          'A seedling needs steady heat, light and humidity around the clock, in a room that drops to about 4 °C in winter. Automating that is easy; the hard part is keeping it safe when the network goes down, a sensor fails or someone presses the wrong button. Germinator is designed around those cases.'
        )
      },
      {
        id: 'cabinet',
        name: t('02 · El gabinete', '02 · The cabinet'),
        title: t('Un clima completo en un gabinete hecho a medida', 'A complete climate in a cabinet built to measure'),
        // The 3D render; each part's marker is where it sits on the image, in percent of its width (x) and height (y).
        figure: {
          src: 'assets/site/germinator-gabinete.webp',
          alt: t('Modelo 3D del gabinete de Germinator', "3D model of Germinator's cabinet"),
          caption: t('Con un lateral abierto para ver el interior.', 'With one side cut open to show the inside.')
        },
        parts: [
          {
            lead: t('Calefactor infrarrojo de 250 W.', '250 W infrared heater.'),
            text: t('En el centro y apuntando hacia abajo. Pasa por los cinco cortes de seguridad.', 'In the middle, pointing down. It goes through the five safety cuts.'),
            marker: { x: 50.8, y: 22.6 }
          },
          {
            lead: t('Ocho focos LED de cultivo.', 'Eight LED grow bulbs.'),
            text: t('Dos grupos de cuatro, a cada lado del calefactor.', 'Two groups of four, one on each side of the heater.'),
            marker: { x: 28.2, y: 38.3 }
          },
          {
            lead: t('Extractor de 120 mm a 3.000 rpm.', '120 mm exhaust fan at 3,000 rpm.'),
            text: t('Lo maneja un relé: renueva el aire y baja la temperatura cuando se pasa del rango.', 'A relay drives it: it renews the air and brings the temperature down when it goes over the range.'),
            marker: { x: 75.4, y: 33.9 }
          },
          {
            lead: t('ESP32-C3 y relés.', 'ESP32-C3 and relays.'),
            text: t('La placa decide; los relés encienden y cortan la potencia.', 'The board decides; the relays switch the power on and off.'),
            marker: { x: 41.1, y: 26.4 }
          },
          {
            lead: t('El teléfono servidor.', 'The server phone.'),
            text: t('Guarda el historial, sirve la web app y saca el timelapse desde su brazo.', 'It keeps the history, serves the web app and takes the timelapse from its arm.'),
            marker: { x: 65.1, y: 51.7 }
          },
          {
            lead: t('Dos ventiladores de entrada de 80 mm a 5.000 rpm.', 'Two 80 mm intake fans at 5,000 rpm.'),
            text: t('Abajo y del lado opuesto al extractor, siempre encendidos: el aire fresco cruza todo el gabinete antes de salir.', 'Low on the side opposite the exhaust and always on: fresh air crosses the whole cabinet before it leaves.'),
            marker: { x: 31.1, y: 76.6 }
          }
        ]
      },
      {
        id: 'layers',
        name: t('03 · Arquitectura', '03 · Architecture'),
        title: t('Cada capa sigue funcionando si se cae la de arriba', 'Each layer keeps working if the one above goes down'),
        layers: [
          {
            kind: t('Interfaz', 'Interface'),
            title: t('Web app'),
            text: t('TypeScript, instalable en el celular. Muestra el clima en vivo, las plantas, la energía y la cámara.', 'TypeScript, installable on a phone. It shows the live climate, the plants, the energy use and the camera.'),
            when: t('Si se cae', 'If it goes down'),
            then: t('El cultivo ni se entera.', 'The plants never notice.'),
            link: t('HTTPS en casa · Tailscale desde afuera', 'HTTPS at home · Tailscale from outside')
          },
          {
            kind: t('Gateway'),
            title: t('Moto E5 con Arch Linux ARM', 'Moto E5 running Arch Linux ARM'),
            text: t('Un teléfono en desuso convertido en servidor: historial en Python, timelapse con su propia cámara, alertas y el asesor con Gemini.', 'A retired phone turned into a server: history in Python, timelapse with its own camera, alerts and the Gemini-powered advisor.'),
            when: t('Si se cae', 'If it goes down'),
            then: t('La placa conserva su configuración y sigue regulando.', 'The board keeps its settings and goes on regulating.'),
            link: t('Cada orden viaja firmada con HMAC-SHA256 y vale una sola vez', 'Every command travels signed with HMAC-SHA256 and is valid only once')
          },
          {
            kind: t('Control'),
            title: t('ESP32-C3 con firmware en C++', 'ESP32-C3 with C++ firmware'),
            text: t('Lee el sensor, decide y acciona. No necesita internet para sostener la temperatura ni para protegerse.', 'It reads the sensor, decides and acts. It needs no internet to hold the temperature or to protect itself.'),
            when: t('Si se reinicia', 'If it restarts'),
            then: t('Arranca con todo apagado y retoma en automático.', 'It starts with everything off and resumes on its own.'),
            parts: [t('Sensor de temperatura y humedad', 'Temperature and humidity sensor'), t('Calefactor 250 W', '250 W heater'), t('Luces', 'Lights'), t('Extractor', 'Extractor fan')]
          }
        ]
      },
      {
        id: 'safety',
        name: t('04 · Seguridad', '04 · Safety'),
        title: t('Cinco motivos para cortar, ninguno para saltearlos', 'Five reasons to cut the heat, none to skip them'),
        lead: t(
          'Toda orden de calor, sea automática, manual o de la IA, pasa por la misma compuerta en el firmware. Se evalúan en este orden y basta con una.',
          'Every request for heat, whether automatic, manual or from the AI, goes through the same gate in the firmware. They are checked in this order, and one is enough.'
        ),
        cuts: [
          { title: t('Sensor sin lectura válida', 'No valid sensor reading'), text: t('Cuatro lecturas malas seguidas, unos 8 segundos, y el calor se apaga.', 'Four bad readings in a row, about 8 seconds, and the heat goes off.') },
          { title: t('Sensor trabado', 'Stuck sensor'), text: t('Tras 6 minutos de calor, si la temperatura no subió medio grado, el dato no es confiable.', 'After 6 minutes of heat, if the temperature has not risen half a degree, the reading cannot be trusted.') },
          { title: t('Sobretemperatura', 'Overheating'), text: t('Corta el calor y prende el extractor hasta volver al rango.', 'It cuts the heat and runs the extractor fan until the temperature is back in range.') },
          { title: t('Pausa obligatoria', 'Mandatory pause'), text: t('30 segundos de descanso después de cada tanda.', '30 seconds of rest after every run.') },
          { title: t('Tope continuo', 'Continuous limit'), text: t('Nunca más de 3 minutos seguidos, lo haya prendido quien lo haya prendido.', 'Never more than 3 minutes in a row, whoever turned it on.') }
        ],
        // A full-heat run as the firmware drives it: `on` and `off` in seconds, drawn `runs` times.
        cycle: {
          on: 180, off: 30, runs: 4,
          label: t('3 min'),
          caption: t(
            'El calefactor a pleno: tandas de 3 minutos con 30 segundos de pausa, hasta llegar a la temperatura máxima.',
            'The heater at full demand: 3-minute runs with 30-second pauses, until it reaches the maximum temperature.'
          )
        }
      },
      {
        id: 'advisor',
        name: t('05 · Asesor', '05 · Advisor'),
        title: t('La IA propone, una persona decide', 'The AI proposes, a person decides'),
        steps: [
          { lead: t('Mira.', 'It looks.'), text: t('Antes de diagnosticar, busca en el timelapse un cuadro con las luces encendidas y revisa maceta por maceta.', 'Before diagnosing, it finds a timelapse frame taken with the lights on and checks pot by pot.') },
          { lead: t('Fundamenta.', 'It shows its sources.'), text: t('Cada número sale del estado en vivo o del historial, con su unidad y su fuente.', 'Every number comes from the live state or the history, with its unit and its source.') },
          { lead: t('Propone.', 'It proposes.'), text: t('Un cambio llega como una tarjeta con su motivo. Nada se ejecuta hasta que una persona toca «Aplicar».', 'A change arrives as a card with its reason. Nothing runs until a person taps "Apply".') },
          { lead: t('Tiene un techo.', 'It has a ceiling.'), text: t('El gateway rechaza toda propuesta fuera de rango: la IA no puede subir los topes térmicos por encima de 32 °C.', 'The gateway rejects any proposal out of range: the AI cannot raise the thermal limits above 32 °C.') }
        ],
        capture: capture('asesor-mobile')
      },
      {
        id: 'app',
        name: t('06 · La app', '06 · The app'),
        title: t('Todo el cultivo en el bolsillo', 'The whole grow in your pocket'),
        screens: [
          { ...capture('clima-mobile'), title: t('Clima', 'Climate'), text: t('Temperatura, humedad y VPD contra el rango del programa activo.', 'Temperature, humidity and VPD against the range of the active programme.') },
          { ...capture('plantas-mobile'), title: t('Plantas', 'Plants'), text: t('Cada maceta con su etapa, su edad y su próximo trasplante.', 'Every pot with its stage, its age and its next transplant.') },
          { ...capture('energia-mobile'), title: t('Energía', 'Energy'), text: t('Lo gastado, la proyección del período y qué equipo consume más.', 'What was spent, the projection for the period and which device uses the most.') },
          { ...capture('clima-historial-mobile'), title: t('Historial', 'History'), text: t('Cada cambio con su valor anterior y un botón para revertirlo.', 'Every change with its previous value and a button to revert it.') }
        ]
      },
      {
        id: 'tested',
        name: t('07 · Cómo está probado', '07 · How it is tested'),
        title: t(`${scenarios.es} escenarios, del relé a la pantalla`, `${scenarios.en} scenarios, from the relay to the screen`),
        lead: t(
          'Cada regla está escrita en Gherkin y desarrollada con bdd-pipeline: firmware, gateway y web comparten la misma especificación. Los escenarios del asesor todavía están en validación.',
          "Every rule is written in Gherkin and developed with bdd-pipeline: firmware, gateway and web share one specification. The advisor's scenarios are still being validated."
        ),
        uses: areas,
        more: { href: `${PORTFOLIO}bdd-pipeline/`, label: t('Ver cómo funciona bdd-pipeline →', 'See how bdd-pipeline works →') }
      },
      {
        id: 'stack',
        name: t('08 · Con qué está hecho', '08 · What it is built with'),
        title: t('Todas las capas, un solo autor', 'Every layer, a single author'),
        chips: tech('C++', 'ESP32-C3', 'PlatformIO', 'KiCad', 'Python', 'SQLite', 'Arch Linux ARM', 'TypeScript', 'Vite', 'Gemini', 'Web Push', 'Tailscale'),
        body: t(
          'Diseñé la placa, escribí el firmware, el servidor y la web. La lógica de seguridad no depende del hardware, así que se prueba en la computadora antes de llegar a la placa.',
          'I designed the board and wrote the firmware, the server and the web app. The safety logic does not depend on the hardware, so it is tested on a computer before it reaches the board.'
        )
      }
    ],
    contact: {
      id: contactId,
      title: t('¿Un proyecto que cruza hardware y software?', 'A project that spans hardware and software?'),
      text: t('Puedo llevarlo de la placa a la pantalla.', 'I can take it from the board to the screen.'),
      actions: [
        { href: `mailto:${PROFILE.email}`, label: t(PROFILE.email) },
        { href: panelAddress(project.id), label: t('Volver al portfolio', 'Back to the portfolio') }
      ]
    }
  };
}

// R48 (S2, S16): the projects with a page of their own; each is served at `<id>/`.
export const PAGES = [bddPipelinePage(), germinatorPage()];

// R48 (S16): the page of a project by its address; undefined when it has none.
export const projectPage = (id) => PAGES.find((page) => page.id === id);

// R48 (S16): every { es, en } pair of a project page, wherever it is nested.
export const pageStrings = (page) => textPairs(page);
