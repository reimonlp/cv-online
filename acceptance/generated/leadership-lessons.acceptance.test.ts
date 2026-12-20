// Generado por acceptance/generator.ts. No editar.
import { describe } from 'vitest';
import { loadFeature, scenario } from './runtime';

const feature = loadFeature(new URL("./ir/leadership-lessons.json", import.meta.url));

describe("Leadership lessons", () => {
	scenario(feature, 0, "Leadership lessons 1");
	scenario(feature, 1, "Leadership lessons 12");
	scenario(feature, 2, "Leadership lessons 13");
	scenario(feature, 3, "Leadership lessons 14");
	scenario(feature, 4, "Leadership lessons 15");
	scenario(feature, 5, "Leadership lessons 8");
	scenario(feature, 6, "Leadership lessons 9");
	scenario(feature, 7, "Leadership lessons 10");
	scenario(feature, 8, "Leadership lessons 11");
	scenario(feature, 9, "Leadership lessons 16");
});
