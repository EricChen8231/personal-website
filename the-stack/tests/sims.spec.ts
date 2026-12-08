import { test, expect } from '@playwright/test';

// Interactive layer simulations (components/SimPanel.tsx + lib/sims.js).
test.describe('Interactive layer sims', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('./');
  });

  test('every layer section has a sim with a canvas and controls', async ({ page }) => {
    for (const L of [7, 6, 5, 4, 3, 2, 1]) {
      const sim = page.locator(`#sec-l${L} [data-sim="${L}"]`);
      await expect(sim).toHaveCount(1);
      await expect(sim.locator('canvas')).toHaveAttribute('width', '320');
      expect(await sim.locator('button').count()).toBeGreaterThan(1);
    }
  });

  test('pause toggles to play', async ({ page }) => {
    const pause = page.locator('[data-sim="7"] .sim-pause');
    await pause.scrollIntoViewIfNeeded();
    await expect(pause).toHaveText(/PAUSE/);
    await pause.click();
    await expect(pause).toHaveText(/PLAY/);
  });

  test('L2 bit buttons flip the inputs', async ({ page }) => {
    const sim = page.locator('[data-sim="2"]');
    await sim.scrollIntoViewIfNeeded();
    await expect(sim).toContainText('A=6  B=5');
    await sim.getByRole('button', { name: 'A0=0' }).click();
    await expect(sim).toContainText('A=7  B=5');
    await sim.getByRole('button', { name: '4-BIT' }).click();
    await expect(sim.getByRole('button', { name: '8-BIT' })).toBeVisible();
  });

  test('L5 expression box and fold toggle respond', async ({ page }) => {
    const sim = page.locator('[data-sim="5"]');
    await sim.scrollIntoViewIfNeeded();
    const box = sim.locator('input[type="text"]');
    await box.fill('2*3+4*x');
    await expect(box).toHaveValue('2*3+4*x');
    await sim.getByRole('button', { name: 'FOLD: OFF' }).click();
    await expect(sim.getByRole('button', { name: 'FOLD: ON' })).toBeVisible();
  });

  test('L6 router toggles mark the router down', async ({ page }) => {
    const sim = page.locator('[data-sim="6"]');
    await sim.scrollIntoViewIfNeeded();
    const r3 = sim.getByRole('button', { name: 'R3', exact: true });
    await r3.click();
    await expect(r3).toHaveAttribute('aria-pressed', 'true');
    await sim.getByRole('button', { name: 'RESTORE ALL' }).click();
    await expect(r3).not.toHaveAttribute('aria-pressed', 'true');
  });

  test('L1 slider updates the readout', async ({ page }) => {
    const sim = page.locator('[data-sim="1"]');
    await sim.scrollIntoViewIfNeeded();
    await sim.locator('input[type="range"]').first().fill('0.3');
    await expect(sim).toContainText('0.30 V');
  });

  test('L2 switches between race and gate-level views', async ({ page }) => {
    const sim = page.locator('[data-sim="2"]');
    await sim.scrollIntoViewIfNeeded();
    const ripple = sim.getByRole('button', { name: 'RIPPLE GATES' });
    await ripple.click();
    await expect(ripple).toHaveAttribute('aria-pressed', 'true');
    const cla = sim.getByRole('button', { name: 'CLA GATES' });
    await cla.click();
    await expect(cla).toHaveAttribute('aria-pressed', 'true');
    await expect(ripple).not.toHaveAttribute('aria-pressed', 'true');
  });

  test('L6 can send a packet between two chosen routers', async ({ page }) => {
    const sim = page.locator('[data-sim="6"]');
    await sim.scrollIntoViewIfNeeded();
    await sim.locator('select').nth(0).selectOption({ label: 'R1' });
    await sim.locator('select').nth(1).selectOption({ label: 'R7' });
    await expect(sim.locator('select').nth(1)).toHaveValue('6');
    await sim.getByRole('button', { name: 'SEND PACKET' }).click();
  });

  test('L7 sample buttons and noise respond', async ({ page }) => {
    const sim = page.locator('[data-sim="7"]');
    await sim.scrollIntoViewIfNeeded();
    const train = sim.getByRole('button', { name: 'TRAIN', exact: true });
    await expect(train).toHaveAttribute('aria-pressed', 'true');
    await expect(sim.locator('select')).toHaveValue('0');
    const bird = sim.getByRole('button', { name: 'BIRD' });
    await bird.click();
    await expect(bird).toHaveAttribute('aria-pressed', 'true');
    await expect(train).not.toHaveAttribute('aria-pressed', 'true');
    await train.click();
    await expect(train).toHaveAttribute('aria-pressed', 'true');
    await bird.click();
    await sim.getByRole('button', { name: '+ NOISE' }).click();
    await expect(bird).not.toHaveAttribute('aria-pressed', 'true');
    await bird.click();
    await sim.getByRole('button', { name: 'CLEAR' }).click();
    await expect(bird).not.toHaveAttribute('aria-pressed', 'true');
  });
  test('quest map walks between stops', async ({ page }) => {
    await page.goto('./');
    const sim = page.locator('[data-sim="0"]');
    await sim.scrollIntoViewIfNeeded();
    await expect(sim.locator('canvas')).toBeVisible();
    const go = sim.locator('select');
    const start = Number(await go.inputValue());
    await sim.getByRole('button', { name: 'NEXT >' }).click();
    await expect(go).toHaveValue(String(Math.min(6, start + 1)));
    await sim.getByRole('button', { name: '< PREV' }).click();
    await expect(go).toHaveValue(String(start));
    await go.selectOption({ label: 'MUJI USA' });
    await expect(go).toHaveValue('1');
    await sim.getByRole('button', { name: 'YOU ARE HERE' }).click();
    await expect(sim.getByRole('button', { name: 'YOU ARE HERE' })).toHaveAttribute('aria-pressed', 'true');
  });
});
