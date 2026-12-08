<!-- slot: coverage -->
**Cobertura**: corré `node --test --experimental-test-coverage tests/core/*.test.mjs tests/ui/*.test.mjs` y subila donde tenga sentido.
<!-- slot: crap -->
**CRAP**: corré `crapper` sobre **todo** `{{vars.coreDir}}` y bajá cada función a 10 o menos. Listo cuando el exit es 0.
<!-- slot: dry -->
**DRY**: `dryer` no lee `.mjs`; buscá duplicación a mano en `{{vars.coreDir}}` y `{{vars.uiDir}}` (con `codegraph_explore`) y reducila donde sea razonable.
