export type Inputs = { mode: string; cable: string; other: string };
export const defaults: Inputs = {"mode": "missing", "cable": "unknown", "other": "unknown"};
export function evaluate(i: Inputs): {title:string;steps:string[];message:string} {
  const message="Do not delete originals or install unverified drivers while troubleshooting.";
  if(i.mode==="working")return {title:"USB data connection is working",steps:["If a specific file fails, inspect the error, permissions, file size and destination free space."],message};
  if(i.mode==="locked"||i.mode==="charge")return {title:"Unlock and select File transfer",steps:["Unlock the Android device.","Open its USB notification and select File transfer if supported.","Check whether Windows now displays the phone."],message};
  if(i.cable!=="yes")return {title:"Test a known data-capable USB cable",steps:["Use a trusted cable that transfers data with a compatible device.","Connect directly to a computer port and unlock the phone.","Check the USB notification again."],message};
  if(i.other==="yes")return {title:"Investigate the original computer connection",steps:["The phone transfers files on another computer, so focus on the original host, port and supported Windows settings.","Try another direct port and consult manufacturer support."],message};
  if(i.other==="no")return {title:"Investigate the phone or shared connection",steps:["Check supported phone USB settings and restart both devices.","Consult the phone manufacturer; the evidence does not identify a specific failed component."],message};
  return {title:"Compare with another trusted computer",steps:["Test this phone and known data cable with a second trusted computer.","Try a known-working device on the original computer.","Use the observations to narrow the cause."],message};
}
