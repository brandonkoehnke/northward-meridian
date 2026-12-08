export async function capturePopulated(page, tool, slug) {
  if (process.env.NM_POPULATED_SCREENSHOTS !== '1') return;

  const selected = (process.env.NM_SCREENSHOT_SLUGS ?? '')
    .split(',')
    .filter(Boolean);

  if (selected.length && !selected.includes(slug)) return;

  const original = page.viewportSize();

  const screenshotStyle = `
    body > div > nav.sticky {
      visibility: hidden !important;
    }
  `;

  try {
    for (const [name, width, height] of [
      ['desktop', 1440, 900],
      ['mobile', 390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => document.fonts.ready);

      await tool.screenshot({
        path: `qa-reports/populated/${name}/${slug}.png`,
        animations: 'disabled',
        style: screenshotStyle,
      });
    }
  } finally {
    if (original) await page.setViewportSize(original);
  }
}