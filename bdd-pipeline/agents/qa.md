<!-- slot: suiteTime -->
menos de 1 minuto
<!-- slot: qaSpec -->
e2e/online-cv.mjs
<!-- slot: qaSuiteCommand -->
npm run build && npm run qa && npm run fit
<!-- slot: qaSingleRun -->
`npm run build && node e2e/online-cv.mjs` en primer plano; `npm run fit` comprueba que cada panel entre en una pantalla en los 8 tamaños y los 2 idiomas.
<!-- slot: qaScripts -->
**Scripts QA**: mantené cada flujo de `qa/online-cv.md` en `e2e/online-cv.mjs` y alineados: si cambia un procedimiento, cambia su flujo en el mismo trabajo.
   - Los flujos operan **solo por la interfaz**, como un visitante: clicks, teclado y lo que se ve en pantalla, en un Chromium headless por el protocolo DevTools.
   - Corren contra `dist/` servido por HTTP: corré `npm run build` antes.
   - Para mirar el resultado usá `npm run shot` (una captura) y `npm run fit` (cada panel entra en una pantalla).

   Listo cuando cada paso de cada procedimiento tiene su acción y su aserción en el script.
