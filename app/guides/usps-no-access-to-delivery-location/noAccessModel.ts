export type NoAccessInputs = {
  age: "unknown" | "within" | "over";
  location: "house" | "apartment" | "business" | "other";
  obstruction: "yes" | "no" | "unknown";
  retry: "unknown" | "no" | "yes";
  urgent: boolean;
};

export const noAccessDefaults: NoAccessInputs = {
  age: "unknown", location: "house", obstruction: "no", retry: "unknown", urgent: false,
};

// Applies only while the latest relevant tracking status is No Access.
export function getNoAccessPlan(input: NoAccessInputs) {
  const headline = input.age === "over"
    ? "Submit a USPS service request"
    : input.age === "unknown"
      ? "Check the timestamp of the latest scan"
      : "Monitor the next-business-day retry";
  const steps: string[] = [];
  if (input.age === "over") {
    steps.push("USPS advises using your tracking number to submit a service request to the local Post Office when more than 24 hours have passed since the No Access scan.");
  } else if (input.age === "unknown") {
    steps.push("Find the date and time of the No Access scan in official tracking. If more than 24 hours have passed, submit a service request; otherwise monitor the expected next-business-day attempt.");
  } else {
    steps.push("USPS normally makes another delivery attempt automatically on the next business day. You do not normally need to schedule redelivery for this status.");
  }
  if (input.obstruction === "yes") steps.push("Remove the access obstruction if you can do so safely and lawfully. Keep the delivery point accessible for the next attempt.");
  if (input.obstruction === "unknown") steps.push("Check the route to the mailbox or delivery point, including parked vehicles, animals and temporary restrictions.");
  if (input.obstruction === "no") steps.push("Even if nothing is blocking access now, an earlier or temporary obstruction may have existed. The scan does not identify its exact cause.");
  if (input.location === "apartment") steps.push("Ask building management or the mailroom whether the carrier can enter and whether access instructions or delivery hours have changed.");
  if (input.location === "business") steps.push("Confirm receiving hours, the delivery entrance and any temporary closure with the reception or receiving team.");
  if (input.location === "house") steps.push("Check the mailbox approach, porch access and any gate or animal restrictions.");
  if (input.location === "other") steps.push("Confirm which delivery entrance and access arrangements apply to this address.");
  if (input.retry === "yes") steps.push("If a further attempt also failed, keep a record of the scan times and explain the repeated access issue to USPS. Contact the local Post Office if repeated failures need clarification.");
  if (input.urgent) steps.push("For an urgent item, contact the local Post Office and sender promptly instead of relying on the next attempt. Ask the sender about replacement options if necessary.");
  steps.push("If tracking changes, follow the instructions for the new status. Keep seller and applicable USPS claim deadlines in mind; this checker does not determine eligibility or guarantee delivery.");
  return { headline, steps };
}
