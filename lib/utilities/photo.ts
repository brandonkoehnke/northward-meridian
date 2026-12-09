import { LIMITS } from "./limits.ts";
import { Diagnostics } from "./diagnostics.ts";
import { UtilityError, type Analysis } from "./types.ts";
export type PhotoOptions = { pixelWidth: number; pixelHeight: number; printWidth: number; printHeight: number;
  unit: "in" | "cm"; mode: "crop" | "border"; targetPpi: number; x: number; y: number };
export const PHOTO_DEFAULTS: PhotoOptions = { pixelWidth: 6000, pixelHeight: 4000, printWidth: 10, printHeight: 8, unit: "in", mode: "crop", targetPpi: 300, x: 50, y: 50 };
export function planPhoto(o: PhotoOptions): Analysis {
  if (!["in","cm"].includes(o.unit) || !["crop","border"].includes(o.mode) ||
    [o.pixelWidth,o.pixelHeight,o.printWidth,o.printHeight,o.targetPpi,o.x,o.y].some(n => !Number.isFinite(n)) ||
    !Number.isInteger(o.pixelWidth) || !Number.isInteger(o.pixelHeight) || o.pixelWidth < 1 || o.pixelHeight < 1 ||
    o.pixelWidth > LIMITS.imageDimension || o.pixelHeight > LIMITS.imageDimension || o.pixelWidth * o.pixelHeight > LIMITS.imagePixels ||
    o.printWidth < 0.001 || o.printHeight < 0.001 || o.printWidth > 1000 || o.printHeight > 1000 || o.targetPpi < 1 || o.targetPpi > 2400 ||
    o.x < 0 || o.x > 100 || o.y < 0 || o.y > 100) throw new UtilityError("BAD_SETTINGS");
  const w = o.printWidth / (o.unit === "cm" ? 2.54 : 1), h = o.printHeight / (o.unit === "cm" ? 2.54 : 1);
  const ppi = o.mode === "crop" ? Math.min(o.pixelWidth/w,o.pixelHeight/h) : Math.max(o.pixelWidth/w,o.pixelHeight/h);
  const cropWidth = o.mode === "crop" ? w * ppi : o.pixelWidth, cropHeight = o.mode === "crop" ? h * ppi : o.pixelHeight;
  const cropX = (o.pixelWidth-cropWidth)*o.x/100, cropY = (o.pixelHeight-cropHeight)*o.y/100;
  const lostPercent = Math.max(0,100*(1-cropWidth*cropHeight/(o.pixelWidth*o.pixelHeight)));
  const imageWidthIn = cropWidth/ppi, imageHeightIn = cropHeight/ppi;
  const d = new Diagnostics();
  if (ppi < o.targetPpi) d.add("PHOTO_BELOW_TARGET", "warning");
  if (lostPercent > 0.001) d.add("PHOTO_CROP", "info");
  if (o.mode === "border") d.add("PHOTO_BORDER", "info");
  return d.result("photo-print", { ppi, targetPpi: o.targetPpi, meetsTarget: ppi >= o.targetPpi, cropWidth, cropHeight, cropX, cropY,
    lostPercent, imageWidthIn, imageHeightIn, borderHorizontalIn: Math.max(0,(w-imageWidthIn)/2), borderVerticalIn: Math.max(0,(h-imageHeightIn)/2),
    maxWidthAtTargetIn: o.pixelWidth/o.targetPpi, maxHeightAtTargetIn: o.pixelHeight/o.targetPpi }, { ...o });
}
