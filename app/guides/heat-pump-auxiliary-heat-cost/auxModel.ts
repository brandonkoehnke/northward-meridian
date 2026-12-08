export type AuxInputs = { lowKw: string; lowHours: string; highKw: string; highHours: string; days: string; price: string; cop: string };
export const auxDefaults: AuxInputs = { lowKw: "5", lowHours: "20", highKw: "10", highHours: "10", days: "30", price: "0.20", cop: "2.5" };
export function calculateAux(input: AuxInputs) {
  const v = Object.fromEntries(Object.entries(input).map(([key, value]) => [key, value.trim() === "" ? NaN : Number(value)])) as Record<keyof AuxInputs, number>;
  const { lowKw, lowHours, highKw, highHours, days, price, cop } = v;
  if (!Object.values(v).every(Number.isFinite)) return { error: "Complete every field with a finite number." };
  if (!Number.isInteger(days) || days < 1 || days > 366 || lowHours < 0 || highHours < 0 || lowHours + highHours > days * 24) return { error: "Use 1–366 whole days and nonoverlapping stage hours that fit within the period." };
  if (lowKw < 0 || highKw < lowKw || highKw > 100 || (lowHours > 0 && lowKw === 0) || (highHours > 0 && highKw === 0)) return { error: "Enter stage power from 0–100 kW in ascending order; any stage with runtime must have positive power." };
  if (price < 0 || price > 10 || cop < 0.01 || cop > 10) return { error: "Use an electricity price of $0–$10 per kWh and a positive assumed COP no greater than 10." };
  const lowEnergy = lowKw * lowHours;
  const highEnergy = highKw * highHours;
  const energy = lowEnergy + highEnergy;
  const cost = energy * price;
  const equivalentEnergy = energy / cop;
  return { result: { lowEnergy, highEnergy, energy, cost, lowHourly: lowKw * price, highHourly: highKw * price, equivalentEnergy, equivalentCost: equivalentEnergy * price, difference: cost - equivalentEnergy * price } };
}
