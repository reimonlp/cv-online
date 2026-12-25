// Generado por acceptance/generator.ts. No editar.
import { describe } from 'vitest';
import { loadFeature, scenario } from './runtime';

const feature = loadFeature(new URL("./ir/first-frame.json", import.meta.url));

describe("First frame", () => {
	scenario(feature, 0, "First frame 1");
	scenario(feature, 1, "First frame 2");
	scenario(feature, 2, "First frame 3");
	scenario(feature, 3, "First frame 4");
	scenario(feature, 4, "First frame 5");
	scenario(feature, 5, "First frame 6");
	scenario(feature, 6, "First frame 7");
	scenario(feature, 7, "First frame 8");
});
