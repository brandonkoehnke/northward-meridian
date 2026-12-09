import { LIMITS } from "./limits.ts";
import { Diagnostics } from "./diagnostics.ts";
import { UtilityError, type Analysis } from "./types.ts";
export type Spool={id:string;name:string;material:string;diameter:number;gross:number;tare:number;nominal:number;cost:number;reorder:number};
export type PrintJob={id:string;name:string;spoolId:string;grams:number;copies:number;reservePercent:number};
export type Inventory={schema:"northward-meridian.filament-inventory";version:1;spools:Spool[];jobs:PrintJob[]};
export const INVENTORY_DEFAULTS:Inventory={schema:"northward-meridian.filament-inventory",version:1,
  spools:[{id:"spool-1",name:"PLA spool",material:"PLA",diameter:1.75,gross:750,tare:250,nominal:1000,cost:25,reorder:100}],
  jobs:[{id:"job-1",name:"Planned print",spoolId:"spool-1",grams:120,copies:2,reservePercent:10}]};
const object=(v:unknown):v is Record<string,unknown>=>typeof v==="object"&&v!==null&&!Array.isArray(v);
const label=(v:unknown):v is string=>typeof v==="string"&&v.trim().length>0&&v.length<=80;
const number=(v:unknown,min:number,max:number):v is number=>typeof v==="number"&&Number.isFinite(v)&&v>=min&&v<=max;
export function validateInventory(value:unknown):Inventory {
  if(!object(value)||value.schema!=="northward-meridian.filament-inventory"||value.version!==1||!Array.isArray(value.spools)||!Array.isArray(value.jobs)||
    value.spools.length<1||value.spools.length>LIMITS.inventoryItems||value.jobs.length>LIMITS.inventoryItems)throw new UtilityError("INVENTORY_INVALID");
  const ids=new Set<string>();
  const spools=value.spools.map(s=>{
    if(!object(s)||!label(s.id)||ids.has(s.id)||!label(s.name)||!label(s.material)||!number(s.diameter,0.1,10)||
      !number(s.gross,0,100000)||!number(s.tare,0,100000)||s.gross<s.tare||!number(s.nominal,1,100000)||!number(s.cost,0,100000)||!number(s.reorder,0,100000))throw new UtilityError("INVENTORY_INVALID");
    ids.add(s.id);return {id:s.id,name:s.name,material:s.material,diameter:s.diameter,gross:s.gross,tare:s.tare,nominal:s.nominal,cost:s.cost,reorder:s.reorder};
  });
  const jobIds=new Set<string>();
  const jobs=value.jobs.map(j=>{
    if(!object(j)||!label(j.id)||jobIds.has(j.id)||!label(j.name)||!label(j.spoolId)||!ids.has(j.spoolId)||!number(j.grams,0.001,100000)||
      !number(j.copies,1,10000)||!Number.isInteger(j.copies)||!number(j.reservePercent,0,100))throw new UtilityError("INVENTORY_INVALID");
    jobIds.add(j.id);return {id:j.id,name:j.name,spoolId:j.spoolId,grams:j.grams,copies:j.copies,reservePercent:j.reservePercent};
  });
  return {schema:"northward-meridian.filament-inventory",version:1,spools,jobs};
}
export function importInventory(text:string):Inventory {
  if(new TextEncoder().encode(text).length>LIMITS.inventoryBytes)throw new UtilityError("FILE_TOO_LARGE");
  try{return validateInventory(JSON.parse(text));}catch(e){if(e instanceof UtilityError)throw e;throw new UtilityError("INVENTORY_INVALID");}
}
export function exportInventory(value:Inventory):string{return JSON.stringify(validateInventory(value),null,2)+"\n";}
export type SpoolResult={id:string;name:string;remaining:number;planned:number;afterJobs:number;estimatedCost:number;enough:boolean};
export function planFilament(value:Inventory):Analysis {
  const inventory=validateInventory(value),d=new Diagnostics();
  const spools:SpoolResult[]=inventory.spools.map((s,index)=>{
    const remaining=s.gross-s.tare;
    const planned=inventory.jobs.filter(j=>j.spoolId===s.id).reduce((sum,j)=>sum+j.grams*j.copies*(1+j.reservePercent/100),0);
    const difference=remaining-planned;
    const afterJobs=Math.abs(difference)<=8*Number.EPSILON*Math.max(1,remaining,planned)?0:difference;
    if(afterJobs<0)d.add("FILAMENT_SHORT","error",{row:index+1},{shortfallGrams:-afterJobs});
    else if(afterJobs<s.reorder)d.add("FILAMENT_REORDER","warning",{row:index+1});
    if(remaining>s.nominal)d.add("FILAMENT_OVER_NOMINAL","warning",{row:index+1});
    return {id:s.id,name:s.name,remaining,planned,afterJobs,estimatedCost:planned*s.cost/s.nominal,enough:afterJobs>=0};
  });
  return d.result("filament-planner",{spools:spools.length,jobs:inventory.jobs.length,remainingGrams:spools.reduce((v,s)=>v+s.remaining,0),
    plannedGrams:spools.reduce((v,s)=>v+s.planned,0),estimatedMaterialCost:spools.reduce((v,s)=>v+s.estimatedCost,0),allJobsFit:spools.every(s=>s.enough)},
    {units:"grams",costBasis:"purchase cost / nominal filament mass",reserveIncluded:true},true,{spools,inventory});
}
/** Explicit batch operation. Jobs are cleared to prevent accidental double consumption. */
export function completeJobs(value:Inventory):Inventory {
  const inventory=validateInventory(value);const report=planFilament(inventory);
  if(!report.summary.allJobsFit)throw new UtilityError("FILAMENT_SHORT");
  return {...inventory,spools:inventory.spools.map(s=>({...s,gross:Math.max(s.tare,s.gross-inventory.jobs.filter(j=>j.spoolId===s.id).reduce((sum,j)=>sum+j.grams*j.copies*(1+j.reservePercent/100),0))})),jobs:[]};
}
