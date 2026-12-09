import { Diagnostics } from "./diagnostics.ts";
import { UtilityError, type Analysis } from "./types.ts";
export type Dimensions = [number, number, number];
export type Box = { name: string; inside: Dimensions; outside: Dimensions; packagingCost: number };
export type ShippingOptions = { item: Dimensions; padding: number; rotations: "all" | "upright" | "none";
  packedWeight: number; divisor: number; roundDimensions: boolean; roundWeight: boolean;
  dimThreshold: number; ratePerPound: number; boxes: Box[] };
export const SHIPPING_DEFAULTS: ShippingOptions = {item:[10,8,4],padding:0.5,rotations:"all",packedWeight:3,divisor:139,
  roundDimensions:true,roundWeight:true,dimThreshold:0,ratePerPound:0,
  boxes:[{name:"Box A",inside:[12,10,6],outside:[12.5,10.5,6.5],packagingCost:1},
    {name:"Box B",inside:[14,12,8],outside:[14.5,12.5,8.5],packagingCost:1.5}]};
export function orientations(d: Dimensions, mode: ShippingOptions["rotations"]): Dimensions[] {
  const [a,b,c]=d;
  const raw: Dimensions[] = mode === "none" ? [[a,b,c]] : mode === "upright" ? [[a,b,c],[b,a,c]] : [[a,b,c],[a,c,b],[b,a,c],[b,c,a],[c,a,b],[c,b,a]];
  return raw.filter((v,i)=>raw.findIndex(w=>w.every((n,k)=>n===v[k]))===i);
}
export type BoxResult = {index:number;name:string;fits:boolean;orientation:Dimensions|null;billableWeight:number;dimWeight:number;externalVolume:number;voidPercent:number;estimatedCost:number};
const lessOrEqual=(a:number,b:number)=>a<=b||a-b<=8*Number.EPSILON*Math.max(1,Math.abs(a),Math.abs(b));
const ceilWeight=(n:number)=>Math.ceil(n-8*Number.EPSILON*Math.max(1,Math.abs(n)));
export function optimizeShipping(o: ShippingOptions): Analysis {
  const validDimensions=(d:Dimensions)=>Array.isArray(d)&&d.length===3&&d.every(v=>Number.isFinite(v)&&v>=0.001&&v<=1000);
  if(!validDimensions(o.item)||!["all","upright","none"].includes(o.rotations)||
    ![o.padding,o.packedWeight,o.divisor,o.dimThreshold,o.ratePerPound].every(Number.isFinite)||o.padding<0||o.padding>100||
    o.packedWeight<0.001||o.packedWeight>10000||o.divisor<0.001||o.divisor>10000||o.dimThreshold<0||o.dimThreshold>1e9||o.ratePerPound<0||o.ratePerPound>10000||
    typeof o.roundDimensions!=="boolean"||typeof o.roundWeight!=="boolean"||!Array.isArray(o.boxes)||o.boxes.length<1||o.boxes.length>50)throw new UtilityError("BAD_SETTINGS");
  const d=new Diagnostics();
  const padded=o.item.map(n=>n+2*o.padding) as Dimensions;
  const rows:BoxResult[]=o.boxes.map((box,index)=>{
    if(typeof box.name!=="string"||box.name.length>80||!validDimensions(box.inside)||!validDimensions(box.outside)||
      box.outside.some((v,k)=>v<box.inside[k])||!Number.isFinite(box.packagingCost)||box.packagingCost<0||box.packagingCost>10000)throw new UtilityError("BAD_BOX");
    const orientation=orientations(padded,o.rotations).find(v=>v.every((n,k)=>lessOrEqual(n,box.inside[k])))??null;
    const externalVolume=box.outside.reduce((v,n)=>v*(o.roundDimensions?Math.ceil(n):n),1);
    const dimWeight=!lessOrEqual(externalVolume,o.dimThreshold)?externalVolume/o.divisor:0;
    const baseWeight=Math.max(o.packedWeight,dimWeight),billableWeight=o.roundWeight?ceilWeight(baseWeight):baseWeight;
    const voidPercent=Math.max(0,100*(1-o.item.reduce((v,n)=>v*n,1)/box.inside.reduce((v,n)=>v*n,1)));
    if(!orientation)d.add("BOX_NO_FIT","warning",{row:index+1});
    return {index,name:box.name,fits:!!orientation,orientation,billableWeight,dimWeight,externalVolume,voidPercent,estimatedCost:billableWeight*o.ratePerPound+box.packagingCost};
  });
  const fitting=rows.filter(r=>r.fits).sort((a,b)=>o.ratePerPound>0?a.estimatedCost-b.estimatedCost||a.billableWeight-b.billableWeight:a.billableWeight-b.billableWeight||a.estimatedCost-b.estimatedCost||a.voidPercent-b.voidPercent);
  if(!fitting.length)d.add("BOX_NONE_FIT","warning");
  d.add("BOX_RULES","info");
  const best=fitting[0];
  return d.result("shipping-box",{candidates:rows.length,feasible:fitting.length,bestBoxNumber:best?best.index+1:null,
    bestBillablePounds:best?.billableWeight??null,bestEstimatedCost:best?.estimatedCost??null},
    {units:"inches / pounds",padding:o.padding,rotations:o.rotations,packedWeight:o.packedWeight,divisor:o.divisor,
      roundDimensions:o.roundDimensions,roundWeight:o.roundWeight,dimThreshold:o.dimThreshold,ratePerPound:o.ratePerPound},true,{boxes:rows,item:o.item});
}
