import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { effectiveAnnual, periodicFromEffective, nominalFromEffective } from '../../lib/finance/rates.ts';
import { projectPeriodicCashFlows as project, futureValue, requiredContribution, earliestTargetMonth, requiredEffectiveReturn, contributionFactor } from '../../lib/finance/cash-flow.ts';
import { levelPayment, amortizeFixedRate as amortize, balanceAt } from '../../lib/finance/amortization.ts';
import { inflateAmount, purchasingPower } from '../../lib/finance/inflation.ts';
import { ceilCents, eventMap, MAX_MODEL_MONEY } from '../../lib/finance/common.ts';
import { money, csvText, monthLabel } from '../../lib/finance/forms.ts';
import { calculateSavings, savingsDefaults, savingsPresets, savingsScenarios, contributionSensitivity, savingsSummary, savingsCsv, cloneSavings } from '../../app/guides/savings-goal-calculator/model.ts';
import { calculateLoan, loanDefaults, loanPresets, loanSummary, loanCsv, cloneLoan } from '../../app/guides/loan-amortization-extra-payment-calculator/model.ts';
import { guides, getRelatedGuides } from '../../lib/guides.ts';
import { curatedRelated } from '../../lib/guide-workflows.ts';
import { taskFilters } from '../../lib/tool-discovery.ts';
import { matchesToolSearch, emptyLibrary, changeLibrary, parseLibrary } from '../../lib/tool-library.ts';
import { publicPresets, publicPresetId, publicPresetLink, publicPresetOrigin } from '../../lib/public-presets.ts';
import { safePageContext, createAnalyticsTransport } from '../../lib/analytics-transport.ts';
import { sendGuideAction, guideEventParams } from '../../lib/analytics.ts';
import { CONSENT_KEY } from '../../lib/analytics-consent.ts';

const oracle = JSON.parse(fs.readFileSync(new URL('../fixtures/foundations1/finance-b1-oracles.json', import.meta.url), 'utf8'));
const baseline = JSON.parse(fs.readFileSync(new URL('../fixtures/foundations1/baseline-contract.json', import.meta.url), 'utf8'));
const asEvents = events => events.map(e => ({ period: e.period, amount: Number(e.amount) }));
const cashInput = c => ({ ...c.input, initial: +c.input.initial, recurring: +c.input.recurring, rate: +c.input.rate, events: asEvents(c.input.events) });
const loanInput = c => ({ ...c.input, principal: +c.input.principal, rate: +c.input.rate, payment: +c.input.payment, extra: +c.input.extra, events: asEvents(c.input.events) });
const close = (actual, expected, label = '') => {
  expected = Number(expected);
  assert.ok(Number.isFinite(actual), `${label}: nonfinite ${actual}`);
  const tolerance = Math.max(1e-6, 64 * Number.EPSILON * Math.max(1, Math.abs(expected)));
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: ${actual} != ${expected}; tolerance ${tolerance}`);
};
const baseCash = { initial: 1000, recurring: 100, rate: 0, periods: 12, timing: 'end', events: [] };
const savings = changes => calculateSavings({ ...cloneSavings(savingsDefaults), ...changes });
const loan = changes => calculateLoan({ ...cloneLoan(loanDefaults), ...changes });
const S = 'savings-goal-calculator', L = 'loan-amortization-extra-payment-calculator';

test('B1 rates: independent known nominal/effective conversion and zero/near-zero round trips', () => {
  close(effectiveAnnual(0.12, 12), 0.126825030131969720661201);
  close(periodicFromEffective(0.12682503013196972, 12), 0.01);
  for (const nominal of [-0.5, -0.01, 0, 1e-12, 0.12, 1]) for (const n of [1, 2, 12, 365]) {
    close(nominalFromEffective(effectiveAnnual(nominal, n), n), nominal);
  }
  assert.equal(periodicFromEffective(0, 12), 0);
  for (const args of [[-1, 12], [Infinity, 12], [0.1, 0], [0.1, 12.5]]) assert.throws(() => periodicFromEffective(...args));
  assert.throws(() => effectiveAnnual(-12, 12));
});
test('B1 savings: 72 independent Decimal schedules, closed-form results and row conservation', () => {
  assert.equal(oracle.cash.length, 72);
  for (const c of oracle.cash) {
    const input = cashInput(c), actual = project(input), expected = c.expected;
    for (const key of ['closing', 'contributed', 'growth']) close(actual[key], expected[key], key);
    close(futureValue(input), expected.closing, 'independent closed form');
    assert.equal(actual.rows.length, expected.rows.length);
    actual.rows.forEach((row, i) => {
      for (const key of ['opening', 'growth', 'lump', 'closing']) close(row[key], expected.rows[i][key], key);
      close(row.opening + row.growth + row.recurring + row.lump, row.closing, 'cash conservation');
    });
    close(actual.contributed + actual.growth, actual.closing);
  }
});
test('B1 savings: 72 independent required-contribution solutions, upward cents and forward checks', () => {
  for (const c of oracle.cash) {
    const input = cashInput(c), solved = requiredContribution(input, +c.expected.target);
    assert.equal(solved.status, 'solved');
    close(solved.exact, c.expected.required);
    assert.equal(solved.value, Number(c.expected.roundedContribution));
    assert.ok(project({ ...input, recurring: solved.value }).closing + 1e-6 >= +c.expected.target);
  }
  assert.equal(ceilCents(100.00000000000001), 100);
  assert.equal(ceilCents(100.0000001), 100.01);
});
test('B1 savings: end versus beginning deposits and end-only duplicate lump sums', () => {
  close(project({ ...baseCash, rate: 0.01 }).closing, 2395.075331451666526731411);
  close(project({ ...baseCash, rate: 0.01, timing: 'beginning' }).closing, 2407.7578344648634987975311);
  const events = [{ period: 1, amount: 100 }, { period: 1, amount: 200 }];
  const result = project({ initial: 0, recurring: 100, rate: 0.01, periods: 1, timing: 'beginning', events });
  assert.equal(result.closing, 401); assert.equal(result.rows[0].growth, 1);
  assert.equal(eventMap(events, 1).get(1), 300);
  assert.equal(contributionFactor(0, 12, 'beginning'), 12);
});
test('B1 savings: zero-period, already-met and impossible contributions are not fabricated zeroes', () => {
  assert.equal(project({ ...baseCash, periods: 0 }).closing, 1000);
  assert.equal(requiredContribution({ ...baseCash, periods: 0 }, 500).status, 'already-met');
  assert.equal(requiredContribution({ ...baseCash, periods: 0 }, 2000).status, 'no-solution-within-bounds');
  assert.equal(requiredContribution({ ...baseCash, initial: 0, periods: 1 }, 1e12).status, 'no-solution-within-bounds');
  assert.equal(savings({ mode: 'contribution', initial: '1000', target: '2000', months: '0' }).result, null);
});
test('B1 savings: rate inverse round trips with negative, zero, near-zero and positive returns', () => {
  for (const annual of [-0.99, -0.8, -0.05, 0, 1e-10, 0.04, 0.5, 1]) for (const timing of ['end', 'beginning']) {
    const input = { ...baseCash, timing, rate: periodicFromEffective(annual, 12), periods: 36, events: [{ period: 9, amount: 300 }] };
    const target = project(input).closing, result = requiredEffectiveReturn(input, target);
    assert.equal(result.status, 'solved'); close(result.value, annual); close(result.residual, 0);
  }
  for (const annual of [-0.99, 1]) for (const periods of [1, 12, 60]) for (const timing of ['end', 'beginning']) {
    const input = { ...baseCash, periods, timing, rate: periodicFromEffective(annual, 12) };
    const target = project(input).closing;
    const endpoint = requiredEffectiveReturn(input, target);
    assert.equal(endpoint.status, 'solved'); close(endpoint.value, annual);
    const outside = requiredEffectiveReturn(input, target + (annual === 1 ? 0.01 : -0.01));
    assert.equal(outside.status, 'no-solution-within-bounds');
  }
  const result = savings({ mode: 'return', initial: '1000', monthly: '0', target: '1100', months: '12' }).result;
  assert.ok(result); close(result.annualRate, 0.1);
});
test('B1 savings: rate-independent and out-of-bracket targets return explicit statuses', () => {
  const input = { ...baseCash, initial: 0, recurring: 100, periods: 1 };
  assert.equal(requiredEffectiveReturn(input, 100).status, 'ambiguous/unsupported');
  assert.equal(requiredEffectiveReturn(input, 200).status, 'no-solution-within-bounds');
  assert.equal(requiredEffectiveReturn({ ...baseCash, recurring: 0 }, 1e9).status, 'no-solution-within-bounds');
  assert.equal(requiredEffectiveReturn({ ...input, recurring: 0, events: [{ period: 1, amount: 100 }] }, 100).status, 'ambiguous/unsupported');
  const result = savings({ mode: 'return', initial: '0', monthly: '100', target: '100', months: '1' });
  assert.equal(result.result, null); assert.match(result.issue, /independent of return/);
});
test('B1 savings: earliest whole-month target, nonmonotone balances and no-solution horizon', () => {
  assert.deepEqual(earliestTargetMonth({ ...baseCash, initial: 1200 }, 1000), { status: 'already-met', value: 0 });
  assert.equal(earliestTargetMonth({ ...baseCash, initial: 0 }, 1200).value, 12);
  assert.equal(earliestTargetMonth({ ...baseCash, initial: 0 }, 1201).status, 'no-solution-within-bounds');
  const changing = { ...baseCash, initial: 0, recurring: 0, rate: -0.1, events: [{ period: 1, amount: 1000 }] };
  assert.equal(earliestTargetMonth(changing, 950).value, 1);
  assert.ok(project(changing).closing < 950);
  const r = savings({ mode: 'date', initial: '0', monthly: '100', annualRate: '0', target: '1200', months: '24', startMonth: '2027-12', events: [{ id: 1, month: '24', amount: '500' }] }).result;
  assert.equal(r.months, 12); assert.equal(r.ignoredEvents, 1); assert.equal(r.projection.contributed, 1200);
  assert.equal(monthLabel(r.draft.startMonth, r.months), '2028-11');
});
test('B1 savings: inflation is evaluated at each candidate month, including already-funded large-horizon cases', () => {
  close(inflateAmount(1000, 0.1, 12), 1100); close(purchasingPower(1100, 0.1, 12), 1000);
  const a = savings({ mode: 'date', initial: '0', monthly: '100', target: '1200', months: '24', annualRate: '0', todayTarget: true, inflation: '12' }).result;
  assert.equal(a.months, 14);
  assert.ok(a.projection.closing >= a.nominalGoal);
  assert.ok(1300 < 1200 * 1.12 ** (13 / 12));
  const funded = savings({ mode: 'date', initial: '1000', monthly: '0', target: '1000', months: '600', annualRate: '0', todayTarget: true, inflation: '100' });
  assert.ok(funded.result); assert.equal(funded.result.months, 0);
});
test('B1 savings: invalid drafts remove results without coercing blanks or fractional periods', () => {
  for (const [key, value] of [['initial', ''], ['months', '1.5'], ['months', '601'], ['annualRate', '-100'], ['annualRate', '101'], ['initial', '-1'], ['initial', 'Infinity'], ['rateRange', '51'], ['startMonth', '2027-13']]) {
    const got = savings({ [key]: value }); assert.equal(got.result, null); assert.ok(got.errors[key], key);
  }
  const got = savings({ events: [{ id: 1, month: '37', amount: '1' }] });
  assert.ok(got.errors['event.0.month']); assert.equal(got.result, null);
  assert.equal(savings({ mode: 'growth', target: '', monthly: '100' }).errors.target, undefined);
});
test('B1 savings: bounds, zero inputs, overflow and event-cap handling', () => {
  assert.equal(project({ ...baseCash, initial: 0, recurring: 0, periods: 600 }).closing, 0);
  assert.throws(() => project({ ...baseCash, initial: -1 }));
  assert.throws(() => project({ ...baseCash, events: [{ period: 0, amount: 1 }] }));
  assert.throws(() => project({ ...baseCash, periods: 600, rate: 1 }));
  assert.throws(() => project({ ...baseCash, events: Array.from({ length: 121 }, () => ({ period: 1, amount: 1 })) }));
  assert.equal(MAX_MODEL_MONEY, 1e12);
  assert.match(savings({ mode: 'growth', initial: '100000000', monthly: '0', months: '600', annualRate: '100' }).issue, /limit/);
});
test('B1 savings: public examples, sensitivity, reset cloning and independent display values', () => {
  const growth = calculateSavings(savingsPresets[0].draft).result;
  assert.equal(money(growth.projection.closing), '$2,395.08');
  const target = calculateSavings(savingsPresets[1].draft).result;
  assert.equal(target.monthly, 147.7); assert.equal(money(target.projection.closing), '$3,000.03');
  assert.equal(calculateSavings(savingsPresets[2].draft).result.monthly, 500);
  const scenarios = savingsScenarios(growth);
  assert.equal(scenarios.length, 3); assert.ok(scenarios[0].balance < scenarios[1].balance && scenarios[1].balance < scenarios[2].balance);
  const contributions = contributionSensitivity(growth); assert.deepEqual(contributions.map(x => x.monthly), [75, 100, 125]);
  const copy = cloneSavings(savingsDefaults); copy.events.push({ id: 1, month: '1', amount: '42' }); assert.equal(savingsDefaults.events.length, 0);
  const upper = savings({ mode: 'growth', annualRate: '100', months: '1' }).result;
  assert.equal(savingsScenarios(upper)[2].balance, null);
});
test('B1 loan: 54 independent Decimal schedules, interest allocations, caps and cash conservation', () => {
  assert.equal(oracle.loans.length, 54);
  for (const c of oracle.loans) {
    const input = loanInput(c), a = amortize(input), e = c.expected;
    assert.equal(a.status, e.status); assert.equal(a.payoffMonth, e.payoffMonth);
    for (const key of ['balance', 'interest', 'paid', 'capitalizedInterest', 'unusedEventAmount']) close(a[key], e[key], key);
    assert.equal(a.rows.length, e.rows.length);
    a.rows.forEach((row, i) => {
      for (const key of ['opening','interest','regular','recurringExtra','lumpExtra','extraInterest','extraPrincipal','capitalizedInterest','paid','netPrincipal','closing']) close(row[key], e.rows[i][key], key);
      close(row.opening + row.interest - row.paid, row.closing, 'loan conservation');
      close(row.extraInterest + row.extraPrincipal, row.extra, 'extra allocation');
      assert.ok(row.closing >= 0); assert.ok(row.paid >= 0); assert.ok(row.paid <= row.opening + row.interest + 1e-6);
    });
    close(input.principal + a.interest - a.paid, a.balance, 'whole schedule conservation');
    if (c.term) close(levelPayment(input.principal, input.rate, c.term), input.payment, 'independent payment');
  }
});
test('B1 loan: standard and one-off examples including rounded difference distinction', () => {
  const baseline = calculateLoan(loanPresets[0].draft).result, extra = calculateLoan(loanPresets[1].draft).result;
  assert.equal(money(baseline.input.payment), '$1,066.19');
  assert.equal(money(baseline.baseline.interest), '$794.23');
  assert.equal(money(extra.accelerated.interest), '$747.38');
  assert.equal(money(extra.interestSaved), '$46.84');
  assert.equal(money(extra.accelerated.finalPayment), '$519.34');
  assert.equal(extra.accelerated.payoffMonth, 12); assert.equal(extra.monthsSaved, 0);
});
test('B1 loan: zero interest and exact final partial payment without negative balance', () => {
  assert.equal(levelPayment(12000, 0, 12), 1000);
  const r = calculateLoan(loanPresets[2].draft).result;
  assert.equal(r.accelerated.payoffMonth, 11); assert.equal(r.accelerated.finalPayment, 1000); assert.equal(r.interestSaved, 0);
  const a = amortize({ principal: 100, rate: 0, payment: 30, extra: 0, periods: 12, events: [] });
  assert.equal(a.payoffMonth, 4); assert.equal(a.finalPayment, 10); assert.equal(a.paid, 100); assert.equal(a.balance, 0);
});
test('B1 loan: unpaid interest explicitly capitalized and extras cover interest before principal', () => {
  const input = { principal: 1000, rate: 0.01, payment: 5, extra: 0, periods: 3, events: [] };
  const a = amortize(input);
  close(a.balance, 1015.1505); assert.equal(a.rows[0].capitalizedInterest, 5); assert.equal(a.rows[0].netPrincipal, -5);
  const b = amortize({ ...input, extra: 8 });
  assert.equal(b.rows[0].extraInterest, 5); assert.equal(b.rows[0].extraPrincipal, 3); assert.equal(b.rows[0].closing, 997);
  const r = loan({ mode: 'payment', principal: '1000', annualRate: '12', payment: '5', horizon: '3', inspectMonth: '3', extra: '8' }).result;
  assert.ok(r); assert.equal(r.interestSaved, null); assert.equal(r.monthsSaved, null);
});
test('B1 loan: interest-only, zero-payment and later windfall do not invent a payoff', () => {
  const a = amortize({ principal: 1000, rate: 0.01, payment: 10, extra: 0, periods: 600, events: [] });
  assert.equal(a.balance, 1000); assert.equal(a.payoffMonth, null);
  const b = amortize({ principal: 1000, rate: 0, payment: 0, extra: 0, periods: 24, events: [{ period: 12, amount: 1000 }] });
  assert.equal(b.payoffMonth, 12); assert.equal(b.paid, 1000);
});
test('B1 loan: duplicate events, oversized extras and amounts scheduled after payoff are not spent', () => {
  const a = amortize({ principal: 1000, rate: 0, payment: 100, extra: 0, periods: 12, events: [{ period: 1, amount: 600 }, { period: 1, amount: 500 }, { period: 3, amount: 200 }] });
  assert.equal(a.payoffMonth, 1); assert.equal(a.paid, 1000); assert.equal(a.unusedEventAmount, 400);
  assert.equal(a.rows[0].lumpExtra, 900);
  assert.equal(balanceAt(a, 12, 1000), 0); assert.equal(balanceAt(a, 0, 1000), 1000);
});
test('B1 loan: contractual payment remains entered; alternative-term payment is separate and forward checked', () => {
  const r = loan({ mode: 'payment', principal: '1000', annualRate: '0', payment: '80', horizon: '24', inspectMonth: '6', targetTerm: '3' }).result;
  assert.equal(r.input.payment, 80); assert.equal(r.baseline.payoffMonth, 13); assert.equal(r.baselineBalance, 520);
  assert.equal(r.targetPayment, 333.34);
  const checked = amortize({ ...r.input, payment: r.targetPayment, extra: 0, events: [], periods: 3 });
  assert.equal(checked.status, 'paid-off'); assert.equal(checked.finalPayment.toFixed(2), '333.32');
});
test('B1 loan: draft validation, projection ceiling, fractional periods and malformed event amounts', () => {
  for (const [key, value] of [['principal', ''], ['principal', '0'], ['annualRate', '-1'], ['annualRate', '101'], ['term', '1.5'], ['term', '0'], ['extra', '-1'], ['targetTerm', '601'], ['startMonth', '2027-00']]) {
    const got = loan({ [key]: value }); assert.equal(got.result, null); assert.ok(got.errors[key], key);
  }
  assert.ok(loan({ events: [{ id: 1, month: '1', amount: '' }] }).errors['event.0.amount']);
  assert.ok(loan({ mode: 'payment', horizon: '2', inspectMonth: '3' }).errors.inspectMonth);
  assert.match(loan({ mode: 'payment', principal: '100000000', annualRate: '100', payment: '0', horizon: '600' }).issue, /limit/);
  assert.throws(() => amortize({ principal: 100, rate: 0, payment: 30, extra: 0, periods: 12, events: [{ period: 13, amount: 20 }] }));
});
test('B1 exports: independent CSV values, all schedule allocations and private summaries are explicit', () => {
  const s = calculateSavings(savingsPresets[0].draft).result, l = calculateLoan(loanPresets[1].draft).result;
  const scsv = savingsCsv(s), lcsv = loanCsv(l);
  assert.equal(scsv.trim().split('\r\n').length, 14);
  assert.match(scsv, /2395\.07533145/);
  assert.equal(lcsv.trim().split('\r\n').length, 25);
  assert.match(lcsv, /"baseline"/); assert.match(lcsv, /"accelerated"/); assert.match(lcsv, /extra_to_interest_usd/);
  assert.match(savingsSummary(s), /12\.6825030132%/); assert.match(savingsSummary(s), /entered financial values/);
  assert.match(loanSummary(l), /month 3: \$500\.00/); assert.match(loanSummary(l), /full internal precision/i);
  assert.equal(csvText([['=1+1', '@SUM(A1)', 'a"b', -1]]), '"\'=1+1","\'@SUM(A1)","a""b",-1\r\n');
  assert.equal(monthLabel('2027-12', 2), '2028-01'); assert.equal(monthLabel('', 0), 'Start');
});
test('B1 inventory: preserve every baseline route/tool and add the two independent products', () => {
  const published = guides.filter(g => g.published), paths = new Map(published.map(g => [g.slug, g]));
  for (const entry of baseline.guides) {
    assert.equal(paths.get(entry.slug)?.href, entry.href); assert.equal(paths.get(entry.slug)?.tool?.anchor ?? null, entry.anchor);
  }
  for (const slug of [S, L]) {
    assert.equal(paths.get(slug)?.href, '/guides/' + slug); assert.equal(paths.get(slug)?.tool?.anchor, 'nm-' + slug);
    assert.equal(paths.get(slug)?.locale, 'en');
  }
  assert.ok(published.length >= 143); assert.ok(published.filter(g => g.tool).length >= 142);
  assert.equal(new Set(published.map(g => g.slug)).size, published.length);
  const ledger = JSON.parse(fs.readFileSync(new URL('../../maintenance/guide-reviews.json', import.meta.url), 'utf8'));
  for (const slug of [S, L]) assert.equal(ledger.guides.filter(g => g.slug === slug).length, 1);
});
test('B1 discovery: aliases, task lenses, related links and identifier-only favorites', () => {
  // B2 and D2 append compensation and retirement to the job-change lens. Preserve every historical member and its order.
  for (const old of baseline.taskFilters) {
    const actual = taskFilters.find(t => t.id === old.id), expected = old.id === 'job-change' ? [...old.slugs, 'effective-compensation-calculator', 'retirement-contribution-gap-calculator'] : old.slugs;
    assert.equal(actual?.id, old.id); assert.equal(actual.label, old.label);
    assert.deepEqual(actual.slugs.filter(s => expected.includes(s)), expected);
  }
  for (const [slug, links] of Object.entries(baseline.curatedRelated)) assert.deepEqual(curatedRelated[slug]?.filter(s => links.includes(s)), links);
  for (const from of ['zero-percent-financing-vs-cash', 'early-payment-discount-vs-keep-cash']) assert.ok(getRelatedGuides(from).some(g => g.slug === S));
  const known = new Set(guides.filter(g => g.published && g.tool).map(g => g.slug));
  for (const [slug, aliases] of [[S, ['compound interest calculator','investment growth','monthly savings','savings target']], [L, ['loan payment calculator','loan payoff','amortization schedule','extra principal','auto loan']]]) {
    const g = guides.find(g => g.slug === slug), searchable = [g.title, g.description, ...g.tags].join(' ');
    for (const alias of aliases) assert.equal(matchesToolSearch(alias, searchable), true, alias);
    assert.ok(taskFilters.some(t => t.slugs.includes(slug)));
    const state = changeLibrary(emptyLibrary(), { type: 'favorite', slug }, known);
    assert.deepEqual(state.favorites, [slug]); assert.deepEqual(parseLibrary(JSON.stringify(state), known), state);
    assert.ok(getRelatedGuides(slug).length >= 3);
  }
});
test('B1 public presets: every immutable example is valid and shared links contain only fixed identifiers', () => {
  for (const [slug, examples, calculate] of [[S, savingsPresets, calculateSavings], [L, loanPresets, calculateLoan]]) {
    const path = '/guides/' + slug;
    assert.deepEqual(publicPresets[path].ids, examples.map(e => e.id));
    for (const preset of examples) {
      assert.ok(calculate(preset.draft).result, preset.id);
      const url = new URL(publicPresetLink(path, preset.id));
      assert.equal(url.search, '?preset=' + preset.id); assert.equal(url.hash, '#nm-' + slug);
      assert.equal(publicPresetId(path, url.search), preset.id);
      const page = safePageContext(url.href + 'PRIVATE', 'https://example.test/path?PRIVATE=1', guides);
      assert.equal(page.page_location, publicPresetOrigin + path); assert.doesNotMatch(JSON.stringify(page), /preset=|PRIVATE/);
    }
    for (const q of ['?preset=unknown', '?preset=compound-growth-v1&salary=918273.61', '?preset=compound-growth-v1&preset=compound-growth-v1', '?mode=growth']) {
      assert.equal(publicPresetId(path, q), null); assert.equal(safePageContext(publicPresetOrigin + path + q, '', guides), null);
    }
  }
  for (const [path, previous] of Object.entries(baseline.presets)) assert.deepEqual(publicPresets[path], previous);
});
test('B1 analytics: accepted transport gets canonical public metadata; decline/withdrawal blocks custom events', () => {
  for (const slug of [S, L]) {
    const guide = guides.find(g => g.slug === slug), calls = []; let consent = 'accepted';
    const w = { location: new URL(publicPresetOrigin + guide.href), localStorage: { getItem: k => k === CONSENT_KEY ? consent : null } };
    const doc = { referrer: 'https://example.test/PRIVATE', getElementById: () => null, createElement: () => ({ addEventListener: () => {} }), head: { appendChild: () => {} } };
    const controller = createAnalyticsTransport(w, doc, 'G-TESTONLY', guides, true); w.__nmAnalyticsGate = controller.sync;
    globalThis.window = w;
    try {
      assert.equal(controller.sync(), true); w.gtag = (...args) => calls.push(args);
      assert.equal(sendGuideAction('tool_export', guide), true);
      assert.deepEqual(calls.at(-1), ['event','tool_export',{ ...guideEventParams('tool_export', guide), page_location: publicPresetOrigin+guide.href, page_title: guide.title, page_referrer: 'https://example.test' }]);
      consent = 'declined'; assert.equal(sendGuideAction('tool_result', guide), false);
      assert.doesNotMatch(JSON.stringify(calls), /918273\.61|PRIVATE|initial|recurring|balance/);
    } finally { delete globalThis.window; }
  }
});
test('B1 integrity: protected CONTENT-8 fixtures remain intact with Git-compatible text normalization', () => {
  for (const [path, expected] of Object.entries(baseline.protectedFiles)) {
    const raw = fs.readFileSync(new URL('../../' + path, import.meta.url));
    const bytes = expected.normalization === 'bytes' ? raw : Buffer.from(raw.toString('utf8').replace(/\r\n/g, '\n'));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), expected.sha256, path);
  }
});
