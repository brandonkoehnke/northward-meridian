export type Inputs={people:string;basic:string;main:string;basicFees:string;mainFees:string;basicLoss:string;mainLoss:string;chance:string};
export const defaults:Inputs={"people": "2", "basic": "180", "main": "230", "basicFees": "120", "mainFees": "40", "basicLoss": "300", "mainLoss": "0", "chance": "10"};
const n=(s:string)=>/^-?(?:\d+(?:\.\d{0,8})?|\.\d{1,8})$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const people=n(input.people);if(!valid(people,1,50)||!Number.isInteger(people))return fail("Enter a valid value between 1 and 50 (whole number): Travelers");
  const basic=n(input.basic);if(!valid(basic,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Basic fare per traveler, entire itinerary ($)");
  const main=n(input.main);if(!valid(main,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Main cabin fare per traveler, entire itinerary ($)");
  const basicFees=n(input.basicFees);if(!valid(basicFees,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Basic total bags, seats and other required extras ($)");
  const mainFees=n(input.mainFees);if(!valid(mainFees,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Main total bags, seats and other required extras ($)");
  const basicLoss=n(input.basicLoss);if(!valid(basicLoss,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Additional household loss if plans change under basic ($)");
  const mainLoss=n(input.mainLoss);if(!valid(mainLoss,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Additional household loss if plans change under main ($)");
  const chance=n(input.chance);if(!valid(chance,0,100))return fail("Enter a valid value between 0 and 100: Illustrative chance plans change (%)");
  const basicTotal=people*basic+basicFees,mainTotal=people*main+mainFees,premium=mainTotal-basicTotal;
const basicExpected=basicTotal+basicLoss*chance/100,mainExpected=mainTotal+mainLoss*chance/100;
const diff=basicLoss-mainLoss,root=diff!==0?premium/diff*100:-1,threshold=root>=0&&root<=100?root:'No crossover within 0–100%';
return {result:{basicTotal,mainTotal,premium,basicExpected,mainExpected,threshold,status:Math.abs(basicExpected-mainExpected)<0.005?'Equal modeled costs':basicExpected<mainExpected?'Basic economy':'Main cabin'}};
}
