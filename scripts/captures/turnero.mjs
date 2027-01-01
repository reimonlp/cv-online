// Retakes the Turnero del CED settings capture (R51) from a local checkout of the system, whose repository is private.
// Its desk app runs under Vite; every call it makes to the API is answered here with sample data shaped like
// the backend's (the queues of its SQL dump), so nothing leaves the machine and no database is needed.
// usage: node scripts/captures/turnero.mjs <out dir> [desk url]
//   Start the desk app first: in its folder, `npx vite --port 5302`.
import { writeFileSync } from 'node:fs';
import { launch } from '../browser.mjs';

const [out, DESK = 'http://127.0.0.1:5302'] = process.argv.slice(2);
if (!out) {
  console.error('usage: node scripts/captures/turnero.mjs <out dir> [desk url]');
  process.exit(1);
}

// The queues of the dump, in menu order.
const QUEUES = [
  [1, 'LIBRERÍA', 'L'], [2, 'PROGRAMAS', 'P'], [3, 'FOTOCOPIAS', 'F'], [4, 'ENCARGUES DE LIBROS', 'E'],
  [5, 'PROFESORES / PRIORIDAD POR EMBARAZO/DISCAPACIDAD', 'A'], [6, 'RETIRO DE PEDIDOS', 'R']
].map(([id, texto, prefix]) => ({ id, texto, prefix, visible: true, order: id }));
const API = { 'GET /config/totem': QUEUES };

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
  await tab.viewport('1280x720', 2);
  await tab.open(`${DESK}/totem`);
  await new Promise((done) => setTimeout(done, 2500));
  writeFileSync(`${out}/settings.png`, await tab.screenshot());
  console.log('settings', await tab.evaluate('location.pathname'));
} finally {
  await tab.close();
}
