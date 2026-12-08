export type Inputs={capacity:string;start:string;reserve:string;fridge:string;duty:string;ac:string;eff:string;dc:string;idle:string;idleHours:string;charge:string;days:string};
export const defaults:Inputs={"capacity": "1000", "start": "100", "reserve": "20", "fridge": "50", "duty": "30", "ac": "120", "eff": "90", "dc": "60", "idle": "5", "idleHours": "12", "charge": "400", "days": "3"};
const n=(s:string)=>/^-?(?:\d+(?:\.\d{0,8})?|\.\d{1,8})$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const capacity=n(input.capacity);if(!valid(capacity,1,10000000.0))return fail("Enter a valid value between 1 and 10000000.0: Battery nominal energy (Wh)");
  const start=n(input.start);if(!valid(start,0,100))return fail("Enter a valid value between 0 and 100: Starting charge (%)");
  const reserve=n(input.reserve);if(!valid(reserve,0,100))return fail("Enter a valid value between 0 and 100: Minimum planned reserve (%)");
  const fridge=n(input.fridge);if(!valid(fridge,0,10000))return fail("Enter a valid value between 0 and 10000: Fridge measured running input (W)");
  const duty=n(input.duty);if(!valid(duty,0,100))return fail("Enter a valid value between 0 and 100: Fridge duty cycle (%)");
  const ac=n(input.ac);if(!valid(ac,0,10000000.0))return fail("Enter a valid value between 0 and 10000000.0: Other AC appliance energy per day (Wh)");
  const eff=n(input.eff);if(!valid(eff,1,100))return fail("Enter a valid value between 1 and 100: AC path efficiency (%)");
  const dc=n(input.dc);if(!valid(dc,0,10000000.0))return fail("Enter a valid value between 0 and 10000000.0: Other battery-side DC energy per day (Wh)");
  const idle=n(input.idle);if(!valid(idle,0,1000))return fail("Enter a valid value between 0 and 1000: Additional battery-side idle draw (W)");
  const idleHours=n(input.idleHours);if(!valid(idleHours,0,24))return fail("Enter a valid value between 0 and 24: Idle draw hours/day");
  const charge=n(input.charge);if(!valid(charge,0,10000000.0))return fail("Enter a valid value between 0 and 10000000.0: Battery-side recharge received each day (Wh)");
  const days=n(input.days);if(!valid(days,1,60)||!Number.isInteger(days))return fail("Enter a valid value between 1 and 60 (whole number): Trip days");
  const load=(fridge*24*duty/100+ac)/(eff/100)+dc+idle*idleHours,reserveWh=capacity*reserve/100,initial=capacity*start/100,first=Math.max(0,initial-load);
let end=initial,safeDays=0,crossed=false,unserved=0;for(let day=0;day<days;day++){const before=end-load;if(before<reserveWh-1e-9)crossed=true;else if(!crossed)safeDays++;unserved+=Math.max(0,-before);end=Math.min(capacity,Math.max(0,before)+charge);}
const needed=Math.max(0,load-charge);
return {result:{load,first,end,safeDays,needed,status:crossed?'Reserve crossed before a modeled daily recharge':'Entered reserve maintained in daily load-then-charge model',unserved}};
}
