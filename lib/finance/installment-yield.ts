import { bounded, MAX_INPUT_MONEY, MAX_PERIODS, modelAmount } from './common.ts';
import { effectiveAnnual } from './rates.ts';

/** Equal end-of-month positive payments, one positive initial net receipt.
 * A mathematical yield, not a statutory APR calculation. No irregular flows. */
export function installmentPresentValue(payment: number, months: number, monthlyRate: number) {
  bounded(payment, 'Payment', 0, MAX_INPUT_MONEY);
  bounded(months, 'Months', 1, MAX_PERIODS, true);
  bounded(monthlyRate, 'Monthly yield', 0, 1);
  return payment * (monthlyRate === 0 ? months : -Math.expm1(-months * Math.log1p(monthlyRate)) / monthlyRate);
}
export function installmentYield(netProceeds: number, payment: number, months: number) {
  bounded(netProceeds, 'Net proceeds', 0.01, MAX_INPUT_MONEY);
  bounded(payment, 'Equal payment', 0.01, MAX_INPUT_MONEY);
  bounded(months, 'Months', 1, MAX_PERIODS, true);
  const total = modelAmount(payment * months);
  const tolerance = Math.max(1e-10, 16 * Number.EPSILON * Math.max(netProceeds, total));
  if (total < netProceeds - tolerance) throw new RangeError('Total payments are below net proceeds. A negative borrowing yield is outside this model.');
  if (installmentPresentValue(payment, months, 1) > netProceeds + tolerance) throw new RangeError('No yield within the supported 0 to 100% monthly range. Check the proceeds, payment and term.');
  let monthly = 0;
  if (total > netProceeds + tolerance) {
    let low = 0, high = 1;
    for (let i = 0; i < 100; i++) {
      const mid = (low + high) / 2;
      if (installmentPresentValue(payment, months, mid) > netProceeds) low = mid;
      else high = mid;
    }
    monthly = (low + high) / 2;
  }
  const residual = installmentPresentValue(payment, months, monthly) - netProceeds;
  if (Math.abs(residual) > Math.max(1e-8, 64 * Number.EPSILON * Math.max(netProceeds, total))) throw new RangeError('Yield did not pass its forward cash-flow check.');
  return { monthly, nominal: 12 * monthly, effective: effectiveAnnual(12 * monthly, 12), total, cost: total - netProceeds, residual };
}
