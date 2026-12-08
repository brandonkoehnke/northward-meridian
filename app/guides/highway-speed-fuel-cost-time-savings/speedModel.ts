export type SpeedInputs = { distance: string; limit: string; slower: string; faster: string; mpgSlow: string; mpgFast: string; price: string; otherMinutes: string };
export const speedDefaults: SpeedInputs = { distance: "120", limit: "70", slower: "60", faster: "70", mpgSlow: "30", mpgFast: "25", price: "3.50", otherMinutes: "30" };
export function compareSpeed(input: SpeedInputs) {
  const v = Object.fromEntries(Object.entries(input).map(([key, value]) => [key, value.trim() === "" ? NaN : Number(value)])) as Record<keyof SpeedInputs, number>;
  const { distance, limit, slower, faster, mpgSlow, mpgFast, price, otherMinutes } = v;
  if (!Object.values(v).every(Number.isFinite)) return { error: "Complete every field with a finite number." };
  if (distance < 0.01 || distance > 10000 || limit < 10 || limit > 85 || slower < 10 || faster < slower || faster > limit) return { error: "Use a positive distance up to 10,000 miles and two safe, legal speeds in order, at or below the entered limit (10–85 mph)." };
  if (mpgSlow < 0.01 || mpgFast < 0.01 || mpgSlow > 300 || mpgFast > 300 || price < 0 || price > 100 || otherMinutes < 0 || otherMinutes > 100000) return { error: "Use positive MPG up to 300, fuel price from $0 to $100, and nonnegative other minutes up to 100,000." };
  const slowHours = distance / slower;
  const fastHours = distance / faster;
  const timeSavedHours = distance * (faster - slower) / slower / faster;
  const minutesSaved = timeSavedHours * 60;
  const slowFuel = distance / mpgSlow * price;
  const fastFuel = distance / mpgFast * price;
  const extraFuel = fastFuel - slowFuel;
  return { result: { slowMinutes: slowHours * 60 + otherMinutes, fastMinutes: fastHours * 60 + otherMinutes, minutesSaved, slowFuel, fastFuel, extraFuel, costPerHourSaved: faster === slower ? null : extraFuel / timeSavedHours } };
}
