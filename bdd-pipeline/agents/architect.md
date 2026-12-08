<!-- slot: archCheck -->
**Checks automáticos**: mantené `npm run check:arch` (`scripts/check-arch.mjs`): `src/core` sin IO ni DOM, sin imports de `src/ui` ni de `acceptance/`, y la UI consume el core. Si la corrección correcta es una regla nueva de dependencias, agregala ahí.
<!-- slot: propertyTests -->
**Property tests** con `node:test` en `tests/core/properties.test.mjs`: invariantes, rangos amplios de entrada, idempotencia, orden. Los candidatos naturales son la resolución de idioma y tema, los textos prohibidos, los enlaces permitidos, el zoom y los cuadros del caso de bdd-pipeline. Listo cuando cada regla del core con una propiedad expresable tiene la suya.
<!-- slot: architectGreen -->
`npm run test:ci`, `npx vitest run --project acceptance` y `npm run check:arch`
