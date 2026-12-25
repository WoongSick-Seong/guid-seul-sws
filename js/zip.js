/* Tiny offline ZIP writer. STORE (uncompressed); compressed WebP images are already compact. */
(function(g){
 const table=Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
 function crc32(a){let c=0xffffffff;for(let i=0;i<a.length;i++)c=table[(c^a[i])&255]^(c>>>8);return(c^0xffffffff)>>>0;}
 const enc=new TextEncoder();
 function arr(n){const a=new Uint8Array(n),d=new DataView(a.buffer);return {a,u16:(o,v)=>d.setUint16(o,v,true),u32:(o,v)=>d.setUint32(o,v>>>0,true)}}
 function create(files){const local=[],central=[];let offset=0,dirSize=0;
 for(const f of files){const name=enc.encode(f.name.replace(/^\/+/,''));if(name.length>65535)throw Error('Filename too long');const data=typeof f.data==='string'?enc.encode(f.data):f.data;const sum=crc32(data);const d=new Date();const tm=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1),dt=((Math.max(1980,d.getFullYear())-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate();const l=arr(30);l.u32(0,0x04034b50);l.u16(4,20);l.u16(6,0x800);l.u16(10,tm);l.u16(12,dt);l.u32(14,sum);l.u32(18,data.length);l.u32(22,data.length);l.u16(26,name.length);local.push(l.a,name,data);
 const c=arr(46);c.u32(0,0x02014b50);c.u16(4,20);c.u16(6,20);c.u16(8,0x800);c.u16(12,tm);c.u16(14,dt);c.u32(16,sum);c.u32(20,data.length);c.u32(24,data.length);c.u16(28,name.length);c.u32(42,offset);central.push(c.a,name);dirSize+=46+name.length;offset+=30+name.length+data.length;
 }const end=arr(22);end.u32(0,0x06054b50);end.u16(8,files.length);end.u16(10,files.length);end.u32(12,dirSize);end.u32(16,offset);return new Blob([...local,...central,end.a],{type:'application/zip'});}
 function save(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
 g.SeoulZip={create,save,crc32};
})(window);
