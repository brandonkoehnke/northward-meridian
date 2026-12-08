export const LEGACY_VISIBLE_LIMIT = 259;
export const COMPONENT_SCREEN_LIMIT = 255;
export const pathDefaults = { rootA: "C:\\Users\\Example\\Downloads\\Extracted", rootB: "C:\\Extract", text: "photos/holiday.jpg\nproject/notes.txt\n"+Array(4).fill("a-very-long-folder-name-with-many-project-details").join("/")+"/"+"exported-document-with-details.txt" };
// Screen ordinary drive-letter paths only. Preserve Unicode code units and separators.
function ordinaryRoot(raw: string) {
  const root = raw.replace(/\//g,"\\").replace(/\\+$/, "");
  if (!/^[A-Za-z]:\\[^\\]/.test(root) && !/^[A-Za-z]:$/.test(root)) return null;
  // A bare drive letter is relative unless the original input included the root separator.
  if (/^[A-Za-z]:$/.test(root) && !/^[A-Za-z]:[\\/]$/.test(raw)) return null;
  const parts = root.slice(3).split("\\");
  if (root.length > 2 && parts.some(p=>!validPart(p))) return null;
  return root+"\\";
}
function validPart(part: string) {
  return part.length > 0 && part!=="." && part!==".." && !/[<>:"|?*]/.test(part) && !Array.from(part).some(c=>c.charCodeAt(0)<32) && !/[. ]$/.test(part) && !/^(?:CON|PRN|AUX|NUL|COM[1-9¹²³]|LPT[1-9¹²³])(?:\.|$)/i.test(part);
}
export function parsePaths(text: string) {
  if (text.length > 2_000_000) return null;
  const paths = text.split(/\r?\n/).filter(line=>line.length>0);
  return paths.length && paths.length<=5000 ? paths : null;
}
export function comparePaths(paths: readonly string[], first: string, second: string) {
  const a=ordinaryRoot(first), b=ordinaryRoot(second);
  if (!a || !b) return { error:"Enter ordinary absolute drive-letter folders such as C:\\Extract. UNC, device prefixes and relative roots are not supported." };
  if (!paths.length || paths.length>200000) return { error:"Select a ZIP with file entries or paste 1–5,000 relative file paths." };
  let overA=0, overB=0, component=0, invalid=0, longestA=0, longestB=0;
  const examples: {path:string; a:number; b:number; reason:string}[]=[];
  const rootComponent = [a,b].some(root=>root.slice(3).split("\\").some(p=>p.length>COMPONENT_SCREEN_LIMIT));
  if (rootComponent) return { error:"A destination folder component exceeds 255 UTF-16 code units; shorten it before screening." };
  for (const path of paths) {
    const parts=path.replace(/\\/g,"/").split("/");
    if (parts.some(p=>!validPart(p))) { invalid++; if(examples.length<10) examples.push({path,a:0,b:0,reason:"Unsupported or potentially invalid Windows path"}); continue; }
    const lenA=a.length+path.length, lenB=b.length+path.length;
    const tooLongPart=parts.some(p=>p.length>COMPONENT_SCREEN_LIMIT);
    if (tooLongPart) component++;
    if (lenA>LEGACY_VISIBLE_LIMIT) overA++;
    if (lenB>LEGACY_VISIBLE_LIMIT) overB++;
    longestA=Math.max(longestA,lenA); longestB=Math.max(longestB,lenB);
    if ((tooLongPart || lenA>LEGACY_VISIBLE_LIMIT || lenB>LEGACY_VISIBLE_LIMIT) && examples.length<10) examples.push({path,a:lenA,b:lenB,reason:tooLongPart?"Component exceeds 255 units":"Legacy total path limit"});
  }
  return { result:{ count:paths.length, screened:paths.length-invalid, overA,overB,component,invalid,longestA,longestB,examples } };
}
