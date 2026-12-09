import { validateInventory, type Inventory } from "./filament.ts";
const DB="nm-filament-v1",STORE="inventory";
/** Only called by an explicit Save/Load/Delete action; never opened on page load. */
function database():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{
  const request=indexedDB.open(DB,1); let settled=false;
  request.onupgradeneeded=()=>request.result.createObjectStore(STORE);
  request.onsuccess=()=>{const db=request.result;if(settled){db.close();return;}settled=true;db.onversionchange=()=>db.close();resolve(db);};
  request.onerror=()=>{settled=true;reject(new Error("STORAGE_UNAVAILABLE"));};
  request.onblocked=()=>{settled=true;reject(new Error("STORAGE_BLOCKED"));};
});}
export async function inventoryStore(action:"save"|"load"|"delete",inventory?:Inventory):Promise<Inventory|null>{
  const db=await database();
  try{return await new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,action==="load"?"readonly":"readwrite"),store=tx.objectStore(STORE);
    const request=action==="save"?store.put(validateInventory(inventory),"current"):action==="delete"?store.delete("current"):store.get("current");
    let value:Inventory|null=null;
    request.onsuccess=()=>{try{value=action==="load"&&request.result?validateInventory(request.result):null;}catch{tx.abort();}};
    tx.oncomplete=()=>resolve(value);tx.onerror=()=>reject(new Error("STORAGE_UNAVAILABLE"));tx.onabort=()=>reject(new Error("INVENTORY_INVALID"));
  });}finally{db.close();}
}
