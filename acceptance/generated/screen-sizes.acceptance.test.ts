// Generado por acceptance/generator.ts. No editar.
import { describe } from 'vitest';
import { loadFeature, scenario } from './runtime';

const feature = loadFeature(new URL("./ir/screen-sizes.json", import.meta.url));

describe("Screen sizes", () => {
	scenario(feature, 0, "Screen sizes 1");
	scenario(feature, 1, "Screen sizes 2");
	scenario(feature, 2, "Screen sizes 3");
	scenario(feature, 3, "Screen sizes 4");
	scenario(feature, 4, "Screen sizes 5");
	scenario(feature, 5, "Screen sizes 6");
	scenario(feature, 6, "Screen sizes 8");
	scenario(feature, 7, "Screen sizes 9");
	scenario(feature, 8, "Screen sizes 10");
	scenario(feature, 9, "Screen sizes 11");
	scenario(feature, 10, "Screen sizes 12");
});
