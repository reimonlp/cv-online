// Screenshots of Pyzza!, the recipe costing app of the pizza venture, at twice the CSS pixels so
// the viewer can show them up close. Run through pizza.sh, which starts its database and server.
// usage: node scripts/captures/pizza.mjs <app url> <out dir>   (PIZZA_ADMIN_USER/PASSWORD in env)
import { writeFileSync } from 'node:fs';
import { launch } from '../browser.mjs';

const [app, out] = process.argv.slice(2);
const { PIZZA_ADMIN_USER: user, PIZZA_ADMIN_PASSWORD: password } = process.env;
if (!app || !out || !password) {
  console.error('usage: PIZZA_ADMIN_USER=… PIZZA_ADMIN_PASSWORD=… node scripts/captures/pizza.mjs <app url> <out dir>');
  process.exit(1);
}

const WIDTH = 1280;
const SCALE = 2;
const settle = () => new Promise((done) => setTimeout(done, 2500));

const tab = await launch();
try {
  // The photos live on imgur, which refuses a localhost referer, and the browser adds the referer
  // after interception; so they are downloaded here, without one, and handed to the page.
  const photos = new Map();
  const photo = (url) => {
    if (!photos.has(url)) photos.set(url, fetch(url).then(async (response) => ({
      status: response.status, type: response.headers.get('content-type') ?? 'image/jpeg',
      body: Buffer.from(await response.arrayBuffer()).toString('base64')
    })));
    return photos.get(url);
  };
  await tab.send('Fetch.enable', { patterns: [{ urlPattern: 'https://i.imgur.com/*' }] });
  tab.on('Fetch.requestPaused', async ({ requestId, request }) => {
    const { status, type, body } = await photo(request.url);
    tab.send('Fetch.fulfillRequest', {
      requestId, responseCode: status, body,
      responseHeaders: [{ name: 'Content-Type', value: type }, { name: 'Access-Control-Allow-Origin', value: '*' }]
    });
  });
  // The recipe detail needs a session; the login form sets its cookie for the rest of the run.
  await tab.viewport(`${WIDTH}x900`, SCALE);
  await tab.open(`${app}/login`);
  await tab.evaluate(`(() => {
    document.querySelector('[name="username"]').value = ${JSON.stringify(user)};
    document.querySelector('[name="password"]').value = ${JSON.stringify(password)};
    document.querySelector('form[action="/login"]').submit();
  })()`);
  await settle();

  // [file, path, whole page]: a whole page grows the viewport to its full height first.
  for (const [name, path, whole] of [
    ['recetas', '/recetas', true],
    ['receta', '/recetas/1', false],
    ['preparaciones', '/preparaciones', true],
    ['ingredientes', '/ingredientes', true]
  ]) {
    await tab.viewport(`${WIDTH}x900`, SCALE);
    await tab.open(`${app}${path}`);
    await settle();
    if (whole) {
      const height = await tab.evaluate('document.documentElement.scrollHeight');
      await tab.viewport(`${WIDTH}x${height}`, SCALE);
      await settle();
    }
    writeFileSync(`${out}/${name}.png`, await tab.screenshot());
    console.log(name, await tab.evaluate('location.pathname'));
  }
} finally {
  await tab.close();
}
