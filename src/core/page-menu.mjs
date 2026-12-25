// The data of the project page served at `menu/`, in both languages. The browser loads this module on that page only.
import { captureFrom, contactCall, fromPanel, pipelinePageLink, talkButton, windowCapture } from './page-parts.mjs';
import { panel, shot, t, tech } from './panels.mjs';

const MENU_REPOSITORY = 'https://github.com/neurohogar/meal-planner';
const MENU_APP = 'https://menu.reimon.dev/';

// R57 (S35): an item of the shopping list, { name, amount, uses }, from the meals that ask for it, each
// { recipe, amount }: its total is always their sum, never typed. Amounts are whole, and `unit` follows each one.
export function shoppingNeed(name, unit, uses) {
  return {
    name,
    amount: `${uses.reduce((sum, use) => sum + use.amount, 0)}${unit}`,
    uses: uses.map(({ recipe, amount }) => ({ recipe, amount: `${amount}${unit}` }))
  };
}

// R57 (S37): the merge of two people's changes to one recipe, by the app's own rules. The form holds each side's own
// rows, marked with whose they are, so it cannot say something else than what each one wrote; the row that lost stays out.
function menuMerge(title) {
  const row = (es, en) => ({ text: t(es, en) });
  const servings = row('Porciones: 8', 'Servings: 8');
  const pumpkin = row('Zapallo 1,5 kg', 'Pumpkin 1.5 kg');
  const lostServings = { ...row('Porciones: 6', 'Servings: 6'), lost: t('queda la tuya', 'yours wins') };
  const onion = row('Cebolla 3', 'Onion 3');
  const nutmeg = row('Nuez moscada', 'Nutmeg');
  const by = (side, { text }) => ({ text, by: side });
  return {
    yours: { who: t('Vos, editando', 'You, editing'), rows: [servings, pumpkin] },
    theirs: { who: t('Otra persona guarda', 'Someone else saves'), rows: [lostServings, onion, nutmeg] },
    result: {
      title,
      who: t('Tu formulario', 'Your form'),
      notice: t('Otro miembro cambió esta receta.', 'Another member changed this recipe.'),
      // Yours first, then what only the other changed, what nobody changed and the row the other added.
      rows: [
        by('yours', servings),
        by('yours', pumpkin),
        by('theirs', onion),
        row('Queso cremoso 200 g', 'Soft cheese 200 g'),
        row('Huevos 3', 'Eggs 3'),
        row('Sal a gusto', 'Salt to taste'),
        by('theirs', nutmeg)
      ],
      marks: { yours: t('tuyo', 'yours'), theirs: t('del otro', 'theirs') }
    }
  };
}

function menuPage() {
  const project = panel('menu');
  const phones = captureFrom([
    ...project.shots,
    shot('menu-recetas.webp', t('Lista de recetas del grupo con buscador y botón para agregar', 'The group’s recipe list with search and an add button')),
    shot('menu-dia.webp', t('Jueves 17 de diciembre: tarta de zapallo y ensalada mixta en el almuerzo, omelette en la cena', 'Thursday 17 December: pumpkin tart and mixed salad for lunch, an omelette for dinner'))
  ]);
  // R57 (S32): the desktop calendar in the site's window frame (R43).
  const month = shot('menu-mes.webp', t('El calendario de diciembre en la computadora: almuerzos y cenas de cada día, con el jueves 17 marcado', 'The December calendar on a computer: each day’s lunches and dinners, with Thursday 17 marked'), t('menu.reimon.dev'));
  // R57 (S28, S38): the tested areas, by name only; the hero's second fact counts them.
  const areas = [
    t('Entrar, grupos e invitaciones', 'Sign-in, groups and invitations'),
    t('Recetas, buscador y sugerencias', 'Recipes, search and suggestions'),
    t('Dos personas editando la misma receta', 'Two people editing the same recipe'),
    t('El calendario del mes', 'The month’s calendar'),
    t('La lista de compras y sus tildes', 'The shopping list and its ticks')
  ];
  // R57 (S35): the meals of the captured week (13 to 19 December) behind each item of the shopping.
  const from = (recipe, amount) => ({ recipe, amount });
  const [tart, omelette, stew, soup, salad, chicken, schnitzel] = [
    t('Tarta de zapallo', 'Pumpkin tart'), t('Omelette'), t('Guiso de lentejas', 'Lentil stew'), t('Sopa de calabaza', 'Squash soup'),
    t('Ensalada mixta', 'Mixed salad'), t('Pollo al limón', 'Lemon chicken'), t('Milanesas')
  ];

  return {
    id: 'menu',
    documentTitle: t('Menú — reimon.dev'),
    description: t(
      'Menú: una PWA de código abierto donde una casa comparte sus recetas, arma el menú del mes y saca la lista de compras, todo en tiempo real.',
      'Menú: an open-source PWA where a household shares its recipes, plans the month’s meals and gets its shopping list, all in real time.'
    ),
    ...fromPanel(project),
    pitch: t(
      '«¿Qué comemos esta semana y qué compramos?» se contesta en un solo lugar. La casa carga sus recetas, las reparte en el mes y la lista de compras sale sumada, en el teléfono de todos y al instante.',
      '“What are we eating this week, and what do we buy?” gets answered in one place. The household adds its recipes, spreads them over the month, and the shopping list comes out added up, on everyone’s phone at once.'
    ),
    capture: phones('menu-receta'),
    actions: [
      talkButton(),
      { href: MENU_APP, label: t('Abrir Menú ↗', 'Open Menú ↗') },
      { href: MENU_REPOSITORY, label: t('Ver el código en GitHub ↗', 'View the code on GitHub ↗') }
    ],
    figures: [
      { value: t('1'), label: t('link para sumar a toda la casa', 'link to bring in the whole household') },
      { value: t(String(areas.length)), label: t('áreas con escenarios Gherkin, probadas por mutación', 'areas with Gherkin scenarios, tested by mutation') },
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
        title: t('De la invitación a la mesa', 'From the invitation to the table'),
        steps: [
          { lead: t('Invitar.', 'Invite.'), text: t('Se entra con la cuenta de Google y cada grupo tiene un link: quien lo abre queda adentro. «Nuevo link» invalida el anterior al instante.', 'You sign in with a Google account and every group has a link: whoever opens it is in. “New link” voids the old one at once.') },
          { lead: t('Cargar.', 'Add.'), text: t('Ingredientes con cantidad y unidad, porciones, carbohidratos por porción y nota; el grupo sugiere lo que ya usa.', 'Ingredients with amount and unit, servings, carbs per serving and a note; the group suggests what it already uses.') },
          { lead: t('Buscar.', 'Search.'), text: t('«limon» encuentra «Limonada»: sin distinguir mayúsculas ni acentos, en el nombre, los ingredientes y la nota.', '“limon” finds “Limonada”: ignoring case and accents, in the name, the ingredients and the note.') },
          { lead: t('Planificar.', 'Plan.'), text: t('Almuerzo y cena de cada día, con varias recetas por comida. Si la receta no existe, se crea desde el mismo buscador.', 'Lunch and dinner for each day, with several recipes per meal. If the recipe does not exist, it is created from the same search.') }
        ],
        capture: phones('menu-recetas')
      },
      {
        id: 'app',
        name: t('03 · El mes', '03 · The month'),
        title: t('Todo el mes a la vista', 'The whole month in view'),
        lead: t(
          'En la computadora, la grilla del mes; en el teléfono, un día abierto con sus dos comidas. Es la misma app, y lo que agrega una persona aparece en las dos pantallas sin recargar.',
          'On a computer, the month’s grid; on a phone, one day open with its two meals. It is the same app, and what one person adds shows up on both screens with no reload.'
        ),
        month: windowCapture(month),
        day: phones('menu-dia')
      },
      {
        id: 'shopping',
        name: t('04 · Las compras', '04 · The shopping'),
        title: t('La lista se escribe sola', 'The list writes itself'),
        lead: t(
          'Se elige la semana, el mes o las fechas, y Menú suma los ingredientes de cada comida. Estas son cuatro líneas de la semana del 13 al 19 de diciembre, la del calendario de arriba:',
          'Pick the week, the month or any dates, and Menú adds up the ingredients of every meal. These are four lines of the week of 13 to 19 December, the one in the calendar above:'
        ),
        needs: [
          shoppingNeed(t('Cebolla', 'Onion'), '', [from(stew, 1), from(salad, 1), from(soup, 1), from(tart, 2), from(salad, 1)]),
          shoppingNeed(t('Huevos', 'Eggs'), '', [from(tart, 3), from(omelette, 4), from(schnitzel, 2)]),
          shoppingNeed(t('Papa', 'Potato'), '', [from(stew, 3), from(soup, 1), from(chicken, 4)]),
          shoppingNeed(t('Queso cremoso', 'Soft cheese'), ' g', [from(tart, 200), from(omelette, 100)])
        ],
        note: t('Los tildes son de todo el grupo: lo que alguien ya puso en el changuito, los demás lo ven tachado.', 'The ticks belong to the whole group: what someone already put in the cart, the others see crossed out.')
      },
      {
        id: 'gates',
        name: t('05 · En tiempo real', '05 · In real time'),
        title: t('Dos personas, la misma receta', 'Two people, one recipe'),
        lead: t(
          'Si alguien guarda una receta mientras la estás editando, tu formulario se actualiza sin perder lo que escribiste:',
          'If someone saves a recipe while you are editing it, your form updates without losing what you typed:'
        ),
        merge: menuMerge(tart),
        cards: [
          { title: t('Lo tuyo se queda', 'Yours stays'), text: t('Un campo que tocaste conserva tu valor, aunque el otro también lo haya cambiado.', 'A field you touched keeps your value, even if the other person changed it too.') },
          { title: t('Lo del otro llega', 'Theirs arrives'), text: t('Lo que cambió solo la otra persona aparece en tu formulario, sin recargar.', 'What only the other person changed shows up in your form, with no reload.') },
          { title: t('Fila por fila', 'Row by row'), text: t('Cada ingrediente se combina como una unidad: agregados, cambios y borrados de los dos quedan en un orden previsible.', 'Each ingredient merges as one unit: both people’s additions, changes and deletions end up in a predictable order.') },
          { title: t('Un aviso, solo si hace falta', 'One notice, only when needed'), text: t('El aviso sale solo si cambió algo de lo que ves.', 'The notice shows only if something you see changed.') }
        ]
      },
      {
        id: 'tested',
        name: t('06 · Cómo está probado', '06 · How it is tested'),
        title: t('Todo probado, del link a los tildes', 'Everything tested, from the link to the ticks'),
        lead: t(
          'Cada regla está escrita en Gherkin y desarrollada con bdd-pipeline: mutación del código y del Gherkin, pruebas de propiedades, pgTAP sobre los permisos de la base y Playwright contra Supabase local.',
          'Every rule is written in Gherkin and developed with bdd-pipeline: code and Gherkin mutation, property tests, pgTAP on the database permissions, and Playwright against a local Supabase.'
        ),
        uses: areas.map((name) => ({ name })),
        more: pipelinePageLink()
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
    contact: contactCall(project,
      t('¿Una app que varias personas usan a la vez?', 'An app several people use at once?'),
      t('Puedo diseñar la sincronización, los permisos y las reglas, y probarlos uno por uno.', 'I can design the sync, the permissions and the rules, and test them one by one.'))
  };
}

export const page = menuPage();
