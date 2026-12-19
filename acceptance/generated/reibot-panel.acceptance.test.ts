// Generado por acceptance/generator.ts. No editar.
import { describe } from 'vitest';
import { loadFeature, scenario } from './runtime';

const feature = loadFeature(new URL("./ir/reibot-panel.json", import.meta.url));

describe("reiBOT panel", () => {
	scenario(feature, 0, "reiBOT panel 1");
	scenario(feature, 1, "reiBOT panel 2");
	scenario(feature, 2, "reiBOT panel 3");
	scenario(feature, 3, "reiBOT panel 4");
	scenario(feature, 4, "reiBOT panel 5");
	scenario(feature, 5, "reiBOT panel 6");
	scenario(feature, 6, "reiBOT panel 7");
});
