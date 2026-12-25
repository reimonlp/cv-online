// The data of the project page served at `pyzza/`, in both languages. The browser loads this module on that page only.
import { contactCall, fromPanel, talkButton, windowCapture } from './page-parts.mjs';
import { margaritaReceipt, panel, shot, t, tech } from './panels.mjs';

// The Pyzza! page, the case of the app that costed every pizza of a vegan pizza business.
// Its facts and figures come from the app's code and data; it gives no sales figures and does not link its private repository.
function pyzzaPage() {
  const project = panel('pizzas');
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
      'Pyzza!: the app that worked out the real cost of every vegan pizza I sold from my own business in La Plata. Ingredients, preparations, trim waste, gas and margin, in a single price.'
    ),
    ...fromPanel(project),
    highlight: t('Py'),
    pitch: t(
      'Vendía pizzas veganas con quesos vegetales de producción propia y necesitaba saber cuánto me costaba cada una de verdad. Desarrollé Pyzza!, la aplicación que suma ingredientes, preparaciones, merma, caja y gas, y propone el precio de venta.',
      'I sold vegan pizzas with plant-based cheeses of my own making, and I needed to know what each one really cost me. I built Pyzza!, the app that adds up ingredients, preparations, trim waste, the box and the gas, and proposes the sale price.'
    ),
    capture: windowCapture(project.app),
    actions: [
      talkButton(),
      { href: '#advisor-title', label: t('Ver cómo se calcula ↓', 'See how it is worked out ↓') }
    ],
    figures: [
      { value: t('11'), label: t('pizzas en la carta, cada una con su costo', 'pizzas on the menu, each with its cost') },
      { value: t('12'), label: t('preparaciones propias con costo por unidad', 'house-made preparations with a cost per unit') },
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
          "A home-made vegan pizza is not flour plus tomato: it takes a pizza base, a sauce and a plant-based cheese that are recipes in their own right, ingredients that lose weight when trimmed, a box and minutes in a gas oven. Supply prices changed often, and recalculating eleven pizzas by hand was not sustainable."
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
    contact: contactCall(project,
      t('¿Sabés cuánto te cuesta de verdad lo que vendés?', 'Do you know the real cost of what you sell?'),
      t('Puedo convertir tus recetas, insumos y precios en una herramienta que calcule el costo real y el precio de venta.', 'I can turn your recipes, supplies and prices into a tool that works out the real cost and the sale price.'))
  };
}

export const page = pyzzaPage();
