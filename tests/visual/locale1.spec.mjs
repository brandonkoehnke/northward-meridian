import { test, expect } from '@playwright/test';
import { mkdir, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';

const routes = {
  'es-home': '/es',
  'es-guides': '/es/guias',
  'es-tools': '/es/herramientas',
  'es-about': '/es/acerca-de',
  'es-contact': '/es/contacto',
  'es-privacy': '/es/privacidad',
  'es-terms': '/es/terminos',
  'en-privacy': '/privacy',
  'es-exif': '/es/guides/revisar-metadatos-exif-gps-fotos',
};
const viewports = {
  desktop: { width: 1440, height: 1000 },
  mobile: { width: 390, height: 844 },
};

for (const [device, viewport] of Object.entries(viewports)) {
  for (const [name, route] of Object.entries(routes)) {
    test(`locale visual ${device} ${name}`, async ({ page, context }) => {
      const directory = join('qa-reports', 'locale1-visual', device);
      const target = join(directory, `${name}.png`);
      await mkdir(directory, { recursive: true });
      await rm(target, { force: true });
      // Only local network requests are needed for these screenshots.
      await context.route('**/*', request => {
        const url = new URL(request.request().url());
        return url.origin === 'http://127.0.0.1:3100' ? request.continue() : request.abort();
      });
      await page.setViewportSize(viewport);
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      const locale = name.startsWith('es-') ? 'es' : 'en';
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.locator('h1')).toBeVisible();
      const panel = name.endsWith('-privacy') ? locale : 'notice';
      await expect(page.locator(`[data-nm-consent="${panel}"] [data-nm-consent-state="unknown"]`)).toBeVisible();
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      await page.screenshot({ path: target, fullPage: true, animations: 'disabled' });
      expect((await stat(target)).size).toBeGreaterThan(0);
    });
  }
}
