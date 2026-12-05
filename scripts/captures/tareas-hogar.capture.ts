import { expect, test } from '@playwright/test';
import { chooseEmoji, cleanEmulators, complete, completePanel, goA, openTask, row, sessionWithClock, settle } from '../../e2e/support';

// Six daily chores, the edit panel of the first one, and a history where three were done this morning.
const OUT = process.env.CAPTURE_OUT ?? '/tmp';
const DAILY = { kind: 'Intervalo' as const, every: '1', unit: 'días' as const };
const TASKS = [
	{ title: 'Lavar la ropa', emoji: '🧺', search: 'cesta', firstStep: 'Separar la ropa blanca', minimalVersion: 'Solo una carga' },
	{ title: 'Regar las plantas', emoji: '🪴', search: 'maceta', firstStep: 'Llenar la regadera' },
	{ title: 'Limpiar el baño', emoji: '🛁', search: 'bañera', firstStep: 'Buscar el limpiador', minimalVersion: 'Solo el inodoro' },
	{ title: 'Sacar la basura', emoji: '🗑️', search: 'papelera', firstStep: 'Cerrar la bolsa' },
	{ title: 'Cambiar las sábanas', emoji: '🛏️', search: 'cama', firstStep: 'Sacar las fundas', minimalVersion: 'Solo las fundas' },
	{ title: 'Pagar la luz', emoji: '💡', search: 'bombilla', firstStep: 'Abrir la factura' }
];

test('Tareas Hogar captures', async ({ page }) => {
	await cleanEmulators();
	await sessionWithClock(page, '2026-11-20T09:30:00');
	for (const { emoji, search, ...task } of TASKS) {
		await page.getByRole('button', { name: '+' }).click();
		await expect(page.getByRole('heading', { name: 'Nueva tarea' })).toBeVisible();
		await chooseEmoji(page, emoji, search);
		await completePanel(page, { ...DAILY, ...task });
		await page.getByRole('button', { name: 'Guardar' }).click();
		await expect(page.getByRole('dialog')).toHaveCount(0);
	}
	await settle(page);
	await expect(row(page, 'Pagar la luz')).toBeVisible();
	await page.screenshot({ path: `${OUT}/th-pending.png` });

	await openTask(page, 'Lavar la ropa');
	await page.screenshot({ path: `${OUT}/th-panel.png` });
	await page.getByRole('button', { name: 'Cerrar' }).first().click().catch(() => page.keyboard.press('Escape'));
	await expect(page.getByRole('dialog')).toHaveCount(0);

	await row(page, 'Lavar la ropa').getByRole('button', { name: 'Hice la mínima', exact: true }).click();
	await page.clock.runFor(60_000 * 17);
	await complete(page, 'Sacar la basura');
	await page.clock.runFor(60_000 * 9);
	await complete(page, 'Regar las plantas');
	await settle(page);
	await goA(page, 'Historial');
	await settle(page);
	await page.screenshot({ path: `${OUT}/th-history.png` });
});
