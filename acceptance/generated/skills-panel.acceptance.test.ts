// Generado por acceptance/generator.ts. No editar.
import { describe } from 'vitest';
import { loadFeature, scenario } from './runtime';

const feature = loadFeature(new URL("./ir/skills-panel.json", import.meta.url));

describe("Skills panel", () => {
	scenario(feature, 0, "Skills panel 1");
	scenario(feature, 1, "Skills panel 2");
	scenario(feature, 2, "Skills panel 3");
	scenario(feature, 3, "Skills panel 4");
	scenario(feature, 4, "Skills panel 5");
	scenario(feature, 5, "Skills panel 6");
});
