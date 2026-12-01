export type Place = 'unknown' | 'home' | 'managed' | 'forwarder';
export type Confirmation = 'unknown' | 'yes' | 'no';
export type Elapsed = 'unknown' | 'recent' | 'past';
export function agentAdvice(place: Place, confirmation: Confirmation, elapsed: Elapsed, urgent: boolean) {
  const steps: string[] = [];
  if (place === 'managed') steps.push('Ask the mailroom, front desk or building management to check its intake log and pickup instructions.');
  else if (place === 'forwarder') steps.push('Contact the forwarding or receiving service using its official contact channel. Ask whether the package was received and whether another delivery step remains.');
  else if (place === 'home') steps.push('Check with household members and usual protected delivery locations. Do not assume a neighbor or carrier has the package.');
  else steps.push('Confirm the destination address and whether anyone or any service is expected to accept packages there.');
  if (confirmation === 'yes') steps.push('Ask the confirmed recipient or service how to collect the package and when it is available. If the package is still missing, ask them to investigate the handoff.');
  else if (confirmation === 'no') steps.push('Tell USPS that the expected receiving party denies having the parcel. Ask the delivering Post Office to review the recorded delivery location.');
  else steps.push('Check the full USPS tracking details privately; the status alone does not identify who actually has the parcel.');
  if (urgent) steps.push('Contact the delivering Post Office promptly for a time-sensitive item. Also notify the sender if a replacement may be needed.');
  if (elapsed === 'past') steps.push('If still missing, follow USPS delivered-package guidance: submit a service request to the local Post Office for eligible items after more than one postal business day.');
  else if (elapsed === 'recent') steps.push('Follow up with the receiving party now. If still missing after more than one postal business day, use the USPS service-request guidance for eligible items.');
  else steps.push('Check the scan date and time. USPS general delivered-package guidance uses a threshold of more than one postal business day for eligible service requests.');
  steps.push('Keep your tracking details and order records private. Notify the seller or sender before any applicable claim or purchase-protection deadline.');
  return steps;
}
