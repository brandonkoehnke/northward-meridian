import SpanishDirectory from "@/app/components/SpanishDirectory";
import { localizedMetadata } from "@/lib/locale-metadata";

export const metadata = localizedMetadata("/es/herramientas", "Herramientas y calculadoras en español | Northward Meridian", "Explore calculadoras gratuitas, revisores de archivos y herramientas de decisiones en español.");

export default function SpanishToolsPage() {
  return <SpanishDirectory tools />;
}
