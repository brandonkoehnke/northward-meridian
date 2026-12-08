export const accessOptions = [["none", "No recibí llave ni código"], ["key", "La llave no funciona"], ["code", "El código o acceso electrónico no funciona"], ["unknown", "No sé qué tipo de casillero es"]] as const;
export const buildingOptions = [["unknown", "No sé"], ["yes", "Sí"], ["no", "No"]] as const;
export const timeOptions = [["unknown", "No sé"], ["recent", "No"], ["late", "Sí"]] as const;
export type LockerInputs = { access: typeof accessOptions[number][0]; building: typeof buildingOptions[number][0]; elapsed: typeof timeOptions[number][0] };
export const lockerDefaults: LockerInputs = { access: "none", building: "unknown", elapsed: "unknown" };
export function lockerDecision(input: LockerInputs) {
  const access = input.access === "key" ? "Compruebe el número de la etiqueta de la llave y el casillero correspondiente. No fuerce la cerradura." : input.access === "code" ? "Revise el aviso y las instrucciones del proveedor del casillero. No comparta códigos de acceso." : "Revise su buzón individual y los avisos de entrega; busque la llave del casillero que le corresponde.";
  const building = input.building === "yes" ? "Consulte con la administración o la sala de correo del edificio." : "Pregunte a las personas de su hogar y revise los lugares seguros de entrega. Si hay administración, consulte si gestiona el casillero.";
  const timing = input.elapsed === "late" ? "Si sigue sin localizar el paquete, presente una solicitud de servicio a su oficina postal local para un envío elegible." : input.elapsed === "recent" ? "Revise de nuevo y confirme si aparece el paquete. Para un envío elegible que sigue sin aparecer, USPS indica presentar una solicitud de servicio cuando ha pasado más de un día hábil postal desde la entrega registrada." : "Confirme la fecha y hora del estado Delivered. La solicitud de servicio por un envío elegible que sigue sin aparecer corresponde cuando ha pasado más de un día hábil postal desde ese registro.";
  const steps = [access, building, timing, "Si no puede abrir el casillero, explique el problema de acceso a quien lo administra o a la oficina postal que hizo la entrega. No espere a que venza un plazo de reclamación del vendedor."];
  const heading = input.elapsed === "late" ? "Solicite ayuda de USPS si el paquete sigue sin aparecer" : input.elapsed === "recent" ? "Revise el acceso y confirme el estado" : "Confirme el tiempo desde la entrega registrada";
  const english = input.access === "key" ? "The parcel locker key does not work." : input.access === "code" ? "The locker access code does not work." : input.access === "none" ? "I did not receive a parcel locker key or access code." : "I am not sure which parcel locker system was used.";
  const summary = `USPS tracking shows my package was delivered to a parcel locker, but I cannot access it. ${english} Please help me confirm the locker location and how to retrieve the package.`;
  return { heading, steps, summary };
}
