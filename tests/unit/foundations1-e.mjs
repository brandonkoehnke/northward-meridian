import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { calculateDebt, debtDefaults } from '../../app/guides/debt-payoff-strategy-calculator/model.ts';
import { calculateLoan, loanDefaults } from '../../app/guides/loan-amortization-extra-payment-calculator/model.ts';
import { minimumLevelPayment, amortizeEnteredPayment } from '../../lib/finance/entered-loan.ts';
const data = JSON.parse(fs.readFileSync(new URL('../fixtures/foundations1/finance-e-oracles.json', import.meta.url), 'utf8'));
// Far below one cent even at the largest accumulated balances in the suite.
function close(actual, expected, label, scale = 0) {
  const e = Number(expected);
  const tolerance = Math.max(1e-6, 128 * Number.EPSILON * Math.max(1, Math.abs(e), scale));
  assert.ok(Number.isFinite(actual) && Math.abs(actual - e) <= tolerance, `${label}: ${actual} != ${e} (tol ${tolerance})`);
}
for (const [i, fixture] of data.cases.entries()) {
  test(`E loan guide Decimal ${i + 1}: ${fixture.draft.mode}, ${fixture.draft.principal}, ${fixture.draft.annualRate}%`, () => {
    const calculated = calculateLoan(fixture.draft);
    if (fixture.baseline.overflow || fixture.accelerated.overflow) {
      assert.equal(calculated.result, null); assert.match(calculated.issue, /limit/); return;
    }
    assert.ok(calculated.result, calculated.issue ?? JSON.stringify(calculated.errors));
    const r = calculated.result;
    close(r.input.payment, fixture.expectedPayment, 'regular payment');
    assert.equal(r.targetPayment, fixture.targetPayment === null ? null : Number(fixture.targetPayment));
    for (const side of ['baseline', 'accelerated']) {
      const a = r[side], e = fixture[side];
      assert.equal(a.payoffMonth, e.payoffMonth, `${side} payoff`);
      assert.equal(a.status, e.payoffMonth === null ? 'not-paid-off' : 'paid-off');
      assert.equal(a.rows.length, e.count);
      for (const key of ['balance','interest','paid','capitalizedInterest','principalRepaid','unusedEventAmount']) close(a[key], e[key], `${side} ${key}`);
      if (e.finalPayment === null) assert.equal(a.finalPayment, null); else close(a.finalPayment, e.finalPayment, `${side} final payment`, r.input.principal);
      for (const row of e.rows) {
        for (const [key, value] of Object.entries(row)) close(a.rows[row.period-1][key], value, `${side} ${row.period} ${key}`, r.input.principal);
      }
      let prior = r.input.principal;
      for (const row of a.rows) {
        close(row.opening, prior, 'row continuity');
        close(row.opening + row.interest - row.paid, row.closing, 'cash conservation', row.opening + row.interest);
        close(row.extraInterest + row.extraPrincipal, row.extra, 'extra allocation');
        assert.ok(row.closing >= 0 && row.paid >= 0);
        prior = row.closing;
      }
    }
    if (r.baseline.payoffMonth === null || r.accelerated.payoffMonth === null) {
      assert.equal(r.interestSaved, null); assert.equal(r.monthsSaved, null);
    }
  });
}
for (const [i, c] of data.inverses.entries()) {
  test(`E minimum sufficient cent Decimal ${i+1}`, () => {
    assert.equal(minimumLevelPayment(+c.principal,+c.annualRatePercent,c.term), +c.rounded);
  });
}
test('E exact contractual interest-only remains unpaid; known term not inferred from it', () => {
  const r = amortizeEnteredPayment({principal:1200, annualRatePercent:100, payment:100, extra:0, periods:600, events:[]});
  assert.equal(r.balance,1200); assert.equal(r.payoffMonth,null); assert.equal(r.interest,60000);
  assert.equal(minimumLevelPayment(1200,100,600),100.01);
});
test('E extreme decimal exponents remain bounded and exact cent inverse does not round down', () => {
  assert.equal(minimumLevelPayment(1200,Number.MIN_VALUE,600),2.01);
  assert.equal(minimumLevelPayment(1200,0,600),2);
  const term = calculateLoan({...loanDefaults, principal:'0.01', annualRate:'1e-320', term:'600'}).result;
  assert.ok(term); assert.equal(term.baseline.payoffMonth,600); close(term.baseline.paid,0.01,'subnormal rate');
  assert.throws(()=>minimumLevelPayment(1000,100,601));
  assert.throws(()=>amortizeEnteredPayment({principal:1000,annualRatePercent:101,payment:10,extra:0,periods:600,events:[]}));
});

// The independent contractual-loan oracle is also the reference for a one-debt
// allocation budget. Test the actual B2 route adapter, not just a shared function.
for (const [i, fixture] of data.cases.entries()) {
  if (fixture.draft.mode !== 'payment') continue;
  test(`E B2 single-account Decimal ${i+1}`,()=>{
    const d=fixture.draft;
    const r=calculateDebt({...debtDefaults,debts:[{id:1,balance:d.principal,annualRate:d.annualRate,minimum:'0'}],budget:fixture.budget,horizon:d.horizon,events:d.events});
    // The independent oracle provides the exact decimal budget, not a binary sum.
    if(fixture.accelerated.overflow){assert.equal(r.result,null);assert.match(r.issue,/limit/);return;}
    assert.ok(r.result,r.issue??JSON.stringify(r.errors));
    for(const s of r.result.scenarios){const e=fixture.accelerated;
      assert.equal(s.payoffMonth,e.payoffMonth);assert.equal(s.rows.length,e.count);
      for(const key of ['balance','interest','paid','capitalizedInterest'])close(s[key],e[key],`B2 ${key}`);
      close(s.unusedWindfall,e.unusedEventAmount,'B2 unused windfall');
      for(const row of e.rows){const a=s.rows[row.period-1];for(const [key,old] of [['opening','opening'],['interest','interest'],['closing','closing'],['paid','paid']])close(a[key],row[old],`B2 row ${row.period} ${key}`,Number(d.principal));}
    }
  });
}
for (const [i,c] of data.debt.entries()) test(`E B2 multi-account Decimal ${i+1}, three strategies`,()=>{
  const r=calculateDebt({...debtDefaults,...c.draft});
  if(c.expected.some(e=>e.overflow)){assert.equal(r.result,null);assert.match(r.issue,/limit/);return;}
  if(c.expected.some(e=>e.infeasibleMonth!==null)){assert.equal(r.result,null);assert.match(r.errors.budget,/cannot cover/);return;}
  assert.ok(r.result,r.issue??JSON.stringify(r.errors));
  for(const e of c.expected){const a=r.result.scenarios.find(s=>s.strategy===e.strategy);assert.equal(a.status,e.status);assert.equal(a.payoffMonth,e.payoffMonth);assert.equal(a.rows.length,e.count);
    for(const k of ['balance','interest','paid','capitalizedInterest','unusedWindfall','unusedBudget'])close(a[k],e[k],k);
    for(const eAccount of e.accounts){const account=a.accounts.find(x=>x.id===eAccount.id);assert.equal(account.payoffMonth,eAccount.payoffMonth);close(account.balance,eAccount.balance,'account balance');}
    for(const row of e.rows){const actual=a.rows[row.period-1];assert.deepEqual(actual.priority,row.priority);for(const k of ['opening','interest','paid','closing','budgetUsed','windfallUsed'])close(actual[k],row[k],k,Number(row.opening));for(const d of row.accounts){const x=actual.accounts.find(y=>y.id===d.id);for(const k of ['opening','interest','paid','closing','minimumPaid','extraPaid'])close(x[k],d[k],k,Number(d.opening));}}
    for(const row of a.rows){close(row.opening+row.interest-row.paid,row.closing,'aggregate conservation',row.opening);close(row.budgetUsed+row.windfallUsed,row.paid,'budget');for(const d of row.accounts){close(d.opening+d.interest-d.paid,d.closing,'account conservation',d.opening);close(d.interestPaid+d.capitalizedInterest,d.interest,'interest allocation');}}
  }
});
