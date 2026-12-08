export type Inputs={txClock:string;txOver:string;txDiv:string;txTol:string;rxClock:string;rxOver:string;rxDiv:string;rxTol:string;bits:string;slow:string;fast:string};
export const defaults:Inputs={"txClock": "16000000", "txOver": "16", "txDiv": "104", "txTol": "0.5", "rxClock": "16000000", "rxOver": "16", "rxDiv": "104", "rxTol": "0.5", "bits": "9.5", "slow": "2", "fast": "2"};
const n=(s:string)=>/^-?(?:\d+(?:\.\d{0,8})?|\.\d{1,8})$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const txClock=n(input.txClock);if(!valid(txClock,1,10000000000.0))return fail("Enter a valid value between 1 and 10000000000.0: Transmitter UART peripheral clock (Hz)");
  const txOver=n(input.txOver);if(!valid(txOver,1,256))return fail("Enter a valid value between 1 and 256: Transmitter oversampling factor");
  const txDiv=n(input.txDiv);if(!valid(txDiv,0.001,1000000000.0))return fail("Enter a valid value between 0.001 and 1000000000.0: Transmitter effective divisor (not register)");
  const txTol=n(input.txTol);if(!valid(txTol,0,20))return fail("Enter a valid value between 0 and 20: Transmitter clock tolerance (±%)");
  const rxClock=n(input.rxClock);if(!valid(rxClock,1,10000000000.0))return fail("Enter a valid value between 1 and 10000000000.0: Receiver UART peripheral clock (Hz)");
  const rxOver=n(input.rxOver);if(!valid(rxOver,1,256))return fail("Enter a valid value between 1 and 256: Receiver oversampling factor");
  const rxDiv=n(input.rxDiv);if(!valid(rxDiv,0.001,1000000000.0))return fail("Enter a valid value between 0.001 and 1000000000.0: Receiver effective divisor (not register)");
  const rxTol=n(input.rxTol);if(!valid(rxTol,0,20))return fail("Enter a valid value between 0 and 20: Receiver clock tolerance (±%)");
  const bits=n(input.bits);if(!valid(bits,0.5,30))return fail("Enter a valid value between 0.5 and 30: Bit intervals from start to checked sample");
  const slow=n(input.slow);if(!valid(slow,0,50))return fail("Enter a valid value between 0 and 50: Receiver allowed slower transmitter mismatch (%)");
  const fast=n(input.fast);if(!valid(fast,0,50))return fail("Enter a valid value between 0 and 50: Receiver allowed faster transmitter mismatch (%)");
  const tx=txClock/(txOver*txDiv),rx=rxClock/(rxOver*rxDiv),nom=(tx/rx-1)*100;
const low=(tx*(1-txTol/100)/(rx*(1+rxTol/100))-1)*100,high=(tx*(1+txTol/100)/(rx*(1-rxTol/100))-1)*100;
const drift=bits*Math.max(Math.abs(low),Math.abs(high))/100,status=low < -slow-1e-9||high>fast+1e-9?'Outside at least one entered receiver mismatch limit':'Within entered receiver mismatch limits';return {result:{tx,rx,nom,low,high,drift,status}};
}
