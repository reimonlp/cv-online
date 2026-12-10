// Generado por acceptance/generator.ts. No editar.
import { describe } from 'vitest';
import { loadFeature, scenario } from './runtime';

const feature = loadFeature(new URL("./ir/bdd-pipeline-panel.json", import.meta.url));

describe("bdd-pipeline panel", () => {
	scenario(feature, 0, "bdd-pipeline panel 1");
	scenario(feature, 1, "bdd-pipeline panel 2");
	scenario(feature, 2, "bdd-pipeline panel 3");
	scenario(feature, 3, "bdd-pipeline panel 4");
	scenario(feature, 4, "bdd-pipeline panel 5");
	scenario(feature, 5, "bdd-pipeline panel 6");
});
