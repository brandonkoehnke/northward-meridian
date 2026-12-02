import { test, expect } from '@playwright/test';
import { capturePopulated } from '../support/populated.mjs';
import { mkdir, mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { zipDirectory, jpegExif, entry, sidecar, payload } from '../fixtures/file-qa.mjs';
// Observe requests after navigation; permit only same-origin static GETs.
function monitor(context) {
  const unexpected = [];

  context.on("request", (r) => {
    const u = new URL(r.url());

    if (["blob:", "data:"].includes(u.protocol)) return;

    const local = u.origin === "http://127.0.0.1:3100";
    const readOnly = r.method() === "GET" && r.postData() === null;

    const staticAsset =
      u.pathname.startsWith("/_next/static/") &&
      !u.search;

    const navigationPrefetch =
      /^\/(?:about|tools|guides(?:\/[a-z0-9-]+)?)?$/.test(u.pathname) &&
      [...u.searchParams.keys()].length === 1 &&
      /^[A-Za-z0-9_-]{1,64}$/.test(
        u.searchParams.get("_rsc") ?? ""
      ) &&
      r.headers()["rsc"] === "1";

    if (local && readOnly && (staticAsset || navigationPrefetch)) {
      return;
    }

    unexpected.push(`${r.method()} ${r.url()}`);
  });

  return unexpected;
}

async function count(t, label, value) {
  await expect(
    t.locator("p")
      .filter({
        hasText: new RegExp(
          `^${label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`
        ),
      })
      .locator("..")
      .locator("p")
      .last()
  ).toHaveText(String(value));
}
test('functional extract-multiple-google-takeout-zip-files', async ({ page, context }) => {
  await page.goto('/guides/extract-multiple-google-takeout-zip-files');
  const t = page.locator('#archive-checker'), input = t.locator('input[type=file]'), requests = monitor(context);
  await input.setInputFiles([payload('takeout-test-001.zip', zipDirectory([entry('Takeout/a.jpg'), entry('Takeout/a.json')])), payload('takeout-test-003.zip', zipDirectory([entry('Takeout/a.jpg', 4), entry('Takeout/b.json')], true))]);
  await expect(t.getByText(/Potential overwrite conflicts found/)).toBeVisible();
  await count(t, 'Archives scanned', 2); await count(t, 'File entries', 4); await count(t, 'Shared paths', 1); await count(t, 'Potential conflicts', 1);
  await expect(t.getByText(/takeout-test: 002/)).toBeVisible();
  await capturePopulated(page,t,'extract-multiple-google-takeout-zip-files');
  await input.setInputFiles(payload('invalid.zip', 'bad'));
  await expect(t.getByText(/Incomplete scan/)).toBeVisible(); await expect(t.getByText(/ZIP end record not found/)).toBeVisible();
  await expect(t.getByRole('heading', { name: 'Scan results' })).toHaveCount(0);
  await input.setInputFiles(payload('takeout-test-001.zip', zipDirectory([entry('a.jpg')], true)));
  await expect(t.getByText(/No potential conflicts detected/)).toBeVisible(); await count(t, 'Archives scanned', 1);
  expect(requests).toEqual([]);
});
test('functional compare-two-folders-backup-checker', async ({ page, context }) => {
  const root = await mkdtemp(join(tmpdir(), 'nm-qa-'));
  try {
    const a = join(root, 'original'), b = join(root, 'backup'); await mkdir(a); await mkdir(b);
    for (const [dir, name, bytes] of [[a, 'same.txt', 'abc'], [b, 'same.txt', 'abc'], [a, 'changed.txt', 'abc'], [b, 'changed.txt', 'xyz'], [a, 'missing.txt', 'x'], [b, 'extra.txt', 'x']]) await writeFile(join(dir, name), bytes);
    await page.goto('/guides/compare-two-folders-backup-checker'); const t = page.locator('#folder-checker'), requests = monitor(context);
    await t.getByLabel('Choose original folder').setInputFiles(a); await t.getByLabel('Choose backup folder').setInputFiles(b);
    await t.getByRole('button', { name: 'Compare folders' }).click();
    await count(t, 'Missing at expected backup path', 1); await count(t, 'Extra in backup', 1); await count(t, 'Same path and size — contents not verified', 2);
    await t.getByRole('button', { name: 'Verify file contents' }).click(); await expect(t.getByText(/Content pass finished/)).toBeVisible();
    await count(t, 'Content match — SHA-256', 1); await count(t, 'Different contents or size', 1); await count(t, 'Could not verify', 0);
  await capturePopulated(page,t,'compare-two-folders-backup-checker');
    await t.getByLabel('Filter').selectOption('all'); await t.getByLabel('Search paths').fill('changed'); await expect(t.getByText('changed.txt', { exact: true })).toBeVisible(); await expect(t.getByText('missing.txt', { exact: true })).toHaveCount(0);
    const pending = page.waitForEvent('download'); await t.getByRole('button', { name: /Download detailed report/ }).click(); const report = await readFile(await (await pending).path(), 'utf8'); expect(report).toContain('changed.txt'); expect(report).toContain('missing.txt');
    await t.getByRole('button', { name: 'Reset', exact: true }).click(); await expect(t.getByText('No folder selected', { exact: true })).toHaveCount(2); await expect(t.getByRole('button', { name: 'Compare folders' })).toBeDisabled(); expect(requests).toEqual([]);
  } finally { await rm(root, { recursive: true, force: true }); }
});
test('functional photo-date-checker', async ({ page, context }) => {
  await page.goto('/guides/photo-date-checker'); const t = page.locator('#photo-date-tool'), requests = monitor(context);
  const photo = t.getByLabel('JPEG photo'), json = t.getByLabel('Matching JSON (optional)'), scan = t.getByRole('button', { name: 'Check photo dates' });
  await photo.setInputFiles(payload('dated.jpg', jpegExif())); await json.setInputFiles(payload('dated.json', sidecar('dated.jpg'))); await scan.click();
  await expect(t.getByText('2018:06:15 12:30:00', { exact: true })).toBeVisible(); await expect(t.getByText('2018-06-15T12:30:00.000Z', { exact: true })).toBeVisible();
  await capturePopulated(page,t,'photo-date-checker');
  await json.setInputFiles(payload('wrong.json', sidecar('other.jpg'))); await scan.click(); await expect(t.getByRole('alert')).toContainText('JSON title differs');
  await t.getByRole('button', { name: 'Remove JSON' }).click(); await expect(json).toHaveValue(''); await expect(t.getByRole('heading', { name: 'Detected date information' })).toHaveCount(0);
  await photo.setInputFiles(payload('invalid.jpg', 'bad')); await scan.click(); await expect(t.getByText(/JPEG metadata scan failed/)).toBeVisible();
  await photo.setInputFiles(payload('no-exif.jpg', Buffer.from([255, 216, 255, 217]))); await json.setInputFiles(payload('bad.json', '{')); await scan.click(); await expect(t.getByText(/No embedded capture-date field/)).toBeVisible(); await expect(t.locator('p').filter({ hasText: /^JSON:/ })).toBeVisible();
  await t.getByRole('button', { name: 'Reset', exact: true }).click(); await expect(photo).toHaveValue(''); await expect(json).toHaveValue(''); await expect(scan).toBeDisabled(); expect(requests).toEqual([]);
});
