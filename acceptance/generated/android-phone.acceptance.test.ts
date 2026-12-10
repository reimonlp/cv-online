// Generado por acceptance/generator.ts. No editar.
import { describe } from 'vitest';
import { loadFeature, scenario } from './runtime';

const feature = loadFeature(new URL("./ir/android-phone.json", import.meta.url));

describe("Android phone", () => {
	scenario(feature, 0, "Android phone 1");
	scenario(feature, 1, "Android phone 2");
	scenario(feature, 2, "Android phone 3");
	scenario(feature, 3, "Android phone 4");
	scenario(feature, 4, "Android phone 5");
	scenario(feature, 5, "Android phone 6");
	scenario(feature, 6, "Android phone 7");
	scenario(feature, 7, "Android phone 8");
	scenario(feature, 8, "Android phone 9");
});
