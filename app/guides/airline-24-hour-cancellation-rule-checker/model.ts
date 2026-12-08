export type Inputs = {scope:string; seller:string; path:string; booked:string; depart:string; request:string};
export const defaults:Inputs={"scope": "yes", "seller": "direct", "path": "paid", "booked": "2026-12-08T10:00-05:00", "depart": "2026-12-20T09:00-05:00", "request": "2026-12-09T09:00-05:00"};
const fail=(error:string):{error:string;result?:never}=>({error});
function day(s:string){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||s.slice(0,4)<'1900'||s.slice(0,4)>'2200')return NaN;
  const t=Date.parse(s+'T00:00:00Z');
  return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===s?t/86400000:NaN;
}
function instant(s:string){
  const v=/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(Z|[+-]\d{2}:\d{2})$/.exec(s);
  if(!v||!Number.isFinite(day(v[1]))||Number(v[2])>23||Number(v[3])>59)return NaN;
  if(v[4]!=='Z') {const h=Number(v[4].slice(1,3)),m=Number(v[4].slice(4,6));if(h>14||m>59||(h===14&&m>0))return NaN;}
  return Date.parse(s);
}
export function calculate(input:Inputs){
  if(!['yes','no'].includes(input.scope)||!['direct','agent'].includes(input.seller)||!['paid','hold','unknown'].includes(input.path))return fail('Choose the flight scope, seller and reservation type.');
  const booked=instant(input.booked),depart=instant(input.depart),request=instant(input.request);
  if(![booked,depart,request].every(Number.isFinite)||depart<=booked||request<booked)return fail('Enter valid ISO timestamps with explicit offsets, departure after booking, and request at or after booking.');
  const advance=(depart-booked)/3600000,elapsed=(request-booked)/3600000,deadline=booked+86400000;
  const status=input.scope!=='yes'?'U.S. rule scope not confirmed':input.seller==='agent'?'DOT airline rule does not require third-party agent refund':input.path==='unknown'?'Reservation path unclear; verify airline policy':advance<168?'Booked less than seven days before departure':elapsed>=24?'At or beyond 24-hour boundary; contact airline immediately':input.path==='hold'?'Within modeled hold window; verify quoted-price reservation':'Within modeled direct-paid cancellation window; request promptly';
  return {result:{advance,elapsed,deadline:new Date(deadline).toISOString().slice(0,16)+' UTC',remaining:Math.max(0,24-elapsed),status}};
}
