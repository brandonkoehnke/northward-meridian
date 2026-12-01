export type Commute = { miles: number; minutes: number; days: number; mpg: number; fees: number };
export type CommuteAssumptions = { fuel: number; wear: number; tax: number };
export function calculateCommute(c: Commute, a: CommuteAssumptions) {
  const miles=2*c.miles*c.days;
  const hours=2*c.minutes*c.days/60;
  const fuel=miles/c.mpg*a.fuel;
  const wear=miles*a.wear;
  const fees=c.fees*c.days;
  return { miles, hours, fuel, wear, fees, total:fuel+wear+fees, immediate:fuel+fees };
}
export function compareCommutes(a: Commute,b: Commute, assumptions: CommuteAssumptions) {
  const current=calculateCommute(a,assumptions), proposed=calculateCommute(b,assumptions);
  const cost=proposed.total-current.total;
  return { current, proposed, cost, cash:proposed.immediate-current.immediate, miles:proposed.miles-current.miles, hours:proposed.hours-current.hours, gross:cost/(1-assumptions.tax/100) };
}
export function parseNumber(value:string,min:number,max:number,integer=false) {
  if(!value.trim()) return null;
  const number=Number(value);
  return Number.isFinite(number)&&number>=min&&number<=max&&(!integer||Number.isInteger(number))?number:null;
}
