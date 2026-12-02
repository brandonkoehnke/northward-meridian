// Synthetic directory records: no compressed payload is needed for inventory tests.
export function zipDirectory(entries, zip64 = false) {
  const directory = Buffer.concat(entries.map(({path,size,crc}) => {
    const name = Buffer.from(path); const h = Buffer.alloc(46);
    h.writeUInt32LE(0x02014b50); h.writeUInt16LE(0x800,8);
    h.writeUInt32LE(crc,16); h.writeUInt32LE(size,20); h.writeUInt32LE(size,24); h.writeUInt16LE(name.length,28);
    return Buffer.concat([h,name]);
  }));
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(zip64?65535:entries.length,8); end.writeUInt16LE(zip64?65535:entries.length,10);
  end.writeUInt32LE(zip64?0xffffffff:directory.length,12); end.writeUInt32LE(zip64?0xffffffff:0,16);
  if (!zip64) return Buffer.concat([directory,end]);
  const record = Buffer.alloc(56); record.writeUInt32LE(0x06064b50); record.writeBigUInt64LE(44n,4);
  record.writeBigUInt64LE(BigInt(entries.length),24); record.writeBigUInt64LE(BigInt(entries.length),32); record.writeBigUInt64LE(BigInt(directory.length),40);
  const locator = Buffer.alloc(20); locator.writeUInt32LE(0x07064b50); locator.writeBigUInt64LE(BigInt(directory.length),8); locator.writeUInt32LE(1,16);
  return Buffer.concat([directory,record,locator,end]);
}
export function jpegExif(little = true) {
  const t = Buffer.alloc(64); const u16 = (v,o) => little?t.writeUInt16LE(v,o):t.writeUInt16BE(v,o); const u32 = (v,o) => little?t.writeUInt32LE(v,o):t.writeUInt32BE(v,o);
  u16(little?0x4949:0x4d4d,0); u16(42,2); u32(8,4);
  u16(1,8); u16(0x8769,10); u16(4,12); u32(1,14); u32(26,18);
  u16(1,26); u16(0x9003,28); u16(2,30); u32(20,32); u32(44,36);
  t.write('2018:06:15 12:30:00\0',44,'ascii');
  const header = Buffer.from([255,216,255,225,0,72,69,120,105,102,0,0]);
  return Buffer.concat([header,t,Buffer.from([255,217])]);
}
export const entry = (path,size=3,crc=123) => ({path,size,crc});
export const sidecar = title => JSON.stringify({title,photoTakenTime:{timestamp:'1529065800'}});
export const payload = (name,buffer) => ({name,mimeType:'application/octet-stream',buffer:Buffer.from(buffer)});
