/** Public examples only. Neither arbitrary inputs nor user-provided URLs are accepted. */
export const publicPresetOrigin = 'https://www.northwardmeridian.com';
export const publicPresets = {
  '/guides/how-much-raise-changing-jobs-worth-it': {anchor:'break-even-raise-calculator', ids:['higher-costs','lower-costs']},
  '/es/guides/cuanto-aumento-sueldo-cambiar-trabajo': {anchor:'calculadora-aumento-sueldo', ids:['higher-costs','lower-costs']},
  '/guides/zero-percent-financing-vs-cash': {anchor:'cash-vs-zero-percent-calculator', ids:['same-price','cash-discount','no-return']},
  '/guides/savings-goal-calculator': {anchor:'nm-savings-goal-calculator', ids:['compound-growth-v1','monthly-target-v1','zero-growth-v1']},
  '/guides/loan-amortization-extra-payment-calculator': {anchor:'nm-loan-amortization-extra-payment-calculator', ids:['standard-loan-v1','extra-payment-v1','zero-interest-v1']},
  '/guides/apy-apr-effective-rate-converter': {anchor:'nm-apy-apr-effective-rate-converter', ids:['monthly-nominal-v1','effective-to-nominal-v1','upfront-fee-v1']},
  '/guides/real-return-purchasing-power-calculator': {anchor:'nm-real-return-purchasing-power-calculator', ids:['real-return-v1','future-purchasing-v1','required-real-v1']},
  '/guides/debt-payoff-strategy-calculator': {anchor:'nm-debt-payoff-strategy-calculator', ids:['single-debt-v1','two-debt-windfall-v1','zero-rate-rollover-v1']},
  '/guides/effective-compensation-calculator': {anchor:'nm-effective-compensation-calculator', ids:['salary-base-v1','salary-pto-benefits-v1','hourly-overtime-v1']},
  '/guides/mortgage-cash-flow-calculator': {anchor:'nm-mortgage-cash-flow-calculator', ids:['mortgage-payment-v1','mortgage-ownership-v1','cash-home-v1']},
  '/guides/extra-mortgage-payment-vs-invest': {anchor:'nm-extra-mortgage-payment-vs-invest', ids:['mortgage-surplus-v1','equal-budget-zero-v1','mortgage-windfall-v1']},
  '/guides/opportunity-cost-calculator': {anchor:'nm-opportunity-cost-calculator', ids:['spend-once-v1','monthly-spending-v1','debt-choice-v1']},
  '/guides/time-value-of-money-calculator': {anchor:'nm-time-value-of-money-calculator', ids:['future-lump-v1','present-lump-v1','monthly-payment-v1']},
  '/guides/retirement-contribution-gap-calculator': {anchor:'nm-retirement-contribution-gap-calculator', ids:['retirement-gap-v1','retirement-match-v1','retirement-spending-v1']},
} as const;
export type PublicPresetPath = keyof typeof publicPresets;
function entry(path:string) {
  return Object.hasOwn(publicPresets,path) ? publicPresets[path as PublicPresetPath] : undefined;
}
export function publicPresetId(path:string, search:string):string|null {
  const route=entry(path);
  if(!route) return null;
  // Match the exact public query string, including spelling and cardinality.
  return route.ids.find(id=>search===`?preset=${id}`)??null;
}
export function publicPresetLink(path:string,id:string):string|null {
  const route=entry(path);
  if(!route || !publicPresetId(path,`?preset=${id}`)) return null;
  return `${publicPresetOrigin}${path}?preset=${id}#${route.anchor}`;
}
