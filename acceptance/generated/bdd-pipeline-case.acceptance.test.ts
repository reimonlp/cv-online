// Generado por acceptance/generator.ts. No editar.
import { describe } from 'vitest';
import { loadFeature, scenario } from './runtime';

const feature = loadFeature(new URL("./ir/bdd-pipeline-case.json", import.meta.url));

describe("bdd-pipeline case", () => {
	scenario(feature, 0, "bdd-pipeline case 1");
	scenario(feature, 1, "bdd-pipeline case 2");
	scenario(feature, 2, "bdd-pipeline case 3");
	scenario(feature, 3, "bdd-pipeline case 4");
	scenario(feature, 4, "bdd-pipeline case 5");
	scenario(feature, 5, "bdd-pipeline case 6");
	scenario(feature, 6, "bdd-pipeline case 7");
	scenario(feature, 7, "bdd-pipeline case 8");
});
