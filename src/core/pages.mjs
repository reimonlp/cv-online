// Copy of the project pages (R48, R49), one entry per project, each text in both languages side by side.
// One template renders any entry, so another project gets a page by adding its data here.
// Addresses are relative to the page, which lives one level below the portfolio.
import { PROFILE, margaritaReceipt, panel, shot, site, t, tech, textPairs } from './panels.mjs';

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
  // A project of the portfolio: its name and its panel. No scenario count: it would change with every feature of the project.
  const portfolioUse = (id, note) => ({ name: panel(id).title, note, href: panelAddress(id) });
  // In a fixed order, written here, not sorted by any count.
  const uses = [
    portfolioUse('proyectos', t('IoT de punta a punta: firmware, gateway y web', 'end-to-end IoT: firmware, gateway and web')),
    portfolioUse('neurohogar', t('PWA offline-first para hogares neurodivergentes', 'offline-first PWA for neurodivergent households')),
    { name: t('Este sitio', 'This site'), note: t('el portfolio que estás leyendo', 'the portfolio you are reading'), href: PORTFOLIO },
    portfolioUse('disparate', t('sitio en producción de un taller literario', "a writing workshop's site, live in production")),
    portfolioUse('menu', t('PWA de recetas compartidas en tiempo real', 'a PWA for recipes shared in real time')),
    { name: project.title, note: t('se desarrolla con su propia copia estable', 'developed with its own stable copy'), href: BDD_PIPELINE_REPOSITORY }
  ];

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
    // The run's summary: counted from the page's own data or fixed by the design, so none goes stale with time.
    figures: [
      { value: groupedNumber(uses.length), label: t('proyectos que lo usan, este sitio incluido', 'projects that use it, this site included') },
      { value: groupedNumber(roles.length), label: t('roles, cada uno con su propio gate', 'roles, each with its own gate') },
      { value: groupedNumber(1), label: t('aprobación humana, la mía, antes de escribir código', 'human approval, mine, before any code is written') },
      { value: groupedNumber(0), label: t('dependencias en tiempo de ejecución', 'runtime dependencies') }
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
          // The approval is the human gate (amber), marked here so the look does not depend on the order.
          { lead: t('Aprobar.', 'Approve.'), gate: 'human', text: t(
            'No se escribe una línea de código hasta que apruebo los escenarios.',
            'Not a line of code is written until I approve the scenarios.'
          ) },
          { lead: t('Implementar.', 'Build.'), text: t(
            'Los roles de implementación, de `core` a `qa`, trabajan por turnos en un worktree compartido, cada uno desde el commit del anterior. Mientras tanto, la feature siguiente ya se puede especificar.',
            "The build roles, from `core` to `qa`, work in turns in a shared worktree, each from the previous one's commit. Meanwhile, the next feature can already be specified."
          ) },
          // The way back: QA sends the chain back to the role at fault.
          { lead: t('Corregir.', 'Fix.'), gate: 'loop', text: t(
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
        // The head of the checks panel; the layout adds how many passed, counted from the cards.
        summary: t('Todos los gates en verde', 'All gates green'),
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
        chips: tech('TypeScript', 'Node.js', 'Claude Code', 'Gherkin / APS', 'Vitest', 'Mutation testing', 'GPLv3'),
        body: t(
          'Corre TypeScript directo sobre Node.js, sin paso de compilación. Se apoya en la Acceptance Pipeline Specification y en las herramientas de calidad de Robert C. Martin (Uncle Bob), y se desarrolla con su propia copia estable: cada feature de bdd-pipeline pasó por sus propios gates.',
          'It runs TypeScript directly on Node.js, with no compilation step. It builds on the Acceptance Pipeline Specification and on the quality tools of Robert C. Martin (Uncle Bob), and is developed with its own stable copy: every bdd-pipeline feature went through its own gates.'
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

// R49 (S28): a part of Germinator's cabinet: where its marker sits on the render, in percent of its width (x) and
// height (y), then its lead in bold and the rest of its line.
const cabinetPart = (x, y, lead, text) => ({ lead, text, marker: { x, y } });

// A capture drawn in a desktop window, captioned by its address unless another caption is given.
const windowCapture = (shot, caption = shot.caption) => ({ src: shot.src, alt: shot.alt, caption, frame: 'window' });

function germinatorPage() {
  const project = panel('proyectos');
  const scenarios = groupedNumber(project.scenarios);
  const contactId = 'contacto';
  const shots = [
    ...project.shots,
    shot('plantas-mobile.webp', t('Macetas activas con etapa y trasplante', 'Active pots with stage and transplant'), t('Plantas · en vivo', 'Plants · live')),
    shot('energia-mobile.webp', t('Consumo eléctrico: gasto, proyección y equipos', 'Power use: cost, projection and devices'), t('Energía · en vivo', 'Energy · live')),
    shot('asesor-mobile.webp', t('Asesor con Gemini: consultas sobre plantas y clima', 'Gemini advisor: questions about plants and climate'), t('Asesor · en vivo', 'Advisor · live')),
    shot('clima-historial-mobile.webp', t('Historial de cambios con botones de revertir', 'Change history with revert buttons'), t('Historial · en vivo', 'History · live')),
    shot('plantas-historial-mobile.webp', t('Historial de plantas: descartadas y cosechadas', 'Plant history: discarded and harvested'), t('Cosechas · en vivo', 'Harvests · live'))
  ];
  const capture = (name) => {
    const { src, alt } = shots.find((item) => item.src.endsWith(`/${name}.webp`));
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
        // The 3D render of the cabinet, with a marker over each part.
        figure: {
          src: 'assets/site/germinator-gabinete.webp',
          alt: t('Modelo 3D del gabinete de Germinator', "3D model of Germinator's cabinet"),
          caption: t('Con un lateral abierto para ver el interior.', 'With one side cut open to show the inside.')
        },
        parts: [
          cabinetPart(50.8, 22.6, t('Calefactor infrarrojo de 250 W.', '250 W infrared heater.'),
            t('En el centro y apuntando hacia abajo. Pasa por los cinco cortes de seguridad.', 'In the middle, pointing down. It goes through the five safety cuts.')),
          cabinetPart(28.2, 38.3, t('Ocho focos LED de cultivo.', 'Eight LED grow bulbs.'),
            t('Dos grupos de cuatro, a cada lado del calefactor.', 'Two groups of four, one on each side of the heater.')),
          cabinetPart(75.4, 33.9, t('Extractor de 120 mm a 3.000 rpm.', '120 mm exhaust fan at 3,000 rpm.'),
            t('Lo maneja un relé: renueva el aire y baja la temperatura cuando se pasa del rango.', 'A relay drives it: it renews the air and brings the temperature down when it goes over the range.')),
          cabinetPart(41.1, 26.4, t('ESP32-C3 y relés.', 'ESP32-C3 and relays.'),
            t('La placa decide; los relés encienden y cortan la potencia.', 'The board decides; the relays switch the power on and off.')),
          cabinetPart(65.1, 51.7, t('El teléfono servidor.', 'The server phone.'),
            t('Guarda el historial, sirve la web app y saca el timelapse desde su brazo.', 'It keeps the history, serves the web app and takes the timelapse from its arm.')),
          cabinetPart(31.1, 76.6, t('Dos ventiladores de entrada de 80 mm a 5.000 rpm.', 'Two 80 mm intake fans at 5,000 rpm.'),
            t('Abajo y del lado opuesto al extractor, siempre encendidos: el aire fresco cruza todo el gabinete antes de salir.', 'Low on the side opposite the exhaust and always on: fresh air crosses the whole cabinet before it leaves.'))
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
        ]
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
          { ...capture('clima-historial-mobile'), title: t('Historial', 'History'), text: t('Cada cambio con su valor anterior y un botón para revertirlo.', 'Every change with its previous value and a button to revert it.') },
          { ...capture('plantas-historial-mobile'), title: t('Cosechas', 'Harvests'), text: t('Historial de plantas cosechadas y descartadas con sus fechas.', 'History of harvested and discarded plants with their dates.') }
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

// R50: Tareas Hogar's page, in the palette of its panel; only this page links the repository (R5).
const TAREAS_HOGAR_REPOSITORY = 'https://github.com/neurohogar/tareas-hogar';

function tareasHogarPage() {
  const project = panel('neurohogar');
  const contactId = 'contacto';
  const shots = [
    ...project.shots,
    shot('th-panel.webp', t('Panel de tarea con primer paso, otros pasos y versión mínima', 'Task panel with first step, further steps and minimum version'), t('Panel · pasos y mínima', 'Panel · steps and minimum')),
    shot('th-history.webp', t('Historial agrupado por día con una mínima marcada', 'History grouped by day with one minimum marked'), t('Historial · agrupado por día', 'History · grouped by day'))
  ];
  const capture = (name) => {
    const { src, alt } = shots.find((item) => item.src.endsWith(`/${name}.webp`));
    return { src, alt };
  };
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
    back: { href: panelAddress(project.id), label: t('← Volver al portfolio', '← Back to the portfolio') },
    chapter: project.chapter,
    eyebrow: project.eyebrow,
    title: project.title,
    pitch: t(
      'Una lista de tareas del hogar tranquila, para cabezas que olvidan, se traban o se saturan. Cada decisión de diseño sale de la investigación sobre TDAH, autismo y altas capacidades.',
      'A calm household task list for minds that forget, freeze or get overwhelmed. Every design decision comes from research on ADHD, autism and giftedness.'
    ),
    // R50, R41 (S10): the panel's own callout, never a second copy of its text.
    callout: project.callout,
    capture: capture('th-pending'),
    actions: [
      { href: `#${contactId}`, label: t('Hablemos', "Let's talk") },
      { href: TAREAS_HOGAR_REPOSITORY, label: t('Ver el código en GitHub ↗', 'View the code on GitHub ↗') }
    ],
    // R50 (S13, S14, S15): the first is counted from the areas above; none is kept up to date with the app.
    figures: [
      { value: groupedNumber(areas.length), label: t('áreas de la app con escenarios Gherkin, cada uno probado por mutación', 'areas of the app with Gherkin scenarios, each one tested by mutation') },
      { value: t('4'), label: t('informes de investigación detrás del diseño', 'research reports behind the design') },
      { value: t('0'), label: t('rachas, puntos o contadores de atrasadas', 'streaks, points or overdue counters') },
      { value: t('2'), label: t('funciones retiradas porque no se usaban', 'features retired because nobody used them') }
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
          { tag: t('17 nov', '17 Nov'), text: t('Etiquetas y esfuerzo, fuera: nadie los usaba. Se borraron del código, de los tests y de los datos guardados.', 'Labels and effort, out: nobody used them. They were deleted from the code, the tests and the stored data.') },
          { tag: t('20 nov', '20 Nov'), text: t('Las anotaciones, fuera: cada función se evalúa por lo que cuentan quienes la usan y por los datos que ya guarda.', 'Annotations, out: every feature is judged by what its users report and by the data it already stores.') },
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
        more: { href: `${PORTFOLIO}bdd-pipeline/`, label: t('Ver cómo funciona bdd-pipeline →', 'See how bdd-pipeline works →') }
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
    contact: {
      id: contactId,
      title: t('¿Un producto que tiene que cuidar a quien lo usa?', 'A product that has to look after the people who use it?'),
      text: t('Puedo diseñarlo desde la evidencia y probarlo regla por regla.', 'I can design it from the evidence and test it rule by rule.'),
      actions: [
        { href: `mailto:${PROFILE.email}`, label: t(PROFILE.email) },
        { href: panelAddress(project.id), label: t('Volver al portfolio', 'Back to the portfolio') }
      ]
    }
  };
}

function turneroPage() {
  const project = panel('turnero');
  const contactId = 'contacto';
  const shots = [
    shot('turnero-monitor.webp', t('Monitor de la sala con el turno llamado, el puesto y los turnos previos', 'Waiting-room monitor with the called ticket, its desk and the previous tickets'), t('Monitor', 'Monitor')),
    shot('turnero-puesto.webp', t('Puesto de atención con la cola de turnos en espera', 'Service desk with the queue of waiting tickets'), t('Puesto · cola', 'Desk · queue')),
    shot('turnero-config.webp', t('Configuración de las colas que ofrece el totem', 'Settings for the queues the kiosk offers'), t('Configuración', 'Settings'))
  ];
  // Only a window shows its caption, as the window's title (R43).
  const capture = (name, frame) => {
    const { src, alt, caption } = shots.find((item) => item.src.endsWith(`/turnero-${name}.webp`));
    return frame === 'window' ? { src, alt, caption, frame } : { src, alt, frame };
  };
  const kiosk = {
    src: project.photos[0],
    alt: t('El tótem de la fotocopiadora con las seis colas para elegir', 'The copy centre kiosk with its six queues to choose from'),
    frame: 'photo'
  };

  return {
    id: 'turnero',
    documentTitle: t('Turnero del CED — reimon.dev'),
    description: t(
      'Turnero del CED: el sistema de turnos de la fotocopiadora del Centro de Estudiantes de Derecho de la UNLP. Tótem, puestos de atención y monitor, del botón al ticket impreso.',
      'CED queue system: the ticket system of the copy centre of the Law School Student Union at UNLP. Kiosk, service desks and monitor, from the button to the printed ticket.'
    ),
    back: { href: panelAddress(project.id), label: t('← Volver al portfolio', '← Back to the portfolio') },
    chapter: project.chapter,
    eyebrow: project.eyebrow,
    title: project.title,
    pitch: t(
      'La fotocopiadora del Centro de Estudiantes de Derecho atendía todos sus trámites con una sola fila frente al mostrador. Diseñé el sistema de turnos que la reemplazó y lo dejé andando con el hardware que ya había.',
      'The Law School Student Union copy centre handled every errand through a single line at the counter. I designed the queue system that replaced it, and got it running on the hardware already there.'
    ),
    capture: capture('monitor', 'tv'),
    actions: [
      { href: `#${contactId}`, label: t('Hablemos', "Let's talk") },
      { href: '#app-title', label: t('Ver las pantallas ↓', 'See the screens ↓') }
    ],
    figures: [
      { value: t('3'), label: t('aplicaciones: tótem, puesto de atención y monitor', 'apps: kiosk, service desk and monitor') },
      { value: t('+5'), label: t('puestos de atención llamando a la vez', 'service desks calling at the same time') },
      { value: t('6'), label: t('colas en el tótem, una de atención prioritaria', 'queues on the kiosk, one of them for priority service') },
      { value: t('5 s'), label: t('entre cada actualización del monitor', 'between updates of the monitor') }
    ],
    // R51 (S19, S20): the word of the monitor's call that opens every section; its number is the section's place (sectionCall).
    call: t('Turno', 'Ticket'),
    sections: [
      {
        id: 'problem',
        name: t('01 · El problema', '01 · The problem'),
        title: t('Una fila que nadie ordenaba', 'A line nobody kept in order'),
        body: t(
          'Fotocopias, librería, programas, encargues y retiro de pedidos compartían una sola fila frente al mostrador. Nadie sabía quién seguía, algunos se colaban y cada puesto atendía al que tenía más cerca. Hacía falta que cada estudiante tuviera su número, que cada puesto llamara al siguiente de lo suyo y que la sala supiera a quién le tocaba.',
          'Copies, the bookshop, course programmes, orders and pick-ups all shared one line at the counter. Nobody knew who was next, some people cut in, and each desk served whoever stood closest. Every student needed a number, every desk needed to call the next one in its own queues, and the room needed to see whose turn it was.'
        )
      },
      {
        id: 'advisor',
        name: t('02 · Cómo funciona', '02 · How it works'),
        title: t('Del botón al puesto, sin fila', 'From the button to the desk, with no line'),
        steps: [
          { lead: t('Sacar turno.', 'Take a ticket.'), text: t('En el tótem cada estudiante elige su trámite y se lleva un ticket con su número y la hora.', 'At the kiosk each student picks what they came for and takes a ticket with their number and the time.') },
          { lead: t('Esperar sentado.', 'Wait seated.'), text: t('El monitor de la sala muestra el turno llamado y su puesto, los cinco anteriores y la demora promedio, entre avisos que van rotando.', 'The waiting-room monitor shows the called ticket and its desk, the five before it and the average wait, between rotating notices.') },
          { lead: t('Llamar.', 'Call.'), text: t('Cada puesto entra con su usuario, ve cuánto lleva esperando cada turno y llama al siguiente de sus colas, o repite el último.', 'Each desk signs in, sees how long each ticket has been waiting and calls the next one in its queues, or repeats the last call.') },
          { lead: t('Ajustar.', 'Adjust.'), text: t('Desde la configuración se eligen las colas que ofrece el tótem, su letra y los avisos del monitor, sin tocar código.', 'From the settings the staff choose the queues the kiosk offers, their letter and the monitor notices, without touching code.') }
        ],
        capture: kiosk
      },
      {
        id: 'app',
        name: t('03 · Las pantallas', '03 · The screens'),
        title: t('Una pantalla para cada lado del mostrador', 'One screen for each side of the counter'),
        screens: [
          { ...capture('puesto', 'window'), title: t('Puesto de atención', 'Service desk'), text: t('La cola en espera con su demora, su letra y su trámite; llamar, repetir o descartar está a un toque.', 'The waiting queue with its wait, its letter and its errand; calling, repeating or dropping a ticket is one tap away.') },
          { ...capture('config', 'window'), title: t('Configuración', 'Settings'), text: t('Las colas que ofrece el tótem, cuáles se ven y con qué letra, y los avisos que rota el monitor.', 'The queues the kiosk offers, which ones show and with which letter, and the notices the monitor rotates.') }
        ]
      },
      {
        id: 'safety',
        name: t('04 · El ticket', '04 · The ticket'),
        title: t('Una impresora que solo hablaba con un Ubuntu viejo', 'A printer that only spoke to an old Ubuntu'),
        lead: t(
          'La impresora térmica de tickets solo tenía driver para una versión antigua de Ubuntu. En lugar de atar el sistema a esa máquina, encapsulé el driver en Docker y lo expuse con un puente en Java:',
          'The thermal ticket printer only had a driver for an old Ubuntu release. Instead of tying the system to that machine, I wrapped the driver in Docker and exposed it through a Java bridge:'
        ),
        cuts: [
          { title: t('El tótem pide el turno', 'The kiosk asks for a ticket'), text: t('Manda la cola elegida al servidor.', 'It sends the chosen queue to the server.') },
          { title: t('La base lo numera', 'The database numbers it'), text: t('Un procedimiento de MySQL le suma uno al último número de esa cola: F12, F13.', 'A MySQL procedure adds one to the last number of that queue: F12, F13.') },
          { title: t('El puente lo imprime', 'The bridge prints it'), text: t('Un servicio en Java, dentro del contenedor con el driver, recibe el número y le habla a la impresora.', 'A Java service, inside the container with the driver, receives the number and talks to the printer.') },
          { title: t('Sale el ticket', 'The ticket comes out'), text: t('Logo, fecha y hora, el número en grande y el corte del papel.', 'Logo, date and time, the number in large type, and the paper cut.') }
        ]
      },
      {
        id: 'stack',
        name: t('05 · Con qué está hecho', '05 · What it is built with'),
        title: t('Tres aplicaciones web y un puente al hardware', 'Three web apps and a bridge to the hardware'),
        chips: tech('React', 'Vite', 'JavaScript', 'Node.js', 'Express', 'MySQL', 'Java', 'Docker', 'Ubuntu'),
        body: t(
          'El tótem, el puesto y el monitor son aplicaciones React servidas por una API en Node.js con Express sobre MySQL; los puestos entran con usuario y contraseña. La impresora queda detrás de su propio servicio, así el resto del sistema no depende de su driver.',
          'The kiosk, the desk and the monitor are React apps served by a Node.js and Express API on MySQL; desks sign in with a username and password. The printer sits behind its own service, so the rest of the system does not depend on its driver.'
        )
      }
    ],
    contact: {
      id: contactId,
      title: t('¿Tu atención al público todavía depende de una fila?', 'Does your front desk still depend on a line?'),
      text: t('Puedo diseñar el sistema y dejarlo andando con el hardware que ya tenés.', 'I can design the system and get it running on the hardware you already have.'),
      actions: [
        { href: `mailto:${PROFILE.email}`, label: t(PROFILE.email) },
        { href: panelAddress(project.id), label: t('Volver al portfolio', 'Back to the portfolio') }
      ]
    }
  };
}

// R52: the reiBOT page, the case of the WhatsApp bot that ran the School of Computer Science's student groups.
// Its facts come from the bot's code; it gives no usage figures and does not link its private repository.
function reibotPage() {
  const project = panel('reibot');
  const contactId = 'contacto';

  return {
    id: 'reibot',
    documentTitle: t('reiBOT — reimon.dev'),
    description: t(
      'reiBOT: el bot de WhatsApp que administraba los grupos de estudiantes de la Facultad de Informática de la UNLP. Grupos por comisión con código de invitación, respuestas frecuentes y moderación.',
      "reiBOT: the WhatsApp bot that ran the student groups of the School of Computer Science at UNLP. One group per class section with an invite code, frequent answers and moderation."
    ),
    back: { href: panelAddress(project.id), label: t('← Volver al portfolio', '← Back to the portfolio') },
    chapter: project.chapter,
    eyebrow: project.eyebrow,
    title: project.title,
    highlight: project.highlight,
    pitch: t(
      'Los grupos de WhatsApp de cada materia de la Facultad de Informática se administraban a mano. Desarrollé el bot que los ordenó: encuentra el grupo de cada comisión, suma al estudiante con un código y modera sin que nadie esté mirando.',
      "The WhatsApp groups for every subject at the School of Computer Science were run by hand. I built the bot that put them in order: it finds each class section's group, adds the student with a code and moderates with nobody watching."
    ),
    capture: { of: project.id, frame: 'chat' },
    actions: [
      { href: `#${contactId}`, label: t('Hablemos', "Let's talk") },
      { href: '#advisor-title', label: t('Ver los comandos ↓', 'See the commands ↓') }
    ],
    figures: [
      { value: t('22'), label: t('respuestas frecuentes, cada una a un comando de distancia', 'frequent answers, each one command away') },
      { value: t('6'), label: t('caracteres en el código de cada grupo', "characters in each group's code") },
      { value: t('1'), label: t('grupo por comisión, creado desde la API', 'group per class section, created from the API') },
      { value: t('4'), label: t('comandos de lista negra para los administradores', 'blacklist commands for the admins') }
    ],
    sections: [
      {
        id: 'problem',
        name: t('01 · El problema', '01 · The problem'),
        title: t('Grupos que había que ordenar a mano', 'Groups that had to be kept in order by hand'),
        body: t(
          'Cada materia tenía un grupo de WhatsApp por comisión. Encontrar el propio, pedir el enlace por privado, frenar el spam y contestar una y otra vez dónde estaba el SIU o cómo funcionaban las becas era trabajo manual de los administradores del Centro de Estudiantes.',
          "Every subject had one WhatsApp group per class section. Finding yours, asking for the link in private, stopping spam and answering over and over where the SIU was or how grants worked was manual work for the Student Union's admins."
        )
      },
      {
        id: 'advisor',
        name: t('02 · Cómo se usa', '02 · How it is used'),
        title: t('Un comando y estás en el grupo', 'One command and you are in the group'),
        steps: [
          { lead: t('Buscar.', 'Search.'), text: t('`!g b <materia>` busca por nombre y por etiquetas, sin importar las tildes, y responde con cada comisión y su código.', '`!g b <subject>` searches names and tags, accents aside, and replies with each class section and its code.') },
          { lead: t('Sumarse.', 'Join.'), text: t('`!g i <código>` agrega al estudiante al grupo y reacciona con 💜; si WhatsApp no lo deja, le manda la invitación por privado.', '`!g i <code>` adds the student to the group and reacts with 💜; if WhatsApp does not allow it, the bot sends the invite in private.') },
          { lead: t('Preguntar.', 'Ask.'), text: t('Cada respuesta frecuente es su propio comando: `!becas`, `!siu`, `!wifi`.', 'Every frequent answer is a command of its own: `!becas`, `!siu`, `!wifi`.') },
          { lead: t('Sumar respuestas.', 'Add answers.'), text: t('Un administrador cita un mensaje con `!faq <nombre>` y queda guardado como respuesta nueva.', 'An admin quotes a message with `!faq <name>` and it is saved as a new answer.') }
        ]
      },
      {
        id: 'gates',
        name: t('03 · Moderación', '03 · Moderation'),
        title: t('Moderación sin mirar el teléfono', 'Moderation without watching the phone'),
        lead: t(
          'Solo los administradores usan los comandos de moderación; el resto, el bot lo hace solo, en cada grupo donde es administrador:',
          'Only the admins use the moderation commands; the bot does the rest on its own, in every group where it is an admin:'
        ),
        cards: [
          { title: t('Lista negra', 'Blacklist'), text: t('Un número bloqueado sale del grupo apenas entra.', 'A blocked number is removed the moment it joins.') },
          { title: t('Limpieza con confirmación', 'Cleanup with confirmation'), text: t('Revisa todos los grupos y muestra a quién sacaría; los saca solo cuando un administrador lo confirma.', 'It checks every group and shows whom it would remove; it removes them only once an admin confirms.') },
          { title: t('Enlaces vigilados', 'Watched links'), text: t('Cada enlace publicado en un grupo llega al grupo de administradores, con el grupo y el autor.', 'Every link posted in a group reaches the admins\' group, with the group and the author.') },
          { title: t('Grupos cerrados', 'Locked groups'), text: t('Solo los administradores cambian el nombre, la descripción o la foto de cada grupo.', "Only the admins change each group's name, description or picture.") }
        ]
      },
      {
        id: 'safety',
        name: t('04 · La API', '04 · The API'),
        title: t('Una API que arma los grupos de cada materia', "An API that sets up each subject's groups"),
        lead: t(
          'Las materias viven en MongoDB con su cantidad de comisiones y sus etiquetas de búsqueda. Desde una API REST en Express, el bot completa lo que falta:',
          'The subjects live in MongoDB with their number of class sections and their search tags. Through a REST API in Express, the bot fills in what is missing:'
        ),
        cuts: [
          { title: t('Crea los grupos', 'Creates the groups'), text: t('Uno por comisión, con el nombre de la materia y su número.', 'One per class section, named after the subject and its number.') },
          { title: t('Los cierra', 'Locks them'), text: t('Solo los administradores editan su información.', 'Only the admins can edit their info.') },
          { title: t('Les da un código', 'Gives each a code'), text: t('Seis caracteres del hash SHA-256 de su identificador, guardados con la materia.', 'Six characters of the SHA-256 hash of its ID, stored with the subject.') },
          { title: t('Los renombra', 'Renames them'), text: t('Un cambio de nombre en la base llega al grupo de WhatsApp.', 'A rename in the database reaches the WhatsApp group.') }
        ]
      },
      {
        id: 'stack',
        name: t('05 · Con qué está hecho', '05 · What it is built with'),
        title: t('WhatsApp Web, sin nadie frente a la pantalla', 'WhatsApp Web, with nobody at the screen'),
        chips: tech('Node.js', 'JavaScript', 'whatsapp-web.js', 'Puppeteer', 'Express', 'MongoDB', 'Mongoose'),
        body: t(
          'reiBOT maneja WhatsApp Web desde un Chromium sin ventana, con Puppeteer y whatsapp-web.js. Express expone la API que crea y renombra los grupos; MongoDB guarda las materias con sus comisiones y códigos, y las respuestas frecuentes y la lista negra viven en archivos JSON.',
          'reiBOT drives WhatsApp Web from a headless Chromium, with Puppeteer and whatsapp-web.js. Express serves the API that creates and renames the groups; MongoDB stores the subjects with their class sections and codes, and the frequent answers and the blacklist live in JSON files.'
        )
      }
    ],
    contact: {
      id: contactId,
      title: t('¿Tu comunidad vive en grupos de WhatsApp?', 'Does your community live in WhatsApp groups?'),
      text: t('Puedo automatizar lo repetitivo y dejarles a los administradores lo que importa.', 'I can automate the repetitive part and leave the admins what matters.'),
      actions: [
        { href: `mailto:${PROFILE.email}`, label: t(PROFILE.email) },
        { href: panelAddress(project.id), label: t('Volver al portfolio', 'Back to the portfolio') }
      ]
    }
  };
}

// R53 (S10, S11): the week label of a Curso Inicial section, its course week and the date it starts, in the gutter.
const courseWeek = (number, date) => ({ label: t(`SEM ${number}`, `WK ${number}`), date: t(date) });

// The Curso Inicial page, the case of the web app that published the 2022 intake timetables.
// Its facts come from the app's code; it gives no usage figures and does not link its repository.
function cursoInicialPage() {
  const project = panel('curso-inicial');
  const contactId = 'contacto';
  const [timetable] = project.shots;

  return {
    id: 'curso-inicial',
    documentTitle: t('Curso Inicial 2022 — reimon.dev', 'Intro Course 2022 — reimon.dev'),
    description: t(
      'Curso Inicial 2022: la aplicación web que publicó los horarios del ingreso a la Facultad de Informática de la UNLP. Cada ingresante escribía su comisión y veía su mes, en el aula o por Webex.',
      'Intro Course 2022: the web app that published the timetables of the intake at the School of Computer Science, UNLP. Each incoming student typed their group and saw their month, in the classroom or on Webex.'
    ),
    back: { href: panelAddress(project.id), label: t('← Volver al portfolio', '← Back to the portfolio') },
    chapter: project.chapter,
    eyebrow: project.eyebrow,
    title: project.title,
    highlight: project.highlight,
    pitch: t(
      'Tras la pandemia, el ingreso a la Facultad de Informática volvió al aula a medias: cada clase podía ser presencial o por Webex según la división, el día y la semana. Desarrollé la aplicación que le mostraba a cada ingresante su mes completo con solo escribir su comisión.',
      "After the pandemic, the School of Computer Science's intake went back to the classroom only halfway: each class could be in person or on Webex depending on the division, the day and the week. I built the app that showed every incoming student their whole month from nothing but their group."
    ),
    capture: windowCapture(timetable, t('Curso Inicial 2022 - UNLP Informática')),
    actions: [
      { href: `#${contactId}`, label: t('Hablemos', "Let's talk") },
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
        ],
        capture: { src: project.seal.src, alt: project.seal.alt, frame: 'avatar' }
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
    contact: {
      id: contactId,
      title: t('¿Tus horarios cambian según quién los mire?', 'Do your timetables change depending on who reads them?'),
      text: t('Puedo convertir una grilla complicada en la vista que cada persona necesita.', 'I can turn a complicated grid into the view each person needs.'),
      actions: [
        { href: `mailto:${PROFILE.email}`, label: t(PROFILE.email) },
        { href: panelAddress(project.id), label: t('Volver al portfolio', 'Back to the portfolio') }
      ]
    }
  };
}

// The Cinema CEFI page, the case of the web app that picked the Wednesday film of the CEFI room.
// Its facts come from the app's code; it gives no usage figures and does not link its private repository.
function cinemaPage() {
  const project = panel('cinema');
  const contactId = 'contacto';
  // The app's other pages: the panel shows only the week's results.
  const film = shot('cine-peliculas.webp', t('Películas en votación, con sus pósters', 'Films up for the vote, with their posters'), t('Películas', 'Films'));
  const vote = shot('cine-pelicula.webp', t('Una película: tráiler, sinopsis y botón para votarla', 'One film: trailer, synopsis and the button to vote for it'), t('Votar', 'Vote'));
  const stats = shot('cine-estadisticas.webp', t('Votos y participantes de la semana, del mes y en total', 'Votes and voters this week, this month and overall'), t('Estadísticas', 'Stats'));

  return {
    id: 'cinema',
    documentTitle: t('Cinema CEFI — reimon.dev'),
    description: t(
      'Cinema CEFI: la web que elegía la película de cada miércoles en la Sala CEFI de la Facultad de Informática de la UNLP. Votación semanal con cuenta de Google, cartelera en Trello y resultados en vivo.',
      "Cinema CEFI: the site that picked the Wednesday film in the CEFI room of the School of Computer Science at UNLP. A weekly vote with a Google account, the line-up on Trello and live results."
    ),
    back: { href: panelAddress(project.id), label: t('← Volver al portfolio', '← Back to the portfolio') },
    chapter: project.chapter,
    eyebrow: project.eyebrow,
    title: project.title,
    highlight: project.highlight,
    pitch: t(
      'Cada miércoles, la Sala CEFI proyectaba una película elegida por los propios estudiantes. Desarrollé la web de la votación: cada alumno entraba con su cuenta de Google, repartía sus votos entre las candidatas y seguía los resultados en vivo hasta el día de la función.',
      'Every Wednesday the CEFI room screened a film chosen by the students themselves. I built the voting site: each student signed in with their Google account, spread their votes across the candidates and followed the results live until screening day.'
    ),
    capture: { src: project.app.src, alt: project.app.alt, frame: 'screen' },
    actions: [
      { href: `#${contactId}`, label: t('Hablemos', "Let's talk") },
      { href: '#advisor-title', label: t('Ver cómo se vota ↓', 'See how the vote works ↓') }
    ],
    figures: [
      { value: t('3'), label: t('votos por alumno cada semana', 'votes per student every week') },
      { value: t('1'), label: t('voto como máximo por película', 'vote at most per film') },
      { value: t('3'), label: t('puestos en el podio; el 2º y el 3º siguen en carrera', 'places on the podium; 2nd and 3rd stay in the race') },
      { value: t('1'), label: t('función por semana, los miércoles', 'screening a week, on Wednesdays') }
    ],
    sections: [
      {
        id: 'problem',
        name: t('01 · El problema', '01 · The problem'),
        title: t('Una sala, una función, muchas opiniones', 'One room, one screening, many opinions'),
        body: t(
          'La película de cada semana tenía que salir de los estudiantes, con reglas que nadie pudiera discutir: una persona, tres votos, uno por película, y un resultado a la vista de todos. La cartelera ya la armaba el equipo del Centro de Estudiantes en un tablero de Trello, y la votación tenía que leerla de ahí, sin cargar nada dos veces.',
          "Each week's film had to come from the students, under rules nobody could argue with: one person, three votes, one per film, and a result in plain sight. The Student Union team already kept the line-up on a Trello board, and the vote had to read it from there, without entering anything twice."
        )
      },
      {
        id: 'advisor',
        name: t('02 · Cómo se vota', '02 · How the vote works'),
        title: t('De la cartelera al podio', 'From the line-up to the podium'),
        steps: [
          { lead: t('Entrar.', 'Sign in.'), text: t('El alumno inicia sesión con su cuenta de Google y vuelve a la misma página en la que estaba.', 'The student signs in with their Google account and lands back on the page they were on.') },
          { lead: t('Elegir.', 'Choose.'), text: t('La cartelera muestra las candidatas con su póster; cada película tiene su tráiler y su sinopsis.', 'The line-up shows the candidates with their posters; every film has its trailer and synopsis.') },
          { lead: t('Votar.', 'Vote.'), text: t('Tres votos por semana, uno por película; un voto se puede retirar y usar en otra antes del cierre.', 'Three votes a week, one per film; a vote can be withdrawn and spent on another before the close.') },
          { lead: t('Seguir.', 'Follow.'), text: t('Los resultados muestran el porcentaje de cada película en vivo y el podio de esta semana y de la anterior.', "The results show each film's share live and the podium of this week and the last.") }
        ],
        capture: windowCapture(film, t('Cinema CEFI'))
      },
      {
        id: 'gates',
        name: t('03 · Las reglas', '03 · The rules'),
        title: t('Una semana de jueves a miércoles', 'A week from Thursday to Wednesday'),
        lead: t(
          'Las reglas de la votación viven en el código, no en la buena voluntad de nadie:',
          "The voting rules live in the code, not in anyone's goodwill:"
        ),
        cards: [
          { title: t('Abre el jueves, cierra el miércoles', 'Opens Thursday, closes Wednesday'), text: t('La votación abre a las 0 h del jueves y cierra a las 0 h del miércoles, el día de la función; ese día los votos quedan en pausa.', 'The vote opens at midnight on Thursday and closes at midnight on Wednesday, screening day; that day voting is paused.') },
          { title: t('Tres votos, uno por película', 'Three votes, one per film'), text: t('El servidor cuenta los votos de cada cuenta en la semana y rechaza el cuarto o un segundo voto a la misma película.', "The server counts each account's votes for the week and refuses a fourth, or a second vote for the same film.") },
          { title: t('El 2º y el 3º siguen', '2nd and 3rd stay on'), text: t('La más votada se proyecta; la segunda y la tercera pasan a la votación siguiente.', 'The most voted film is screened; the second and third move on to the next vote.') },
          { title: t('Semanas sin función', 'Weeks with no screening'), text: t('Una semana sin función cierra la cartelera y la web avisa que no hay votación.', 'A week with no screening closes the line-up, and the site says there is no vote.') }
        ]
      },
      {
        id: 'safety',
        name: t('04 · De Trello a la pantalla', '04 · From Trello to the screen'),
        title: t('El equipo cambia la cartelera, la web se actualiza sola', 'The team edits the line-up, the site updates itself'),
        lead: t(
          'Nadie toca el código para cambiar las candidatas:',
          'Nobody touches the code to change the candidates:'
        ),
        cuts: [
          { title: t('Lee el tablero', 'Reads the board'), text: t('Las tarjetas con la etiqueta Votación son las candidatas; la web vuelve a leer el tablero cada minuto.', 'The cards labelled Votación are the candidates; the site reads the board again every minute.') },
          { title: t('Prepara cada película', 'Prepares each film'), text: t('Saca el tráiler de YouTube de la descripción y guarda el póster una sola vez, en WebP.', 'It takes the YouTube trailer from the description and saves the poster once, as WebP.') },
          { title: t('Cuenta los votos', 'Counts the votes'), text: t('SQLite guarda cada voto con su semana, en hora argentina, y solo el identificador de Google del votante.', "SQLite keeps every vote with its week, in Argentine time, and only the voter's Google ID.") },
          { title: t('Publica', 'Publishes'), text: t('Porcentajes, podio y estadísticas de la semana, del mes y totales, en cada visita.', 'Shares, podium and stats for the week, the month and overall, on every visit.') }
        ]
      },
      {
        id: 'app',
        name: t('05 · Las pantallas', '05 · The screens'),
        title: t('Votar y mirar los números', 'Voting and watching the numbers'),
        screens: [
          { ...windowCapture(vote, t('Cinema CEFI')), title: t('Votar', 'Vote'), text: t('El tráiler, la sinopsis y el botón del voto en la misma pantalla.', 'The trailer, the synopsis and the vote button on the same screen.') },
          { ...windowCapture(stats, t('Cinema CEFI')), title: t('Estadísticas', 'Stats'), text: t('Votos y participantes de la semana, del mes y desde el primer día.', 'Votes and voters this week, this month and since day one.') }
        ]
      },
      // The Student Union's own 2022 posts. The copy never says these three films were voted: the card is later than all of them (S16).
      {
        id: 'billboard',
        name: t('06 · En cartelera', '06 · Now showing'),
        title: t('La cartelera de 2022', 'The 2022 line-up'),
        lead: t(
          'Cada función se anunciaba en las redes del Centro de Estudiantes; desde octubre, la película salía de la votación:',
          "Every screening was announced on the Student Union's social accounts; from October on, the film came out of the vote:"
        ),
        posters: [
          { ...shot('cine-flyer-broly.webp', t('Flyer de la función del miércoles 14/9 en la Sala CEFI: Dragon Ball Super: Broly', 'Flyer for the Wednesday 14/9 screening in the CEFI room: Dragon Ball Super: Broly'), t('Dragon Ball Super: Broly')), when: t('14 sep. 2022 · función inaugural', 'Sep 14, 2022 · opening night') },
          { ...shot('cine-flyer-animatrix.webp', t('Flyer de la función del miércoles 28/9 en la Sala CEFI: The Animatrix', 'Flyer for the Wednesday 28/9 screening in the CEFI room: The Animatrix'), t('The Animatrix')), when: t('28 sep. 2022', 'Sep 28, 2022') },
          { ...shot('cine-flyer-moonfall.webp', t('Flyer de la función del miércoles 5/10 en la Sala CEFI: Moonfall', 'Flyer for the Wednesday 5/10 screening in the CEFI room: Moonfall'), t('Moonfall')), when: t('5 oct. 2022', 'Oct 5, 2022') }
        ],
        call: shot('cine-placa.webp', t('Placa de Cinema CEFI: «Elegí la película», con la dirección cinecefi.franjainfounlp.ar', 'Cinema CEFI card: “Pick the film”, with the address cinecefi.franjainfounlp.ar'), t('La placa que llevaba a la votación', 'The card that sent students to the vote'))
      },
      {
        id: 'stack',
        name: t('07 · Con qué está hecho', '07 · What it is built with'),
        title: t('Sin contraseñas ni panel de carga', 'No passwords, no admin panel'),
        chips: tech('Python', 'Flask', 'Jinja', 'SQLite', 'Google OAuth', 'Trello', 'Bootstrap'),
        body: t(
          'Una aplicación Flask con plantillas Jinja y Bootstrap. Google OAuth identifica a cada votante sin pedirle una contraseña, SQLite guarda los votos y Trello hace de cartelera: el equipo del Centro de Estudiantes cambia las candidatas desde el tablero que ya usaba.',
          'A Flask app with Jinja templates and Bootstrap. Google OAuth identifies each voter without asking for a password, SQLite keeps the votes and Trello serves as the line-up: the Student Union team changes the candidates from the board it already used.'
        )
      }
    ],
    contact: {
      id: contactId,
      title: t('¿Tu comunidad tiene que decidir algo cada semana?', 'Does your community have to decide something every week?'),
      text: t('Puedo construir una votación simple, con reglas claras y resultados a la vista de todos.', 'I can build a simple vote, with clear rules and results in plain sight.'),
      actions: [
        { href: `mailto:${PROFILE.email}`, label: t(PROFILE.email) },
        { href: panelAddress(project.id), label: t('Volver al portfolio', 'Back to the portfolio') }
      ]
    }
  };
}

// The Pyzza! page, the case of the app that costed every pizza of a vegan pizza business.
// Its facts and figures come from the app's code and data; it gives no sales figures and does not link its private repository.
function pyzzaPage() {
  const project = panel('pizzas');
  const contactId = 'contacto';
  // The app's other screens: the panel shows only the Margarita's costing.
  const recipes = shot('pyzza-recetas.webp', t('Recetas con foto, ingredientes y precio de venta', 'Recipes with photo, ingredients and sale price'), t('Recetas', 'Recipes'));
  const preparations = shot('pyzza-preparaciones.webp', t('Preparaciones con su rendimiento y costo por unidad', 'Preparations with their yield and cost per unit'), t('Preparaciones', 'Preparations'));
  const ingredients = shot('pyzza-ingredientes.webp', t('Ingredientes con cantidad, rendimiento y precio', 'Ingredients with quantity, yield and price'), t('Ingredientes', 'Ingredients'));
  // The ingredients table alone, cropped from the full-page capture so it reads at the page width.
  const table = ingredients.src.replace('pyzza-ingredientes.webp', 'pyzza-ingredientes-lista.webp');

  return {
    id: 'pyzza',
    documentTitle: t('Pyzza! — reimon.dev'),
    description: t(
      'Pyzza!: la aplicación que calculaba el costo real de cada pizza vegana de un emprendimiento propio en La Plata. Ingredientes, preparaciones, merma, gas y margen, en un solo precio.',
      'Pyzza!: the app that worked out the real cost of every vegan pizza of a business of my own in La Plata. Ingredients, preparations, trim waste, gas and margin, in a single price.'
    ),
    back: { href: panelAddress(project.id), label: t('← Volver al portfolio', '← Back to the portfolio') },
    chapter: project.chapter,
    eyebrow: project.eyebrow,
    title: project.title,
    highlight: t('Py'),
    pitch: t(
      'Vendía pizzas veganas con quesos vegetales de producción propia y necesitaba saber cuánto me costaba cada una de verdad. Desarrollé Pyzza!, la aplicación que suma ingredientes, preparaciones, merma, caja y gas, y propone el precio de venta.',
      'I sold vegan pizzas with plant-based cheeses of my own making, and I needed to know what each one really cost me. I built Pyzza!, the app that adds up ingredients, preparations, trim waste, the box and the gas, and proposes the sale price.'
    ),
    capture: windowCapture(project.app),
    actions: [
      { href: `#${contactId}`, label: t('Hablemos', "Let's talk") },
      { href: '#advisor-title', label: t('Ver cómo se calcula ↓', 'See how it is worked out ↓') }
    ],
    figures: [
      { value: t('11'), label: t('pizzas en la carta, cada una con su costo', 'pizzas on the menu, each with its cost') },
      { value: t('12'), label: t('preparaciones propias con costo por unidad', 'own preparations with a cost per unit') },
      { value: t('53'), label: t('ingredientes con precio fechado y merma', 'ingredients with a dated price and trim waste') },
      { value: t('$50'), label: t('el redondeo del precio de venta', 'the rounding of the sale price') }
    ],
    sections: [
      {
        id: 'problem',
        name: t('01 · El problema', '01 · The problem'),
        title: t('Cuánto cuesta una pizza de verdad', 'What a pizza really costs'),
        body: t(
          'Una pizza vegana casera no es harina más tomate: lleva una prepizza, una salsa y un queso vegetal que son recetas en sí mismas, ingredientes que pierden peso al limpiarlos, una caja y minutos de horno a gas. Los precios de los insumos cambiaban seguido, y recalcular a mano el costo de once pizzas no se podía sostener.',
          "A home-made vegan pizza is not flour plus tomato: it takes a pizza base, a sauce and a plant-based cheese that are recipes in their own right, ingredients that lose weight when trimmed, a box and minutes in a gas oven. Supply prices changed often, and recalculating eleven pizzas by hand could not be kept up."
        )
      },
      {
        id: 'advisor',
        name: t('02 · Cómo se usa', '02 · How it is used'),
        title: t('Del precio de la harina al de la pizza', 'From the price of flour to the price of a pizza'),
        steps: [
          { lead: t('Cargar.', 'Enter.'), text: t('Cada ingrediente tiene su presentación, su unidad (gramos, mililitros o unidades) y su rendimiento: la cebolla rinde 80 %.', 'Every ingredient has its pack size, its unit (grams, millilitres or units) and its yield: onion yields 80%.') },
          { lead: t('Actualizar.', 'Update.'), text: t('Un precio nuevo se guarda con su fecha; la lista muestra hace cuántos días se cargó cada uno y marca los que faltan.', 'A new price is saved with its date; the list shows how many days ago each one was entered and flags the missing ones.') },
          { lead: t('Armar.', 'Build.'), text: t('Cada receta suma ingredientes y preparaciones, con su cantidad y sus minutos de horno.', 'Every recipe adds up ingredients and preparations, with their amounts and its minutes in the oven.') },
          { lead: t('Vender.', 'Sell.'), text: t('La carta pública muestra cada pizza con su foto y su precio; el detalle de costos queda detrás del inicio de sesión.', 'The public menu shows every pizza with its photo and price; the cost breakdown stays behind the sign-in.') }
        ],
        capture: { src: table, from: ingredients.src, alt: ingredients.alt, caption: ingredients.caption, frame: 'window' }
      },
      {
        id: 'gates',
        name: t('03 · Las reglas', '03 · The rules'),
        title: t('Cómo se calcula el costo', 'How the cost is worked out'),
        lead: t(
          'Pyzza! no guarda ningún costo: lo calcula cada vez, con el último precio de cada ingrediente y estas reglas:',
          'Pyzza! stores no cost: it works it out every time, from the latest price of each ingredient and these rules:'
        ),
        cards: [
          { title: t('La merma también se paga', 'Trim waste is paid for too'), text: t('Cada ingrediente cuesta según lo que se usa dividido por su rendimiento: si la cebolla rinde 80 %, cada 80 g usados cuestan como 100.', 'Each ingredient costs what is used divided by its yield: if onion yields 80%, every 80 g used costs as much as 100.') },
          { title: t('Recetas dentro de recetas', 'Recipes inside recipes'), text: t('Una preparación tiene su propio rendimiento, como la prepizza, que rinde 4 unidades; cada pizza paga solo la parte que usa.', 'A preparation has its own yield, like the pizza base, which makes 4 units; each pizza pays only for the part it uses.') },
          { title: t('El gas por minuto', 'Gas by the minute'), text: t('Cada receta y cada preparación suman el gas de sus minutos de horno, según el consumo y el precio del gas configurados.', 'Every recipe and every preparation add the gas of their minutes in the oven, from the configured gas consumption and price.') },
          { title: t('Margen y redondeo', 'Margin and rounding'), text: t('Al costo con gas se le suma el margen configurado y el precio se redondea a los $50 más cercanos.', 'The configured margin goes on top of the cost with gas, and the price is rounded to the nearest $50.') }
        ],
        // R27: the Margarita as the app costed it, the rules at work.
        receipt: margaritaReceipt()
      },
      {
        id: 'safety',
        name: t('04 · Un precio cambia', '04 · One price changes'),
        title: t('De un precio nuevo a la carta', 'From a new price to the menu'),
        lead: t(
          'Un solo precio cambia y todo se recalcula, en cada página:',
          'One price changes and everything is worked out again, on every page:'
        ),
        cuts: [
          { title: t('Guarda el precio', 'Saves the price'), text: t('MySQL agrega el precio con su fecha y lo marca como el vigente del ingrediente; el historial queda.', 'MySQL adds the price with its date and marks it as the ingredient\'s current one; the history stays.') },
          { title: t('Recalcula las preparaciones', 'Recalculates the preparations'), text: t('Cada preparación vuelve a sumar sus ingredientes y su gas, y obtiene su costo por unidad.', 'Each preparation adds up its ingredients and its gas again, and gets its cost per unit.') },
          { title: t('Recalcula las pizzas', 'Recalculates the pizzas'), text: t('Cada pizza suma sus ingredientes, sus preparaciones, la caja y su gas.', 'Each pizza adds up its ingredients, its preparations, the box and its gas.') },
          { title: t('Actualiza la carta', 'Updates the menu'), text: t('La carta pública muestra los nuevos precios, de la pizza más barata a la más cara.', 'The public menu shows the new prices, from the cheapest pizza to the dearest.') }
        ]
      },
      {
        id: 'app',
        name: t('05 · Las pantallas', '05 · The screens'),
        title: t('Recetas y preparaciones', 'Recipes and preparations'),
        screens: [
          { ...windowCapture(recipes), title: t('Recetas', 'Recipes'), text: t('Cada pizza con su foto, sus ingredientes y su precio de venta.', 'Every pizza with its photo, its ingredients and its sale price.') },
          { ...windowCapture(preparations), title: t('Preparaciones', 'Preparations'), text: t('Cada preparación con su rendimiento y su costo por unidad.', 'Every preparation with its yield and its cost per unit.') }
        ]
      },
      {
        id: 'stack',
        name: t('06 · Con qué está hecho', '06 · What it is built with'),
        title: t('Una app a medida, sin planillas', 'A tailor-made app, no spreadsheets'),
        chips: tech('Python', 'Flask', 'Jinja', 'MySQL', 'Bootstrap', 'JavaScript'),
        body: t(
          'Una aplicación Flask con plantillas Jinja y Bootstrap sobre MySQL. Las consultas calculan el costo de cada ingrediente con su merma, y Python arma el de cada preparación y cada pizza. Las fotos de la carta se suben desde la misma aplicación.',
          'A Flask app with Jinja templates and Bootstrap on MySQL. The queries work out the cost of each ingredient with its trim waste, and Python builds that of each preparation and each pizza. The menu photos are uploaded from the app itself.'
        )
      }
    ],
    contact: {
      id: contactId,
      title: t('¿Sabés cuánto te cuesta de verdad lo que vendés?', 'Do you know what what you sell really costs you?'),
      text: t('Puedo convertir tus recetas, insumos y precios en una herramienta que calcule el costo real y el precio de venta.', 'I can turn your recipes, supplies and prices into a tool that works out the real cost and the sale price.'),
      actions: [
        { href: `mailto:${PROFILE.email}`, label: t(PROFILE.email) },
        { href: panelAddress(project.id), label: t('Volver al portfolio', 'Back to the portfolio') }
      ]
    }
  };
}

function centroPage() {
  const project = panel('leadership');
  const contactId = 'contacto';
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
    back: { href: panelAddress(project.id), label: t('← Volver al portfolio', '← Back to the portfolio') },
    chapter: project.chapter,
    eyebrow: project.eyebrow,
    title: project.title,
    highlight: t('Centro', 'Student'),
    pitch: t(
      'En noviembre de 2023 nuestra lista, Franja Morada, ganó la elección del Centro de Estudiantes de la Facultad de Informática con más del doble de votos que la segunda, y en 2024 lo presidí. Además di clases abiertas y desarrollé el software que usaron los estudiantes.',
      'In November 2023 our list, Franja Morada, won the election of the Student Union of the School of Computer Science with more than twice the votes of the runner-up, and in 2024 I presided over it. I also taught open classes and built the software the students used.'
    ),
    capture: { src: photo, alt: t('El equipo de Franja Morada frente a la Facultad de Informática', 'The Franja Morada team in front of the School of Computer Science'), frame: 'photo' },
    actions: [
      { href: `#${contactId}`, label: t('Hablemos', "Let's talk") },
      { href: '#election-title', label: t('Ver la elección ↓', 'See the election ↓') }
    ],
    figures: [
      { value: t('61,92 %', '61.92%'), label: t('de los votos en 2023', 'of the vote in 2023') },
      { value: t('+888'), label: t('votos de ventaja sobre la segunda lista', 'votes ahead of the runner-up list') },
      { value: t('+3.500', '+3,500'), label: t('vistas en clases abiertas', 'views on open classes') }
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
          built('cinema', t('La web que elegía por votación la película de cada miércoles en la Sala CEFI.', 'The web app where students voted the film shown every Wednesday in the CEFI room.')),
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
    contact: {
      id: contactId,
      title: t('¿Necesitás a alguien que lidere y también construya?', 'Need someone who leads and also builds?'),
      text: t('Coordiné un equipo, representé a miles de estudiantes y escribí el software que usaban. Puedo hacer lo mismo en tu equipo.', 'I coordinated a team, represented thousands of students and wrote the software they used. I can do the same in your team.'),
      actions: [
        { href: `mailto:${PROFILE.email}`, label: t(PROFILE.email) },
        { href: panelAddress(project.id), label: t('Volver al portfolio', 'Back to the portfolio') }
      ]
    }
  };
}

const MENU_REPOSITORY = 'https://github.com/neurohogar/meal-planner';
const MENU_APP = 'https://menu.reimon.dev/';

function menuPage() {
  const project = panel('menu');
  const scenarios = groupedNumber(project.scenarios);
  const contactId = 'contacto';
  const shots = [
    ...project.shots,
    shot('menu-recetas.webp', t('Lista de recetas del grupo con buscador y botón para agregar', 'The group’s recipe list with search and an add button'), t('Recetas · buscador', 'Recipes · search'))
  ];
  const capture = (name) => {
    const { src, alt } = shots.find((item) => item.src.endsWith(`/${name}.webp`));
    return { src, alt };
  };
  // R57: the desktop capture, shown only by the page's header, framed in a desktop frame (R43).
  const desktop = shot('menu-escritorio.webp', t('Menú en la computadora: la lista de recetas con buscador y la barra de pestañas arriba', 'Menú on a computer: the recipe list with search and the tab bar at the top'), t('menu.reimon.dev'));
  // The `Scenario` lines of the implemented features of the repository's features/ on 2026-12-18; they add up to the badge's count.
  const areas = usageRows([
    { name: t('Entrar, grupos e invitaciones', 'Sign-in, groups and invitations'), count: 32 },
    { name: t('Cargar, editar y borrar recetas', 'Adding, editing and deleting recipes'), count: 28 },
    { name: t('Lista, buscador y sugerencias', 'List, search and suggestions'), count: 18 },
    { name: t('Dos personas editando la misma receta', 'Two people editing the same recipe'), count: 14 }
  ]);

  return {
    id: 'menu',
    documentTitle: t('Menú — reimon.dev'),
    description: t(
      'Menú: una PWA de código abierto donde una casa comparte sus recetas en tiempo real y, pronto, arma el menú del mes y su lista de compras.',
      'Menú: an open-source PWA where a household shares its recipes in real time and, soon, plans the month’s meals and its shopping list.'
    ),
    back: { href: panelAddress(project.id), label: t('← Volver al portfolio', '← Back to the portfolio') },
    chapter: project.chapter,
    eyebrow: project.eyebrow,
    title: project.title,
    pitch: t(
      '«¿Qué comemos esta semana y qué compramos?» no debería necesitar planillas ni archivos. Menú reúne las recetas de la casa en una app instalable, y lo que carga una persona aparece al instante en el teléfono de las demás.',
      '“What are we eating this week, and what do we buy?” should not need spreadsheets or files. Menú keeps the household’s recipes in an installable app, and what one person adds shows up instantly on everyone else’s phone.'
    ),
    capture: windowCapture(desktop),
    actions: [
      { href: `#${contactId}`, label: t('Hablemos', "Let's talk") },
      { href: MENU_APP, label: t('Abrir Menú ↗', 'Open Menú ↗') },
      { href: MENU_REPOSITORY, label: t('Ver el código en GitHub ↗', 'View the code on GitHub ↗') }
    ],
    figures: [
      { value: scenarios, label: t('escenarios Gherkin, cada uno probado por mutación', 'Gherkin scenarios, each one tested by mutation') },
      { value: t('145'), label: t('pruebas de permisos y funciones en la base', 'permission and function tests in the database') },
      { value: t('6'), label: t('casos de edición simultánea, resueltos fila por fila', 'simultaneous-editing cases, resolved row by row') },
      { value: t('0'), label: t('reglas o avisos sobre lo que se come', 'rules or warnings about what you eat') }
    ],
    sections: [
      {
        id: 'problem',
        name: t('01 · El problema', '01 · The problem'),
        title: t('Qué comemos y qué compramos', 'What we eat and what we buy'),
        body: t(
          'Antes, el menú de la casa vivía en archivos de texto y un script de Python con validaciones: funcionaba, pero había que abrir una terminal para decidir la cena. Menú lo reemplaza por algo que se usa desde el teléfono, entre varias personas, sin reglas sobre la comida: los carbohidratos y las porciones son solo datos.',
          'The household menu used to live in text files and a Python script with validations: it worked, but deciding dinner meant opening a terminal. Menú replaces it with something used from a phone, by several people, with no rules about food: carbs and servings are just data.'
        )
      },
      {
        id: 'advisor',
        name: t('02 · Cómo se usa', '02 · How it works'),
        title: t('Del link de invitación a la receta', 'From the invitation link to the recipe'),
        steps: [
          { lead: t('Entrar.', 'Sign in.'), text: t('Con la cuenta de Google, sin registrarse ni esperar aprobación.', 'With a Google account, with no sign-up and no approval to wait for.') },
          { lead: t('Invitar.', 'Invite.'), text: t('Cada grupo tiene un link; quien lo abre queda adentro. «Nuevo link» invalida el anterior al instante.', 'Every group has a link; whoever opens it is in. “New link” voids the old one at once.') },
          { lead: t('Cargar.', 'Add.'), text: t('Ingredientes con cantidad y unidad, porciones, carbohidratos por porción y nota; el grupo sugiere lo que ya usa.', 'Ingredients with amount and unit, servings, carbs per serving and a note; the group suggests what it already uses.') },
          { lead: t('Buscar.', 'Search.'), text: t('«limon» encuentra «Limonada» por su ingrediente: sin distinguir mayúsculas ni acentos, en el nombre, los ingredientes y la nota.', '“limon” finds “Limonada” through its ingredient: ignoring case and accents, in the name, the ingredients and the note.') }
        ],
        capture: capture('menu-receta')
      },
      {
        id: 'gates',
        name: t('03 · En tiempo real', '03 · In real time'),
        title: t('Dos personas, la misma receta', 'Two people, one recipe'),
        lead: t(
          'Si alguien guarda una receta mientras otra persona la está editando, el formulario abierto se actualiza sin perder lo que esa persona escribió:',
          'If someone saves a recipe while another person is editing it, the open form updates without losing what that person typed:'
        ),
        cards: [
          { title: t('Lo tuyo se queda', 'Yours stays'), text: t('Un campo que tocaste conserva tu valor, aunque el otro también lo haya cambiado.', 'A field you touched keeps your value, even if the other person changed it too.') },
          { title: t('Lo del otro llega', 'Theirs arrives'), text: t('Lo que cambió solo la otra persona aparece en tu formulario, sin recargar.', 'What only the other person changed shows up in your form, with no reload.') },
          { title: t('Fila por fila', 'Row by row'), text: t('Cada ingrediente se combina como una unidad: agregados, cambios y borrados de los dos quedan en un orden previsible.', 'Each ingredient merges as one unit: both people’s additions, changes and deletions end up in a predictable order.') },
          { title: t('Un aviso, solo si hace falta', 'One notice, only when needed'), text: t('«Otro miembro cambió esta receta.» sale solo si cambió algo de lo que ves.', '“Another member changed this recipe.” shows only if something you see changed.') }
        ]
      },
      {
        id: 'app',
        name: t('04 · La app', '04 · The app'),
        title: t('Pensada para el teléfono', 'Built for the phone'),
        screens: [
          { ...capture('menu-recetas'), title: t('Recetas', 'Recipes'), text: t('El buscador filtra mientras se escribe; «+» agrega una receta nueva.', 'The search filters as you type; “+” adds a new recipe.') },
          { ...capture('menu-receta'), title: t('Receta', 'Recipe'), text: t('Ingredientes en el orden en que se cargaron, porciones, carbohidratos y nota.', 'Ingredients in the order they were added, servings, carbs and a note.') }
        ]
      },
      {
        id: 'speed',
        name: t('05 · Cómo avanza', '05 · How it is going'),
        title: t('Lo que ya funciona y lo que sigue', 'What already works and what comes next'),
        rows: [
          { tag: t('16 dic', '16 Dec'), text: t('Diseño: grupos con link de invitación, Supabase y el pipeline BDD.', 'Design: groups with an invitation link, Supabase and the BDD pipeline.') },
          { tag: t('17 dic', '17 Dec'), text: t('Entrar con Google, grupos, invitaciones, sacar a un miembro y salir.', 'Google sign-in, groups, invitations, removing a member and leaving.') },
          { tag: t('18 dic', '18 Dec'), text: t('Recetas, buscador, sugerencias y edición simultánea.', 'Recipes, search, suggestions and simultaneous editing.') },
          { tag: t('Ahora', 'Now'), text: t('El calendario del mes, con almuerzo y cena y varias recetas por comida.', 'The month’s calendar, with lunch and dinner and several recipes per meal.') },
          { tag: t('Después', 'Next'), text: t('La lista de compras por semana o por mes, y la lectura sin conexión.', 'The shopping list by week or month, and offline reading.') }
        ]
      },
      {
        id: 'tested',
        name: t('06 · Cómo está probado', '06 · How it is tested'),
        title: t(`${scenarios.es} escenarios, del link de invitación al formulario`, `${scenarios.en} scenarios, from the invitation link to the form`),
        lead: t(
          'Cada regla está escrita en Gherkin y desarrollada con bdd-pipeline: mutación del código y del Gherkin, pruebas de propiedades, pgTAP sobre los permisos de la base y Playwright contra Supabase local.',
          'Every rule is written in Gherkin and developed with bdd-pipeline: code and Gherkin mutation, property tests, pgTAP on the database permissions, and Playwright against a local Supabase.'
        ),
        uses: areas,
        more: { href: `${PORTFOLIO}bdd-pipeline/`, label: t('Ver cómo funciona bdd-pipeline →', 'See how bdd-pipeline works →') }
      },
      {
        id: 'stack',
        name: t('07 · Con qué está hecho', '07 · What it is built with'),
        title: t('Un core puro y cáscaras finas', 'A pure core and thin shells'),
        chips: tech('Svelte 5', 'TypeScript', 'Vite', 'Supabase', 'Postgres', 'Realtime', 'Row Level Security', 'PWA', 'Vitest', 'fast-check', 'Playwright', 'pgTAP', 'AGPL-3.0'),
        body: t(
          'Las reglas viven en TypeScript puro, sin Svelte, Supabase ni navegador, y un chequeo de arquitectura lo verifica. Los permisos están en la base: cada fila es visible solo para su grupo, y crear, unirse o salir son funciones de Postgres, no escrituras directas.',
          'The rules live in plain TypeScript, with no Svelte, Supabase or browser, and an architecture check enforces it. Permissions live in the database: every row is visible only to its group, and creating, joining or leaving are Postgres functions, not direct writes.'
        )
      }
    ],
    contact: {
      id: contactId,
      title: t('¿Una app que varias personas usan a la vez?', 'An app several people use at once?'),
      text: t('Puedo diseñar la sincronización, los permisos y las reglas, y probarlos uno por uno.', 'I can design the sync, the permissions and the rules, and test them one by one.'),
      actions: [
        { href: `mailto:${PROFILE.email}`, label: t(PROFILE.email) },
        { href: panelAddress(project.id), label: t('Volver al portfolio', 'Back to the portfolio') }
      ]
    }
  };
}

// R48 (S2, S16): the projects with a page of their own; each is served at `<id>/`.
export const PAGES = [bddPipelinePage(), germinatorPage(), tareasHogarPage(), turneroPage(), reibotPage(), cursoInicialPage(), cinemaPage(), pyzzaPage(), centroPage(), menuPage()];

// R48 (S16): the page of a project by its address; undefined when it has none.
export const projectPage = (id) => PAGES.find((page) => page.id === id);

// R48 (S16): every { es, en } pair of a project page, wherever it is nested.
export const pageStrings = (page) => textPairs(page);

// R48, R49, R50, R51, R52, R53, R54, R55, R56, R61 (S1, S2, S3): the pages with a layout of their own (Germinator, reiBOT, Pyzza!, Centro de Estudiantes, Curso Inicial, Cinema CEFI, bdd-pipeline, Turnero del CED, Tareas Hogar), built around their piece; Menú alone uses the template.
const OWN_LAYOUTS = ['germinator', 'reibot', 'pyzza', 'centro-estudiantes', 'curso-inicial', 'cinema', 'bdd-pipeline', 'turnero', 'tareas-hogar'];
export const hasOwnLayout = (page) => OWN_LAYOUTS.includes(page?.id);

// R49, R50, R52, R53, R54, R55, R56 (S3, S10, S16): the name line of a section, { es, en }: without its number ("Cómo se usa") on a page
// with a layout of its own, numbered ("02 · Cómo se usa") on the template.
export function sectionName(page, section) {
  if (!hasOwnLayout(page)) return section.name;
  const unnumbered = (text) => text.replace(/^\d+\s*·\s*/, '');
  return { es: unnumbered(section.name.es), en: unnumbered(section.name.en) };
}

// R51 (S19, S20): the monitor's call that opens a section, { word: { es, en }, number: 'T01' … }, the number being the section's
// place; undefined on a page without calls or for anything that is not one of its sections.
export function sectionCall(page, section) {
  if (!page?.call) return undefined;
  const place = page.sections.indexOf(section);
  if (place < 0) return undefined;
  return { word: page.call, number: `T${String(place + 1).padStart(2, '0')}` };
}
