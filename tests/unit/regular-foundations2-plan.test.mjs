import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { guides } from '../../lib/guides.ts';

const plan = JSON.parse(readFileSync(new URL('../fixtures/foundations2/plan.json', import.meta.url), 'utf8'));
const published = guides.filter(g => g.published);
const routes = new Map(published.map(g => [g.href, g]));
const baseline = new Map(plan.baselineRoutes.map(g => [g.href, g]));
const products = new Map(plan.products.map(p => [p.href, p]));

test('FOUNDATIONS-2 frozen baseline and release identity reconcile independently with registry', () => {
  assert.equal(plan.schema, 1);
  assert.equal(plan.initiative, 'FOUNDATIONS-2');
  assert.equal(plan.baselineCommit, '01ff550ca66b914d51eb70f9f23628ccd1e6687b');
  assert.equal(plan.baselineTree, 'd3d0c9eb26671ede31e834f3cdbe06cf5e427ed2');
  assert.equal(baseline.size, 272);
  assert.equal(plan.baselineRoutes.length, 272);
  assert.equal(plan.baselineRoutes.filter(g => g.tool).length, 271);
  assert.equal(plan.baselineRoutes.filter(g => g.locale === 'es').length, 22);
  assert.equal(routes.size, published.length);
  for (const g of baseline.values()) {
    const actual = routes.get(g.href);
    assert.ok(actual, `Existing route removed: ${g.href}`);
    assert.deepEqual([actual.slug, actual.locale, !!actual.tool], [g.slug, g.locale, g.tool]);
  }
});

test('FOUNDATIONS-2 plan contains 50 distinct scoped additions and real source/link targets', () => {
  assert.equal(plan.products.length, 50);
  assert.equal(products.size, 50);
  assert.equal(new Set(plan.products.map(p => p.id)).size, 50);
  assert.equal(new Set(plan.products.map(p => p.slug)).size, 50);
  assert.equal(new Set(plan.products.map(p => p.title.toLowerCase())).size, 50);
  assert.deepEqual(['B','C','D','E','F'].map(b => plan.products.filter(p => p.checkpoint === `FOUNDATIONS-2${b}`).length), [14,10,10,6,10]);
  const oldSlugs = new Set(plan.baselineRoutes.map(g => g.slug));
  for (const p of plan.products) {
    assert.match(p.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.equal(p.href, `/guides/${p.slug}`);
    assert.ok(!baseline.has(p.href) && !oldSlugs.has(p.slug), p.slug);
    for (const key of ['title', 'category', 'cluster', 'model', 'example', 'limits']) assert.ok(typeof p[key] === 'string' && p[key].trim(), `${p.slug}: ${key}`);
    assert.ok(p.baselineRelated.length >= 1);
    for (const slug of p.baselineRelated) assert.ok(oldSlugs.has(slug), `${p.slug}: missing related ${slug}`);
    assert.ok(p.sourceKeys.length > 0);
    for (const key of p.sourceKeys) {
      const source = plan.sourceCandidates[key];
      assert.ok(source && source.review && /^https:\/\//.test(source.url), `${p.slug}: missing reference candidate ${key}`);
    }
    // During implementation a planned route must either be absent or a real
    // English interactive guide; no premature route-only or registry-only additions.
    const page = existsSync(new URL(`../../app${p.href}/page.tsx`, import.meta.url));
    const entry = routes.get(p.href);
    assert.equal(page, !!entry, `${p.slug}: route/registry mismatch`);
    if (entry) {
      assert.equal(entry.slug, p.slug);
      assert.equal(entry.locale, 'en');
      assert.equal(entry.category, p.category);
      assert.ok(entry.tool && entry.clusters.includes(p.cluster), `${p.slug}: planned tool or cluster missing`);
    }
  }
});

test('FOUNDATIONS-2 preserves the existing compound growth, annuity and rate-conversion routes', () => {
  for (const slug of ['savings-goal-calculator', 'time-value-of-money-calculator', 'apy-apr-effective-rate-converter']) {
    const existing = routes.get(`/guides/${slug}`);
    assert.ok(existing?.tool);
    assert.ok(!products.has(existing.href));
  }
});
