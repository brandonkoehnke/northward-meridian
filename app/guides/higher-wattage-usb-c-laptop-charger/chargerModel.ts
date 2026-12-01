export type Evidence = 'unknown' | 'yes' | 'no';
export type ChargerInput = { usbCharging: Evidence; pd: Evidence; profile: Evidence; approved: Evidence; laptopWatts: string; portWatts: string; cableWatts: string };
export function positive(value: string) {
  if (!value.trim()) return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 1 && number <= 500 ? number : null;
}
export function evaluateCharger(input: ChargerInput) {
  const needed=positive(input.laptopWatts), port=positive(input.portWatts), cable=positive(input.cableWatts);
  const ceiling=port!==null&&cable!==null?Math.min(port,cable):null;
  if (input.usbCharging==='no') return { title:'USB-C charging is not supported by this port', guidance:'Use the charging method specified by the laptop manufacturer. Do not adapt a USB-C charger to a barrel connector based on watts alone.', ceiling };
  if (input.pd==='no'||input.profile==='no'||input.approved==='no') return { title:'Compatibility requirement not met', guidance:'Do not treat the wattage rating as approval. Select a manufacturer-supported adapter and cable with the required negotiated power profile.', ceiling };
  if ([input.usbCharging,input.pd,input.profile,input.approved].some(v=>v!=='yes')||needed===null||port===null||cable===null) return { title:'Verify the missing specifications first', guidance:'Check the exact laptop manual, charger output table for the port and sharing configuration, and cable rating. Wattage alone cannot establish compatibility.', ceiling };
  if (ceiling!==null&&ceiling<needed) return { title:'Rated wattage is below the laptop recommendation', guidance:'A supported lower-wattage configuration may charge slowly or fail to maintain the battery under load. Use the manufacturer-recommended capacity for normal operation.', ceiling };
  return { title:'Ratings meet the entered requirements', guidance:'For a supported USB-C Power Delivery configuration, the higher-rated adapter does not force its maximum wattage into the laptop. This is a screening result, not a measured power level or safety certification.', ceiling };
}
