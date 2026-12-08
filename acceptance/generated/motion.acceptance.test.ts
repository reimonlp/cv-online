// Generado por acceptance/generator.ts. No editar.
import { describe } from 'vitest';
import { loadFeature, scenario } from './runtime';

const feature = loadFeature(new URL("./ir/motion.json", import.meta.url));

describe("Motion", () => {
	scenario(feature, 0, "Motion 1");
	scenario(feature, 1, "Motion 2");
	scenario(feature, 2, "Motion 3");
});
