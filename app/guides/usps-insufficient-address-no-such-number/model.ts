export type Inputs = { status: string; role: string; returned: string };
export const defaults: Inputs = {"status": "address", "role": "recipient", "returned": "no"};
export function evaluate(i: Inputs): {title:string;steps:string[];message:string} {
  const message="Check current tracking on USPS and share identifying details only through official or private channels.";
  if(i.status==="other")return {title:"Follow the latest tracking status",steps:["Use the official guidance for the actual scan."],message};
  if(i.status==="forwarded")return {title:"Monitor the forwarding status",steps:["Forwarding can follow an address change or routing to the wrong Post Office.","Confirm the address and contact USPS if tracking or circumstances warrant it."],message};
  if(i.returned==="yes")return {title:"Coordinate a corrected shipment",steps:["Compare the original label with the complete deliverable address.","Arrange a corrected shipment or other resolution with the sender."],message};
  return i.role==="sender"?{title:"Monitor the return and verify the address",steps:["Confirm the recipient’s complete address.","When the returned parcel arrives, inspect the label before arranging another shipment.","Contact USPS if the return is unresolved."],message}:{title:"Contact the sender about the address exception",steps:["Ask the sender to verify the actual printed label, including any unit number.","USPS describes this status as a return to sender; do not assume it can be reversed.","If urgent, ask USPS about available options promptly and keep seller deadlines in mind."],message};
}
