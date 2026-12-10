// Generado por acceptance/generator.ts. No editar.
import { describe } from 'vitest';
import { loadFeature, scenario } from './runtime';

const feature = loadFeature(new URL("./ir/restobar-panel.json", import.meta.url));

describe("Restobar panel", () => {
	scenario(feature, 0, "Restobar panel 1");
	scenario(feature, 1, "Restobar panel 2");
	scenario(feature, 2, "Restobar panel 3");
});
