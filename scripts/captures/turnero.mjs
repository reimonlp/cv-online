// Retakes the Turnero del CED screenshots from a local checkout of the private foto-ced repo.
// Its kiosk (totem) and desk (puesto) apps run under Vite; every call they make to the API is
// answered here with sample data shaped like the backend's (queues and messages from its SQL dump),
// so nothing leaves the machine and no database is needed.
// usage: node scripts/captures/turnero.mjs <out dir> [totem url] [puesto url]
//   Start the apps first: in foto-ced/totem `npx vite --port 5301 --base /` (its router expects
//   /totem and /monitor at the root), in foto-ced/puesto `npx vite --port 5302`.
import { writeFileSync } from 'node:fs';
import { launch } from '../browser.mjs';

const [out, TOTEM = 'http://127.0.0.1:5301', PUESTO = 'http://127.0.0.1:5302'] = process.argv.slice(2);
if (!out) {
  console.error('usage: node scripts/captures/turnero.mjs <out dir> [totem url] [puesto url]');
  process.exit(1);
}

// The queues of the dump, in menu order.
const QUEUES = [
  [1, 'LIBRERÍA', 'L'], [2, 'PROGRAMAS', 'P'], [3, 'FOTOCOPIAS', 'F'], [4, 'ENCARGUES DE LIBROS', 'E'],
  [5, 'PROFESORES / PRIORIDAD POR EMBARAZO/DISCAPACIDAD', 'A'], [6, 'RETIRO DE PEDIDOS', 'R']
].map(([id, texto, prefix]) => ({ id, texto, prefix, visible: true, order: id }));
const queue = (prefix) => QUEUES.find((item) => item.prefix === prefix).texto;
// The desk app shows the real clock beside the queue, so the waiting times count back from now.
const clock = (minutesAgo) => new Date(Date.now() - minutesAgo * 60000).toTimeString().slice(0, 5);
const WAITING = [['F', 12, 9], ['L', 37, 8], ['P', 13, 6], ['F', 13, 5], ['R', 3, 3], ['L', 38, 2]]
  .map(([prefix, numero, minutes], index) => ({
    id: 40 + index, nombreCola: queue(prefix), prefix, numero, turno: `${prefix}${String(numero).padStart(2, '0')}`,
    dtAdded: `hoy a las ${clock(minutes)}`, dtCalled: null, delay: null, elapsed: `hace ${minutes} minutos`
  }));
const CALLED = [['F11', 2], ['L36', 1], ['P12', 3], ['E02', 1], ['A03', 2]]
  .map(([turno, puesto]) => ({ turno, puesto, dt_added: '2023-08-03T13:10:00.000Z', dt_called: '2023-08-03T13:14:00.000Z' }));
const MESSAGES = [{ id: 1, texto: 'Por favor retire número para su atención...', visible: 1 }];

const API = {
  'GET /totem/opciones': QUEUES,
  'GET /monitor/turnos': { puestoActual: 2, turnoActual: 'F11', turnosAnteriores: CALLED, demoraPromedio: 4.6 },
  'GET /monitor/mensajes': MESSAGES.map((message) => message.texto),
  'GET /puesto/colas': WAITING,
  'GET /config/totem': QUEUES,
  'GET /config/mensajes': MESSAGES
};

const tab = await launch();
try {
  await tab.send('Fetch.enable', { patterns: [{ urlPattern: '*/api/*' }] });
  tab.on('Fetch.requestPaused', ({ requestId, request }) => {
    const path = new URL(request.url).pathname.replace(/^\/api/, '').replace(/\/$/, '') || '/';
    const body = API[`${request.method} ${path}`] ?? (request.method === 'GET' ? [] : {});
    if (process.env.DEBUG) console.log(request.method, path);
    // The desk app sends a bearer token, so the browser asks first (OPTIONS) whether that is allowed.
    tab.send('Fetch.fulfillRequest', {
      requestId, responseCode: request.method === 'OPTIONS' ? 204 : 200,
      responseHeaders: [
        { name: 'Content-Type', value: 'application/json' }, { name: 'Access-Control-Allow-Origin', value: '*' },
        { name: 'Access-Control-Allow-Headers', value: '*' }, { name: 'Access-Control-Allow-Methods', value: '*' }
      ],
      body: Buffer.from(request.method === 'OPTIONS' || request.method === 'HEAD' ? '' : JSON.stringify(body)).toString('base64')
    });
  });
  await tab.prefer();
  // The desk app joins its server address and port without a colon, which no browser can open;
  // every API call is pointed at the page's own origin instead, where the interception answers it.
  await tab.send('Page.addScriptToEvaluateOnNewDocument', { source: `
    localStorage.setItem('authToken', 'sample');
    const open = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (method, url, ...rest) {
      return open.call(this, method, String(url).replace(/^https?:\\/\\/[^/]+\\/api\\//, '/api/'), ...rest);
    };` });
  for (const [name, url, size, scale] of [
    ['totem', `${TOTEM}/totem`, '1366x768', 2], ['monitor', `${TOTEM}/monitor`, '1920x1080', 1.5],
    ['puesto-colas', `${PUESTO}/colas`, '1280x720', 2], ['puesto-totem', `${PUESTO}/totem`, '1280x720', 2], ['puesto-mensajes', `${PUESTO}/mensajes`, '1280x720', 2]
  ]) {
    await tab.viewport(size, scale);
    await tab.open(url);
    await new Promise((done) => setTimeout(done, 2500));
    writeFileSync(`${out}/${name}.png`, await tab.screenshot());
    console.log(name, await tab.evaluate('location.pathname'));
  }
} finally {
  await tab.close();
}
