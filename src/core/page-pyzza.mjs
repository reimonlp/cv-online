// The data of the project page served at `pyzza/`, in both languages. The browser loads this module on that page only.
import { MENU, PRICES, costToMake, costing, cutByCost, margaritaCosts, priceRange, salePrice } from './costing.mjs';
import { contactCall, fromPanel, talkButton, windowCapture } from './page-parts.mjs';
import { panel, pesos, shot, site, t, tech } from './panels.mjs';

// What each pizza of the menu carries: its name and its toppings.
const DISHES = {
  margarita: [t('Margarita'), t('Tomate, albahaca, orégano, oliva', 'Tomato, basil, oregano, olive oil')],
  fugazza: [t('Fugazza'), t('Cebolla rehogada, orégano, aceitunas verdes', 'Softened onion, oregano, green olives')],
  ratatouille: [t('Ratatouille'), t('Confit de tomate, zucchini, cebolla y berenjena', 'Confit of tomato, courgette, onion and aubergine')],
  espinaca: [t('Espinaca y cherry', 'Spinach and cherry tomato'), t('Espinaca, nuez moscada, cherrys salteados', 'Spinach, nutmeg, sautéed cherry tomatoes')],
  napolitana: [t('Napolitana'), t('Tomate, orégano, alcaparras, aceitunas verdes', 'Tomato, oregano, capers, green olives')],
  choclo: [t('Choclo y verdeo', 'Corn and spring onion'), t('Salsa blanca vegana, choclo, cebolla de verdeo, aceitunas negras', 'Vegan white sauce, corn, spring onion, black olives')],
  funghi: [t('Funghi'), t('Champiñones, rúcula, aceitunas negras', 'Mushrooms, rocket, black olives')],
  'tomate-ajo': [t('Tomate y ajo', 'Tomato and garlic'), t('Tomate, ajo, orégano, perejil, aceitunas verdes', 'Tomato, garlic, oregano, parsley, green olives')],
  morrones: [t('Morrones asados', 'Roasted peppers'), t('Conserva de morrón asado y ajo en aceite', 'Preserved roasted pepper and garlic in oil')],
  escabeche: [t('Escabeche'), t('Berenjena, zanahoria, cebolla y ajo en escabeche', 'Pickled aubergine, carrot, onion and garlic')],
  brocoli: [t('Brócoli y morrón', 'Broccoli and red pepper'), t('Brócoli, morrón asado, ajo, aceitunas negras', 'Broccoli, roasted pepper, garlic, black olives')]
};

const photo = (name) => site(`pyzza-porcion-${name}.webp`);
// One portion of the bill: what it is, what it cost and, when a rule of the app shows there, that rule.
const portion = (id, name, amount, { src, tone, note, tag } = {}) => ({ id, name, amount, value: pesos(amount), src, tone, note, tag });

// The Pyzza! page answers one question, what a pizza costs, with the pizza: whole and with its price, as the customer sees
// it; cut by what each part costs, as the app does; and the whole menu, worked out again as a price moves.
// Its facts and figures come from the app's code and data; it gives no sales figures and does not link its private repository.
function pyzzaPage() {
  const project = panel('pyzza');
  const margarita = costing('margarita');
  const costs = margaritaCosts();
  const ingredients = shot('pyzza-ingredientes-lista.webp', t('Ingredientes con cantidad, rendimiento y precio', 'Ingredients with quantity, yield and price'), t('Ingredientes', 'Ingredients'));

  return {
    id: 'pyzza',
    documentTitle: t('Pyzza! — reimon.dev'),
    description: t(
      'Pyzza!: la aplicación que calculaba el costo real de cada pizza vegana de un emprendimiento propio en La Plata. Ingredientes, preparaciones, merma, gas y margen, en un solo precio.',
      'Pyzza!: the app that worked out the real cost of every vegan pizza I sold from my own business in La Plata. Ingredients, preparations, trim waste, gas and margin, in a single price.'
    ),
    ...fromPanel(project),
    pitch: t(
      'Vendía pizzas veganas con quesos vegetales propios y necesitaba saber cuánto me costaba cada una de verdad. Desarrollé la aplicación que hace esa cuenta y propone el precio de venta.',
      'I sold vegan pizzas with plant-based cheeses of my own making, and I needed to know what each one really cost me. I built the app that does that sum and proposes the sale price.'
    ),
    actions: [talkButton(), { href: '#cuenta', label: t('Ver la cuenta ↓', 'See the sum ↓') }],
    served: {
      src: site('pyzza-pizza.webp'),
      alt: t('Pizza Margarita vegana con tomate, albahaca y orégano', 'Vegan Margarita pizza with tomato, basil and oregano'),
      name: t('Margarita'),
      price: pesos(margarita.price, 0),
      when: t('precio de 2021', '2021 price, in pesos')
    },
    bill: {
      id: 'cuenta',
      title: t('La misma pizza, cortada por lo que cuesta', 'The same pizza, cut by what it costs'),
      lead: t(
        'El cliente ve una Margarita a $500. Pyzza! ve diez costos, y acá cada porción es tan ancha como el suyo.',
        'The customer sees a Margarita for $500. Pyzza! sees ten costs, and here each portion is as wide as its own.'
      ),
      portions: cutByCost([
        portion('paparella', t('Queso de papa', 'Potato cheese'), costs.paparella, { src: photo('paparella'), note: t('Es otra receta. Rinde para cuatro pizzas y cada una paga su parte.', 'It is a recipe of its own. It makes enough for four pizzas, and each one pays its share.'), tag: t('Queso', 'Cheese') }),
        portion('tomate', t('Tomate', 'Tomato'), costs.tomato, { src: photo('tomate'), note: t('Lleva 400 g y se pagan 421: el tomate rinde 95 %, y lo que se descarta también cuesta.', 'It takes 400 g and pays for 421: tomato yields 95%, and what is trimmed away costs money too.'), tag: t('Tomate', 'Tomato') }),
        portion('caja', t('Caja', 'Box'), costs.box, { tone: 'box', tag: t('Caja', 'Box') }),
        portion('prepizza', t('Prepizza', 'Pizza base'), costs.base, { src: photo('prepizza'), note: t('Otra receta dentro de la receta, con su propia hora de horno.', 'Another recipe inside the recipe, with an hour of oven of its own.'), tag: t('Prepizza', 'Base') }),
        portion('albahaca', t('Albahaca', 'Basil'), costs.basil, { src: photo('albahaca'), tag: t('Albahaca', 'Basil') }),
        portion('salsa', t('Salsa de tomate', 'Tomato sauce'), costs.sauce, { src: photo('salsa'), tag: t('Salsa', 'Sauce') }),
        portion('oliva', t('Aceite de oliva', 'Olive oil'), costs.olive, { tone: 'oil' }),
        portion('oregano', t('Orégano', 'Oregano'), costs.oregano, { tone: 'herb' }),
        portion('gas', t('Gas', 'Gas'), costs.gas, { tone: 'gas', note: t('20 minutos de horno, por lo que consume y lo que vale el gas.', '20 minutes in the oven, by what it burns and what gas costs.') }),
        portion('sal', t('Sal', 'Salt'), costs.salt, { tone: 'salt' })
      ]),
      totals: [
        { label: t('Hacerla cuesta', 'Making it costs'), value: pesos(margarita.cost) },
        // As the app's costing shows it: from the cost to the cent, not from the sum the prices of the menu come from.
        { label: t('Con un margen de 200 %', 'With a 200% margin'), value: pesos(salePrice(margarita.cost).withMargin) },
        { label: t('En la carta', 'On the menu'), value: pesos(margarita.price, 0), note: t('redondeado a los $50 más cercanos', 'rounded to the nearest $50') }
      ]
    },
    prices: {
      id: 'precios',
      title: t('Subí un precio y mirá la carta', 'Raise a price and watch the menu'),
      lead: t(
        'Los insumos cambiaban de precio seguido. La app vuelve a calcular las preparaciones, las once pizzas y la carta con cada precio nuevo. Acá hace lo mismo.',
        'Supplies changed price often. With every new price the app works out the preparations, the eleven pizzas and the menu again. Here it does the same.'
      ),
      pick: t('Ingrediente', 'Ingredient'),
      supplies: [
        { id: 'flour', name: t('Harina', 'Flour'), pack: t('el kilo', 'a kilo') },
        { id: 'potato', name: t('Papa', 'Potato'), pack: t('el kilo', 'a kilo') },
        { id: 'tomato', name: t('Tomate', 'Tomato'), pack: t('el kilo', 'a kilo') },
        { id: 'lemon', name: t('Limón', 'Lemon'), pack: t('el kilo', 'a kilo') },
        { id: 'yeast', name: t('Levadura nutricional', 'Nutritional yeast'), pack: t('los 200 g', 'for 200 g') },
        { id: 'olive', name: t('Aceite de oliva', 'Olive oil'), pack: t('el medio litro', 'a half litre') }
      ].map((supply) => ({ ...supply, price: PRICES[supply.id], ...priceRange(supply.id) })),
      costs: [
        { id: 'base', name: t('Prepizza', 'Pizza base') },
        { id: 'paparella', name: t('Queso de papa', 'Potato cheese') },
        { id: 'margarita', name: t('Una Margarita', 'One Margarita') }
      ].map((cost) => ({ ...cost, value: pesos(costToMake(cost.id)) })),
      costsTitle: t('Lo que cuesta hacer', 'What it costs to make'),
      reset: t('Volver a los precios de 2021', 'Back to the 2021 prices'),
      menuTitle: t('La carta', 'The menu'),
      says: {
        start: t('Estos son los precios de 2021, en pesos.', 'These are the 2021 prices, in Argentine pesos.'),
        same: t('Cambió el costo, pero ningún precio de la carta: el redondeo a $50 lo absorbe.', 'The cost changed, but no price on the menu did: rounding to $50 absorbs it.'),
        one: t('Cambia 1 de las 11 pizzas.', '1 of the 11 pizzas changes.'),
        many: t('Cambian {n} de las 11 pizzas.', '{n} of the 11 pizzas change.'),
        all: t('Cambian las 11 pizzas.', 'All 11 pizzas change.')
      },
      before: t('antes', 'was'),
      menu: MENU.map((id) => ({ id, src: site(`pyzza-carta-${id}.webp`), name: DISHES[id][0], toppings: DISHES[id][1], price: costing(id).price }))
    },
    made: {
      id: 'app',
      title: t('No guarda ningún costo: lo calcula cada vez', 'It stores no cost: it works it out every time'),
      texts: [
        t(
          'Cambiar un precio no obliga a corregir nada más. Cada costo sale del último precio de cada ingrediente en el momento de abrir la página, y los precios anteriores quedan guardados con su fecha.',
          'Changing a price leaves nothing else to correct. Every cost comes from the latest price of each ingredient the moment the page opens, and the former prices are kept with their date.'
        ),
        t(
          'La carta, con fotos y precios, es pública. El detalle de los costos queda detrás del inicio de sesión.',
          'The menu, with photos and prices, is public. The cost breakdown stays behind the sign-in.'
        )
      ],
      chips: tech('Python', 'Flask', 'Jinja', 'MySQL', 'Bootstrap', 'JavaScript'),
      windows: [windowCapture(project.app), windowCapture(ingredients)]
    },
    contact: contactCall(project,
      t('¿Sabés cuánto te cuesta de verdad lo que vendés?', 'Do you know the real cost of what you sell?'),
      t('Puedo convertir tus recetas, insumos y precios en una herramienta que calcule el costo real y el precio de venta.', 'I can turn your recipes, supplies and prices into a tool that works out the real cost and the sale price.'))
  };
}

export const page = pyzzaPage();
