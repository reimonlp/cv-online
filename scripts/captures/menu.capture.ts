import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
import { abreYEntra, creaGrupo } from '../../e2e/ayuda';
import { abreElDia, abreLaListaDeRecetas, agregaRecetaYVuelveAlCalendario, verMes, type Comida } from '../../e2e/calendario-ayuda';
import { agrega, d, ing } from '../../e2e/compras-ayuda';
import { abre, type Datos } from '../../e2e/recetas-ayuda';

// One household's December: ten recipes, a month of lunches and dinners.
const OUT = process.env.CAPTURE_OUT ?? '/tmp';
const PHONE = { width: 390, height: 780 };
const DESK = { width: 1000, height: 920 };
const THURSDAY = '2026-12-17T12:00:00-03:00';

const RECIPES: Record<string, Omit<Datos, 'filas'> & { items: string[] }> = {
  'Tarta de zapallo': { items: ['Zapallo (1 kg)', 'Cebolla (2)', 'Queso cremoso (200 g)', 'Huevos (3)', 'Sal (a gusto)'], porciones: '4', carbos: '30', nota: 'Horno fuerte 40 minutos hasta dorar.' },
  'Guiso de lentejas': { items: ['Lentejas (400 g)', 'Cebolla (1)', 'Zanahoria (2)', 'Papa (3)'], porciones: '4' },
  'Pollo al limón': { items: ['Pollo (1 kg)', 'Limón (2)', 'Papa (4)'], porciones: '4' },
  'Fideos con brócoli': { items: ['Fideos (500 g)', 'Brócoli (1)', 'Ajo (2 dientes)'], porciones: '4' },
  'Milanesas': { items: ['Carne (800 g)', 'Huevos (2)', 'Pan rallado (300 g)'], porciones: '4' },
  'Ensalada mixta': { items: ['Lechuga (1)', 'Tomate (3)', 'Cebolla (1)'], porciones: '4' },
  'Garbanzos tibios': { items: ['Garbanzos (400 g)', 'Tomate (2)', 'Limón (1)'], porciones: '3' },
  'Sopa de calabaza': { items: ['Calabaza (1 kg)', 'Cebolla (1)', 'Papa (1)'], porciones: '4' },
  'Omelette': { items: ['Huevos (4)', 'Queso cremoso (100 g)'], porciones: '2' },
  'Pizza casera': { items: ['Harina (500 g)', 'Muzzarella (400 g)', 'Tomate (3)'], porciones: '4' }
};
const [TARTA, GUISO, POLLO, FIDEOS, MILANESAS, ENSALADA, GARBANZOS, SOPA, OMELETTE, PIZZA] = Object.keys(RECIPES);
// Day of December: its lunch and its dinner.
const MONTH: [number, string[], string[]][] = [
  [1, [FIDEOS], [SOPA]], [2, [], [TARTA]], [3, [MILANESAS, ENSALADA], []], [4, [GUISO], [OMELETTE]], [5, [], [PIZZA]],
  [7, [POLLO], [SOPA]], [8, [GARBANZOS], [FIDEOS]], [9, [GUISO], []], [10, [], [MILANESAS]], [11, [TARTA], [OMELETTE]], [12, [], [PIZZA]],
  [13, [FIDEOS], []], [14, [GUISO], [ENSALADA]], [15, [GARBANZOS], [SOPA]], [16, [], [POLLO]], [17, [TARTA, ENSALADA], [OMELETTE]], [18, [MILANESAS], []], [19, [], [PIZZA]],
  [21, [GUISO], [TARTA]], [22, [POLLO], []], [23, [], [FIDEOS]], [26, [ENSALADA], [PIZZA]], [28, [GARBANZOS], [SOPA]], [29, [], [MILANESAS]], [30, [FIDEOS], []]
];

const sql = (query: string) => execFileSync('docker', ['exec', 'supabase_db_meal-planner', 'psql', '-U', 'postgres', '-Atv', 'ON_ERROR_STOP=1', '-c', query], { encoding: 'utf8' });
const GROUP_OF_CARO = "select grupo_id from public.miembros where persona_id = (select id from auth.users where email = 'caro@qa.test')";

test('Menú captures', async ({ browser }) => {
  if (sql(GROUP_OF_CARO).trim()) throw new Error('Caro already has a group in the local database: leave it from the app first');
  const context = await browser.newContext({ baseURL: 'http://127.0.0.1:4173', viewport: PHONE, deviceScaleFactor: 2, locale: 'es-AR', timezoneId: 'America/Argentina/Buenos_Aires', serviceWorkers: 'block' });
  await context.clock.setFixedTime(new Date(THURSDAY));
  const page = await context.newPage();
  const shoot = async (name: string) => {
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/${name}.png` });
  };
  try {
    await abreYEntra(page, 'Caro');
    await creaGrupo(page, 'Casa');
    await page.reload();
    await verMes(page, 'Diciembre 2026');
    for (const [name, { items, ...data }] of Object.entries(RECIPES)) await agregaRecetaYVuelveAlCalendario(page, name, { ...data, filas: items.map(ing) });
    for (const [day, lunch, dinner] of MONTH) {
      for (const [meal, names] of [['almuerzo', lunch], ['cena', dinner]] as [Comida, string[]][]) for (const name of names) await agrega(page, d(day), meal, name);
    }

    await abreLaListaDeRecetas(page);
    await shoot('menu-recetas');
    await abre(page, TARTA);
    await shoot('menu-receta');
    await abreElDia(page, d(17));
    await shoot('menu-dia');

    await page.setViewportSize(DESK);
    await page.reload();
    await verMes(page, 'Diciembre 2026');
    await expect(page.locator('.grilla .comida-del-mes').first()).toBeVisible();
    await shoot('menu-mes');
  } finally {
    // Only the group this run made: its recipes, days and ticks go with it.
    sql(`delete from public.grupos where id in (${GROUP_OF_CARO})`);
    await context.close();
  }
});
