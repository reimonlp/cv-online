// Generado por acceptance/generator.ts. No editar.
import { describe } from 'vitest';
import { loadFeature, scenario } from './runtime';

const feature = loadFeature(new URL("./ir/design.json", import.meta.url));

describe("Design", () => {
	scenario(feature, 0, "Design 1");
	scenario(feature, 1, "Design 2");
	scenario(feature, 2, "Design 3");
	scenario(feature, 3, "Design 4");
	scenario(feature, 4, "Design 5");
	scenario(feature, 5, "Design 6");
	scenario(feature, 6, "Design 7");
	scenario(feature, 7, "Design 8");
	scenario(feature, 8, "Design 9");
});
