// Copy of the project pages (R48), one entry per project, each text in both languages side by side.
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
    { name: t('Este sitio', 'This site'), note: t('el portfolio que estás leyendo', 'the portfolio you are reading'), count: 292, href: PORTFOLIO },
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

// R48 (S2, S16): the projects with a page of their own; each is served at `<id>/`.
export const PAGES = [bddPipelinePage()];

// R48 (S16): the page of a project by its panel's id; undefined when it has none.
export const projectPage = (id) => PAGES.find((page) => page.id === id);

// R48 (S16): every { es, en } pair of a project page, wherever it is nested.
export const pageStrings = (page) => textPairs(page);
