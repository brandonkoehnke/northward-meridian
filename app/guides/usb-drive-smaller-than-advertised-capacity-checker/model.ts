export type Inputs={advertised:string;unit:string;disk:string;target:string;other:string;unallocated:string;free:string;tolerance:string};
export const defaults:Inputs={"advertised": "1", "unit": "tb", "disk": "931.32", "target": "900", "other": "20", "unallocated": "11.32", "free": "500", "tolerance": "1"};
const n=(s:string)=>/^-?(?:\d+(?:\.\d{0,8})?|\.\d{1,8})$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const advertised=n(input.advertised);if(!valid(advertised,0.001,100000))return fail("Enter a valid value between 0.001 and 100000: Advertised capacity (number)");
  const unit=input.unit;if(!["gb", "tb"].includes(unit))return fail("Choose a valid option: Advertised unit");
  const disk=n(input.disk);if(!valid(disk,0.001,100000000.0))return fail("Enter a valid value between 0.001 and 100000000.0: Reported whole physical disk capacity (GiB)");
  const target=n(input.target);if(!valid(target,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Target partition capacity (GiB)");
  const other=n(input.other);if(!valid(other,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: All other partitions total (GiB)");
  const unallocated=n(input.unallocated);if(!valid(unallocated,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Unallocated disk space (GiB)");
  const free=n(input.free);if(!valid(free,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Free space within target partition (GiB)");
  const tolerance=n(input.tolerance);if(!valid(tolerance,0,1000))return fail("Enter a valid value between 0 and 1000: Allowed reporting/rounding discrepancy (GiB)");
  if(free>target||target>disk||target+other+unallocated>disk+tolerance)return fail('Free space must not exceed target partition; entered regions cannot exceed physical disk beyond tolerance.');
const expected=advertised*(unit==='tb'?1e12:1e9)/2**30,difference=expected-disk,partitionGap=disk-target-other-unallocated,occupied=target-free,outside=disk-target;
const status=Math.abs(difference)>tolerance?'Whole-disk discrepancy exceeds entered tolerance; verify units and device':Math.abs(partitionGap)>tolerance?'Partition totals do not reconcile; verify every region':'Reported whole disk and partitions reconcile within entered tolerance';return {result:{expected,difference,partitionGap,occupied,outside,status}};
}
