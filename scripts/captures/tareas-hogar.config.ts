import { defineConfig } from '@playwright/test';

// Runs from <tareas-hogar>/tmp/cv-capture (see tareas-hogar.sh): the three screens at 390x844, 3 device pixels per CSS pixel.
export default defineConfig({
	testDir: '.',
	testMatch: /tareas-hogar\.capture\.ts/,
	workers: 1,
	timeout: 180_000,
	expect: { timeout: 20_000 },
	reporter: [['list']],
	use: {
		serviceWorkers: 'block', baseURL: 'http://127.0.0.1:4173', locale: 'es-AR', timezoneId: 'America/Argentina/Buenos_Aires',
		viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, colorScheme: 'light'
	},
	webServer: {
		command: 'npm run build:qa && npx vite preview --mode qa --host 127.0.0.1 --port 4173 --strictPort',
		cwd: '../..',
		url: 'http://127.0.0.1:4173',
		reuseExistingServer: false,
		timeout: 180_000
	}
});
