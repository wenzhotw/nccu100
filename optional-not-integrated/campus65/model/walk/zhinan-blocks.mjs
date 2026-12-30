// 在本目錄執行 node zhinan-blocks.mjs 重新擷取白模街廓，不把整份門牌與白模放進遊戲。
// 原版街區只在離線讀取店序、色票及辨識特徵，遊戲不匯入另一棟建築，不複製它的定位與碰撞。
import {readFileSync,writeFileSync} from 'node:fs';
import {UNITS} from '../../../../src/world/buildings/zhinan-street/layout.js';
import {SOUTH} from '../../../../src/world/buildings/zhinan-street/south.js';
const read=name=>JSON.parse(readFileSync(new URL('../../mass/'+name+'.json',import.meta.url)));
const {buildings,roads,facades}=read('outer'),base=read('data');
const a=11.52*Math.PI/180,c=Math.cos(a)*base.mpp*.8,s=Math.sin(a)*base.mpp*.8;
const round=v=>+v.toFixed(2);
function xy([u,v]){
 u-=590;v-=485;
 return [round(u*c+v*s),round(v*c-u*s)]
}
const line=roads[0].line.map(xy);
function axis(x){
 const j=line.findIndex(p=>p[0]>=x);
 if(j<1)return -138;
 const [u,v]=line[j-1],[a,b]=line[j];
 return v+(x-u)/(a-u)*(b-v)
}
// 使舊白模北排對齊遊戲已加寬的指南路。東彎以後兩邊漸回原位。
function align(p){
 const [x,z]=xy(p),t=Math.min(1,Math.max(0,(255-x)/44));
 return [x,round(z-10.38*t)]
}
const rear=[];
for(const b of buildings){
 const [x,z]=xy(b.p);
 if(x< -195||x>340||z< -277||b.areaM<25)continue;
 const bend=x>234&&z<axis(x)+22;
 if(!bend&&z>axis(x)-16&&!(x< -101&&z<axis(x)))continue;
 for(const {p,h} of b.parts){
  const hull=p.map(align);
  if(!bend&&x>=-101&&hull.some(([u,v])=>v> -170)&&!['S377','S393'].includes(b.code))continue;
  if(x< -101&&hull.some(([u,v])=>v> -153.5))continue;
  if(bend&&hull.some(([u,v])=>v> -60||u<244&&v> -124))continue;
  rear.push([b.code,round(h*.8),hull])
 }
}
// 跟著白模的門牌定位線選取街面，不為找不到門牌或立面依據的牆增加窗戶。
const ids=new Set(rear.map(([code])=>code));
const faces=facades.filter(f=>ids.has(f.code)).map(f=>[f.code,align(f.left),align(f.right)]);
const corner=base.buildings.find(b=>b.code==='B43').parts[0];
const front=[];
function row(units,left,right,south=false){
 // 同一門牌可有兩個店面。按白模的門牌投影分配面寬，無匹配時用原版相對寬度。
 const refs=units.map(u=>{
  const f=facades.find(v=>v.road==='指南路二段'&&v.no===u.no);
  const w=f?Math.abs(xy(f.left)[0]-xy(f.right)[0])/units.filter(v=>v.no===u.no).length:0;
  const source=buildings.find(b=>b.code===f?.code);
  return [Math.max(2.65,Math.min(7.5,w||u.w*.8)),source]
 });
 const sum=refs.reduce((s,[w])=>s+w,0);
 let start=left;
 units.forEach((u,i)=>{
  const [width,b]=refs[i],end=start+(right-left)*width/sum;
  const {no,kind,wall,sign,win,closed,roof,up,v,trim}=u;
  const floors=u.floors||(kind==='campus'?4:1);
  const h=floors===1?3.56:Math.max(floors*2.45,Math.min(floors*3,(b?.height||floors*3.36)*.8));
  front.push({no,kind,left:round(start),right:round(end),south,h:round(h),ref:b?.code,floors,wall,sign,win,closed,roof,up,v,trim});
  start=end
 })
}
const group=(a,b)=>UNITS.filter(u=>parseInt(u.no)>=a&&parseInt(u.no)<=b);
row(group(47,65),-95.9,-64.12);
row(group(67,75),-64.12,-42.3);
row(group(79,89),-37.7,-5);
row(group(97,105),-5,17);
row(group(107,109),26.6,44.5);
row(group(115,117),59.7,87.7);
row(group(123,145),98.3,141.6);
row(group(149,165),147.4,177.9);
row(SOUTH.filter(u=>+u.no<=32).reverse(),-114,-57,true);
const south=SOUTH.filter(u=>+u.no>=34).reverse();
south.splice(south.findIndex(u=>u.no==='56'),0,{
 no:'',w:4.4,wall:'#cab9a4',floors:2,win:'plain',roof:'tin',sign:{t:'明池豆花',bg:'#ece0bc',fg:'#6e4933'}
});
row(south,-42,16.5,true);
// 四月街景的店面特徵。沒有清楚字樣的店面保留原色帶，避免用虛構招牌補滿。
const unit=no=>front.find(u=>u.no===no);
for(const no of ['34','69','107']){
 const u=unit(no);delete u.sign;delete u.v
}
unit('69').closed=true;
unit('60').sign.t='拉麵';delete unit('60').v;
unit('67').sign.bg='#303335';
unit('67').v={...unit('67').sign,bg:'#b3352e'};
unit('65').v={t:'得正',bg:'#21576d',fg:'#ffffff'};
unit('101').sign={...unit('149').sign};
unit('115').sign.t='政大郵局';
unit('117').win='strip';
for(const [code,left,right,floors] of [['S519',177.9,181.95,4],['S528',184.32,195.6,5],['S528',195.6,206.48,5]]){
 const b=buildings.find(t=>t.code===code);
 front.push({ref:code,left,right,h:round(b.height*.8),floors,wall:'#c7bdae',win:'balcony'})
}
const lanes=[1,4,5,6,9,10,11,12,13,15,16,17,21,22].map(i=>[roads[i].name,round(roads[i].width*.8),roads[i].line.map(align)]);
writeFileSync(new URL('zhinan.json',import.meta.url),JSON.stringify({front,rear,faces,corner:[round(corner.h*.8),corner.p.map(xy)],lanes,curve:line.slice(33).map(([x,z])=>[x,round(z-8.75*Math.min(1,Math.max(0,(255-x)/44)))])})+'\n');
console.log('沿街單元',front.length,'後排分棟',rear.length,'道路',lanes.length);
