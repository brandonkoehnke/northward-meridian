export type Inputs =  { front: string; other: string; minutes: string; a: string; b: string; target: string };
export const defaults: Inputs = {"front": "300", "other": "150", "minutes": "3", "a": "100", "b": "200", "target": "12"};
const number = (s:string) => /^\d+(?:\.\d{1,8})?$/.test(s.trim()) ? Number(s) : NaN;
const valid = (n:number,min=0,max=1e9) => Number.isFinite(n) && n >= min && n <= max;
export function calculate(input: Inputs) {
  const [front,other,min,a,b,target]=[input.front,input.other,input.minutes,input.a,input.b,input.target].map(number);
  if(![front,other,a,b,target].every(x=>valid(x,0,1e7))||!valid(min,0.001,1e6)||front+other<=0)return {error:"Enter a positive sample duration and combined sample size, plus nonnegative capacities and target hours."};
  const mbPerMin=(front+other)/min,gbHour=mbPerMin*60/1000;
  return {result:{mbPerMin,gbHour,hoursA:a/gbHour,hoursB:b/gbHour,required:target*gbHour,extra:Math.max(0,target*gbHour-a)}};
}
