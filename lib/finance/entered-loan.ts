/** B1 contractual payments: decimal arithmetic prevents near-interest-only
 * cancellation from compounding over hundreds of months. Inputs are the
 * canonical decimal representations of validated JS numbers. The exact note
 * percentage is divided by 1200, not by a rounded binary monthly rate.
 */
import type { AmortizationInput, AmortizationResult, AmortizationRow } from './amortization.ts';
import { bounded, eventMap, MAX_INPUT_MONEY, MAX_MODEL_MONEY, MAX_PERIODS } from './common.ts';

import { ZERO, ratio, fixed, num, min, max0, accrue } from './decimal-ledger.ts';
const ONE = BigInt(1);

/** Compute the exact sufficient cent for the level-payment equation, including
 * cases where the mathematical payment is indistinguishable from interest-only
 * in double precision. The previous cent must be insufficient. */
export function minimumLevelPayment(principal: number, annualRatePercent: number, term: number): number {
  bounded(principal, 'Principal', 0, MAX_INPUT_MONEY);
  bounded(annualRatePercent, 'Annual note rate', 0, 100);
  bounded(term, 'Loan term', 1, MAX_PERIODS, true);
  const [p, q] = ratio(principal), [a, b] = ratio(annualRatePercent);
  let numerator: bigint, denominator: bigint;
  if (a === ZERO) {
    numerator = p * BigInt(100);
    denominator = q * BigInt(term);
  } else {
    const base = b * BigInt(1200);
    const grown = (base + a) ** BigInt(term);
    const unchanged = base ** BigInt(term);
    numerator = p * a * grown * BigInt(100);
    denominator = q * base * (grown - unchanged);
  }
  const cents = (numerator + denominator - ONE) / denominator;
  // Exact forward inequality: PV of rounded payments covers the principal;
  // the preceding cent does not. No unstable subtraction-based replay.
  if (cents * denominator < numerator || (cents - ONE) * denominator >= numerator) {
    throw new RangeError('The alternative payment failed its exact payoff check.');
  }
  return Number(cents) / 100;
}

export type EnteredLoanInput = Omit<AmortizationInput, 'rate'> & { annualRatePercent: number };
export function amortizeEnteredPayment(input: EnteredLoanInput): AmortizationResult {
  bounded(input.principal, 'Principal', 0, MAX_INPUT_MONEY);
  bounded(input.annualRatePercent, 'Annual note rate', 0, 100);
  bounded(input.payment, 'Regular payment', 0, MAX_INPUT_MONEY);
  bounded(input.extra, 'Recurring extra', 0, MAX_INPUT_MONEY);
  bounded(input.periods, 'Projection horizon', 1, MAX_PERIODS, true);
  eventMap(input.events, input.periods); // validate every event, including later unused events
  const events = new Map<number, bigint>();
  let totalEvents = ZERO;
  for (const event of input.events) {
    const amount = fixed(event.amount);
    events.set(event.period, (events.get(event.period) ?? ZERO) + amount);
    totalEvents += amount;
  }
  const [rateNumerator, rateDenominator] = ratio(input.annualRatePercent);
  const rateDivisor = rateDenominator * BigInt(1200);
  const principal = fixed(input.principal), payment = fixed(input.payment), extraPayment = fixed(input.extra);
  const limit = fixed(MAX_MODEL_MONEY);
  let balance = principal, interestTotal = ZERO, paid = ZERO, capitalizedInterest = ZERO, appliedEvents = ZERO;
  const rows: AmortizationRow[] = [];
  for (let period = 1; period <= input.periods && balance > ZERO; period++) {
    const opening = balance;
    // Round at the 60th decimal place, not at cents; even the maximum modeled
    // monthly amplification leaves this numerical error far below a cent.
    const interest = accrue(opening, rateNumerator, rateDivisor);
    const due = opening + interest;
    if (due > limit) throw new RangeError('The projection exceeds the supported $1 trillion balance limit. Shorten the horizon or reduce the amounts/rate.');
    const regular = min(payment, due);
    const recurringExtra = min(extraPayment, due - regular);
    const lumpExtra = min(events.get(period) ?? ZERO, due - regular - recurringExtra);
    const extra = recurringExtra + lumpExtra, actualPaid = regular + extra;
    const extraInterest = min(extra, max0(interest - regular));
    const capitalized = max0(interest - actualPaid);
    balance = due - actualPaid;
    rows.push({ period, opening: num(opening), interest: num(interest), regular: num(regular),
      regularPrincipal: num(max0(regular - interest)), recurringExtra: num(recurringExtra), lumpExtra: num(lumpExtra),
      extra: num(extra), extraInterest: num(extraInterest), extraPrincipal: num(extra - extraInterest),
      capitalizedInterest: num(capitalized), paid: num(actualPaid), netPrincipal: num(actualPaid - interest), closing: num(balance) });
    interestTotal += interest; paid += actualPaid; capitalizedInterest += capitalized; appliedEvents += lumpExtra;
  }
  const complete = balance === ZERO;
  return { status: complete ? 'paid-off' : 'not-paid-off', rows, balance: num(balance),
    payoffMonth: complete ? rows.length : null, interest: num(interestTotal), paid: num(paid),
    principalRepaid: num(principal - balance), capitalizedInterest: num(capitalizedInterest),
    unusedEventAmount: num(totalEvents - appliedEvents), finalPayment: complete ? (rows.at(-1)?.paid ?? 0) : null };
}
