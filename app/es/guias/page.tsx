import SpanishDirectory from "@/app/components/SpanishDirectory";
import { localizedMetadata } from "@/lib/locale-metadata";

export const metadata = localizedMetadata("/es/guias", "Guías de decisiones en español | Northward Meridian", "Explore guías independientes en español para comparar opciones y tomar decisiones informadas en Estados Unidos.");

export default function SpanishGuidesPage() {
  return <SpanishDirectory />;
}
