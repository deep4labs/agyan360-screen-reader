const { test, expect } = require('@playwright/test');

test('loads the bilingual library and switches to Hindi', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/अGyan360 Smart Reader/);
  await expect(page.locator('#library')).toBeVisible();
  await expect(page.locator('#bookTitle')).toContainText('AI Tools');

  await page.locator('#language').click();
  await expect(page.locator('#headline')).toContainText('एक उपयोगी विचार');
  await expect(page.locator('#bookTitle')).toContainText('AI टूल्स');
});

test('opens a book and supports manual page navigation', async ({ page }) => {
  await page.goto('/');
  await page.locator('#openBook').click();

  await expect(page.locator('#reader')).toBeVisible();
  await expect(page.locator('#pageLabel')).toContainText('Page 1 of 3');
  await expect(page.locator('#prev')).toBeDisabled();

  await page.locator('#next').click();
  await expect(page.locator('#pageLabel')).toContainText('Page 2 of 3');
  await expect(page.locator('#prev')).toBeEnabled();

  await page.locator('#back').click();
  await expect(page.locator('#library')).toBeVisible();
});

test('shows the timer warning without automatically advancing', async ({ page }) => {
  await page.goto('/');
  await page.locator('#openBook').click();

  await expect(page.locator('#warning')).toHaveClass(/show/, { timeout: 25000 });
  await expect(page.locator('#pageLabel')).toContainText('Page 1 of 3');
  await expect(page.locator('#warningNext')).toBeVisible();

  await page.locator('#warningNext').click();
  await expect(page.locator('#pageLabel')).toContainText('Page 2 of 3');
});

test('opens the second sample book', async ({ page }) => {
  await page.goto('/');
  await page.locator('#openBook2').click();
  await expect(page.locator('#chapterTitle')).toContainText('Make focus easier');
  await expect(page.locator('#pageHeading')).toContainText('Shrink the first step');
});
test('provides page read-aloud controls and speaks the current page', async ({ page }) => {
  await page.addInitScript(() => {
    class MockUtterance {
      constructor(text) { this.text = text; }
    }
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: MockUtterance, configurable: true });
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        paused: false,
        cancel() {},
        getVoices() { return [{ lang: 'en-IN' }]; },
        speak(utterance) { window.__lastSpokenText = utterance.text; },
        pause() { this.paused = true; },
        resume() { this.paused = false; }
      },
      configurable: true
    });
  });
  await page.goto('/');
  await page.locator('#openBook').click();
  await expect(page.locator('#audioPlay')).toBeVisible();
  await expect(page.locator('#audioSpeed')).toBeVisible();
  await page.locator('#audioPlay').click();
  await expect.poll(() => page.evaluate(() => window.__lastSpokenText)).toContain('Begin with the task');
});
