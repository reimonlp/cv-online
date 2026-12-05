// Generado por acceptance/generator.ts. No editar.
import { describe } from 'vitest';
import { loadFeature, scenario } from './runtime';

const feature = loadFeature(new URL("./ir/navigation.json", import.meta.url));

describe("Navigation", () => {
	scenario(feature, 0, "Navigation 1");
	scenario(feature, 1, "Navigation 2");
	scenario(feature, 2, "Navigation 3");
	scenario(feature, 3, "Navigation 4");
	scenario(feature, 4, "Navigation 5");
	scenario(feature, 5, "Navigation 6");
	scenario(feature, 6, "Navigation 7");
});
