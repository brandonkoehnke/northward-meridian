import { test } from '@playwright/test';
import { guides } from '../../lib/guides.ts';

const selected = (process.env.NM_SCREENSHOT_SLUGS ?? '')
  .split(',')
  .filter(Boolean);

async function waitForCaptureReadiness(page) {
  await page.waitForLoadState('load');

  return page.evaluate(async () => {
    await document.fonts.ready;

    const dimensions = () => ({
      width: document.documentElement.scrollWidth,
      height: document.documentElement.scrollHeight,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      devicePixelRatio: window.devicePixelRatio,
    });

    let previous = '';
    let stable = 0;

    for (let frame = 0; frame < 120; frame++) {
      await new Promise(resolve =>
        requestAnimationFrame(resolve)
      );

      const current = JSON.stringify(dimensions());

      stable = current === previous ? stable + 1 : 0;
      previous = current;

      if (stable >= 3) {
        return dimensions();
      }
    }

    throw new Error(
      'Document dimensions did not stabilize before screenshot.'
    );
  });
}

async function captureGuide(page, path, label) {
  const options = {
    path,
    fullPage: true,
    animations: 'disabled',
  };

  const dimensions = await waitForCaptureReadiness(page);

  console.log(
    `[capture] ${label}: ${JSON.stringify(dimensions)}`
  );

  try {
    await page.screenshot(options);
  } catch (error) {
    if (!String(error).includes('Unable to capture screenshot')) {
      throw error;
    }

    console.warn(
      `[capture recovery] ${label}: Chromium capture failed; ` +
      'rechecking rendering readiness for one recovery attempt.'
    );

    const recovered = await waitForCaptureReadiness(page);

    console.log(
      `[capture recovery] ${label}: ${JSON.stringify(recovered)}`
    );

    await page.screenshot(options);
  }
}

for (const g of guides.filter(g => g.published)) {
  test(`screenshots ${g.slug}`, async ({ page }) => {
    test.skip(
      process.env.NM_SCREENSHOTS !== '1',
      'Enable with npm run qa:screenshots'
    );

    test.skip(
      selected.length > 0 && !selected.includes(g.slug),
      'Not selected for screenshot capture'
    );

    for (const [name, width, height] of [
      ['desktop', 1440, 900],
      ['mobile', 390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto(g.href, { waitUntil: 'load' });

      await captureGuide(
        page,
        `qa-reports/screenshots/${name}/${g.slug}.png`,
        `${g.slug}/${name}`
      );
    }
  });
}
