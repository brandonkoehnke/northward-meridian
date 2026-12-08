export type BonusInputs = {
  bonus: string;
  method: "cliff" | "prorated" | "custom";
  commitment: string;
  completed: string;
  future: string;
  customNow: string;
  customFuture: string;
  contribution: string;
  monthlyGain: string;
  taxTiming: "unknown" | "same" | "later";
};

export const bonusDefaults: BonusInputs = {
  bonus: "12000", method: "prorated", commitment: "12", completed: "7", future: "12",
  customNow: "5000", customFuture: "0", contribution: "0", monthlyGain: "1000", taxTiming: "unknown",
};

const LIMIT = 1_000_000_000;
function number(value: string) { return value.trim() === "" ? NaN : Number(value); }
const cents = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const money = (n: number) => Number.isFinite(n) && Math.abs(n) <= LIMIT;

export function calculateBonus(input: BonusInputs) {
  const bonus = number(input.bonus), commitment = number(input.commitment), completed = number(input.completed), future = number(input.future);
  const contribution = number(input.contribution), monthlyGain = number(input.monthlyGain);
  if (!money(bonus) || bonus <= 0 || !Number.isInteger(commitment) || commitment < 1 || commitment > 120 || !Number.isInteger(completed) || completed < 0 || completed > commitment || !Number.isInteger(future) || future < completed || future > commitment || !money(contribution) || contribution < 0 || !money(monthlyGain)) {
    return { error: "Enter valid amounts and whole service months: commitment 1–120, completed and comparison months within the commitment, and comparison month no earlier than completed month." } as const;
  }
  let now: number, later: number;
  if (input.method === "custom") {
    now = number(input.customNow); later = number(input.customFuture);
    if (![now, later].every(n => money(n) && n >= 0 && n <= bonus) || (future === completed && cents(now) !== cents(later))) return { error: "Enter confirmed custom repayment amounts between zero and the original bonus. Identical comparison dates must use identical amounts." } as const;
  } else {
    const repay = (months: number) => input.method === "cliff" ? (months < commitment ? bonus : 0) : bonus * (commitment - months) / commitment;
    now = repay(completed); later = repay(future);
  }
  now = cents(now); later = cents(later);
  const monthsWait = future - completed;
  const repaymentSavings = cents(now - later);
  const forgoneGain = cents(monthlyGain * monthsWait);
  return { result: { now, later, retained: cents(bonus - now), remainingAfterContribution: cents(Math.max(0, now - contribution)), monthsWait, repaymentSavings, forgoneGain, waitAdvantage: cents(repaymentSavings - forgoneGain) } } as const;
}

export function bonusTaxNote(timing: BonusInputs["taxTiming"]) {
  if (timing === "same") return "Same tax year: ask payroll how it will handle repayment and wage or withholding corrections before paying. A net repayment is not automatic.";
  if (timing === "later") return "Later tax year: federal income-tax withholding generally cannot simply be reversed through prior-year payroll corrections. Ask about eligibility for repayment-year tax relief and Social Security or Medicare adjustments. No refund is estimated here.";
  return "Not sure about the tax year? Confirm the original payment date and actual repayment date with payroll. A later-year repayment may be treated differently from a same-year repayment.";
}
