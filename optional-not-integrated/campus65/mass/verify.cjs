// 僅使用 Node 內建模組。檢查交付資料是否和匯出成品一致。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(__dirname,file));
const data=file=>JSON.parse(read(file));
const core=data('data.json'),outer=data('outer.json');
const {buildings:campus,mpp}=core,{buildings:streets,dorm}=outer;
const count=items=>items.reduce((n,b)=>n+b.parts.length,0);
assert.deepEqual([campus.length,count(campus),count(streets),count(dorm)],[48,232,614,35]);
for(const [name,num] of Object.entries({'校園量體':count(campus),'街廓與歷史量體':count(streets)+count(dorm),'門牌與道路':outer.facades.length+outer.anchors.length+outer.roads.length})){
 const geo=data(name+'.geojson');
 assert.equal(geo.features.length,num,name);
 for(const {geometry:g} of geo.features){
  if(g.type==='Polygon')for(const ring of g.coordinates)assert.deepEqual(ring[0],ring.at(-1),name);
  for(const [x,y] of g.type==='Point'?[g.coordinates]:g.type==='Polygon'?g.coordinates.flat():g.coordinates)
   assert(x>121.5&&x<121.7&&y>24.9&&y<25.1,name);
 }
}
for(const [name,expected] of Object.entries({'圖磚索引':56,'門牌與面寬':outer.anchors.length,'逐棟評估':campus.length,'平面形狀診斷':campus.length,'道路對位':core.roads.length,'街廓與歷史量體':streets.length+dorm.length}))
 assert.equal(read(name+'.csv').toString().trim().split(/\r?\n/).length,expected+1,name);
function glb(file,items){
 const bin=read(file+'.glb');
 assert.equal(bin.toString('ascii',0,4),'glTF');assert.equal(bin.readUInt32LE(4),2);assert.equal(bin.readUInt32LE(8),bin.length);
 const g=JSON.parse(bin.subarray(20,20+bin.readUInt32LE(12)));
 assert(g.buffers.every(b=>!b.uri)&&!g.images?.some(i=>i.uri),file);
 assert.equal(g.scenes[0].extras.unit,'metre');
 const nodes=new Map(g.nodes.map(n=>[n.name,n]));
 for(const b of items)for(const [j,t] of b.parts.entries()){
  const id=b.code+'_'+(b.code.startsWith('B')?t.kind+'_':'')+j;
  const n=nodes.get(id);assert(n,id);
  const a=g.accessors[g.meshes[n.mesh].primitives[0].attributes.POSITION];
  const xs=t.p.map(p=>(p[0]-768)*mpp),zs=t.p.map(p=>(p[1]-512)*mpp);
  for(const side of ['min','max']){
   const bounds=[Math[side](...xs),side==='min'?t.base:t.h,Math[side](...zs)];
   for(let i=0;i<3;i++)assert(Math.abs(a[side][i]+(n.translation?.[i]||0)-bounds[i])<.001,file+' '+id+' '+side);
  }
 }
 console.log(file,count(items),'個分塊外框、上下高程符合來源尺寸');
}
glb('NCCU-Lower',[...campus,...streets,...dorm]);
glb('NCCU-2025',[...campus,...streets]);
glb('District-2025',streets);
glb('Dorm-2022',dorm);
for(const file of ['white','shapes']){
 const page=read('../site/'+file+'.html').toString();
 assert(!/base64,|<script\s+src=|<img\b|\/\*CODE\*\//i.test(page),file+' 須為獨立離線檔');
 const js=page.match(/<script>([\s\S]+)<\/script>/);
 assert(js,file);new vm.Script(js[1]);
 if(file==='shapes')assert.equal(page.match(/<article /g).length,campus.length);
}
console.log('離線頁語法、輪廓數及資料表通過');
