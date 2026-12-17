'use client';
import {Suspense,useEffect,useEffectEvent,useRef,useState} from 'react';
import {usePathname,useSearchParams} from 'next/navigation';
import {publicPresetId,publicPresetLink,type PublicPresetPath} from '@/lib/public-presets';
import {copyToolText} from '@/lib/tool-ux';
type Example={id:string;label:string};
const action='min-h-11 rounded-lg border border-[var(--border)] px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[var(--accent)] break-words';
function Arrival({path,onLoad,examples,es}:{path:PublicPresetPath;onLoad:(id:string)=>void;examples:readonly Example[];es:boolean}){
 const pathname=usePathname(),query=useSearchParams();
 const [message,setMessage]=useState('');
 const last=useRef<string|null>(null);
 const apply=useEffectEvent((search:string)=>{
  const id=publicPresetId(path,search),example=examples.find(p=>p.id===id);
  if(example){onLoad(example.id);setMessage(es?`Ejemplo público cargado: ${example.label}.`:`Public example loaded: ${example.label}.`);}
  else setMessage(search?(es?'Enlace no reconocido. No se aplicó ningún ejemplo.':'Unrecognized link. No public example applied.'):'');
 });
 useEffect(()=>{
  if(pathname!==path)return;
  const raw=window.location.search;
  if(last.current===raw)return;
  const frame=window.requestAnimationFrame(()=>{last.current=raw;apply(raw);});
  return ()=>window.cancelAnimationFrame(frame);
 },[pathname,path,query]);
 return <p role="status" data-nm-public-preset-arrival className="text-sm leading-6">{message}</p>;
}
export default function PublicPresetLinks({path,examples,onLoad,locale='en',loadButtons=false}:{path:PublicPresetPath;examples:readonly Example[];onLoad:(id:string)=>void;locale?:'en'|'es';loadButtons?:boolean}){
 const es=locale==='es';
 const [feedback,setFeedback]=useState<{id:string;ok:boolean}|null>(null);
 const seq=useRef(0);
 async function copy(id:string){
  const url=publicPresetLink(path,id);if(!url)return;
  const token=++seq.current;
  const ok=await copyToolText(url,async value=>{if(!navigator.clipboard)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(value);});
  if(token===seq.current)setFeedback({id,ok});
 }
 return <section aria-label={es?'Compartir ejemplos públicos':'Share public examples'} className="min-w-0 space-y-3 rounded-xl border border-[var(--border)] p-3 sm:p-4" data-nm-public-presets>
  <h3 className="font-semibold">{es?'Compartir ejemplos públicos':'Share public examples'}</h3>
  <p className="text-sm leading-6 text-[var(--muted)]">{es?'Los enlaces cargan cifras de ejemplo fijas, nunca sus datos actuales. Al volver a abrir el enlace se carga el ejemplo.':'Links load fixed public examples, never your current inputs. Reopening the link loads the example again.'}</p>
  <Suspense fallback={null}><Arrival path={path} onLoad={onLoad} examples={examples} es={es}/></Suspense>
  <div className="grid min-w-0 gap-2 sm:grid-cols-2">{examples.filter(p=>publicPresetLink(path,p.id)).map(p=><div className="min-w-0 space-y-1" key={p.id}>
    {loadButtons&&<button type="button" className={`${action} w-full`} onClick={()=>onLoad(p.id)}>{p.label}</button>}
    <button type="button" data-nm-action="share" className={`${action} w-full`} onClick={()=>void copy(p.id)}>{es?'Copiar enlace: ':'Copy link: '}{p.label}</button>
    {feedback?.id===p.id&&<p role="status" className="break-words text-sm">{feedback.ok?(es?'Enlace público copiado.':'Public link copied.'):(es?'No se pudo copiar. Abra el enlace público para copiarlo manualmente.':'Copy failed. Open the public link to copy it manually.')}</p>}
    {feedback?.id===p.id&&!feedback.ok&&<a className="break-all text-sm underline" href={publicPresetLink(path,p.id)!}>{es?'Abrir enlace público':'Open public link'}</a>}
  </div>)}</div>
 </section>;
}
