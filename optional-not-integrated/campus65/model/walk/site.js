import {zhPassage} from './zh-passage.js';
import {commerce,computer,law} from './adapt.js';
import D from './base.json';
import {miniadmin} from './miniadmin.js';
import {avenue} from './avenue.js';
import {sports} from './sports.js';
import {facades} from './facades.js';
import {roofDetails} from './roof-details.js';
import {eastDetail} from './east-detail.js';
import {westDetail} from './west-detail.js';
import {front} from './admin.js';
import {garden} from './garden.js';
import {hall} from './hall.js';
import {k,bake,finishPaving,hit,xy,chunks,resizeCampus} from './kit.js';
import {buildRoads} from './road-surfaces.js';
import {makePaving} from './road-materials.js';
import {landscape} from './landscape.js';
const {flat,wall,poly,box,cyl,plane,ball,near,tree,paint,text}=k;
const pi=Math.PI,red='#db5b49',blue='#2b5388',milk='#fcf4dd',stone='#d3d2c6',deep='#334352',sage='#739b56';
let seed=3403;
const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646;
function paving(materials){
 flat(0,-.08,0,1250,1250,'#8bbd61');
 flat(0,0,-50,700,420,'#99cd66');
 buildRoads(k,materials)
}
function park(){
 function lamp(x,z){
  wall(x,z,.3,.3);
  cyl(x,.34,z,.125,.19,.64,deep,.012,8);
  cyl(x,2.22,z,.064,.091,3.65,'#3c505f',.012,7);
  cyl(x,4.12,z,.27,.18,.35,milk,.011,9);
  cyl(x,4.33,z,.1,.345,.13,deep,.013,10);
  near(55,()=>{cyl(x,3.91,z,.17,.14,.076,'#d99d59',.01,9);ball(x,4.42,z,.071,.095,.071,deep)})
 }
 function bed(x,z,h,dir=0){
   const u=dir?1.75:3.88,d=dir?3.88:1.75;
   box(x,.14,z,u,.31,d,'#cfc9b7',.019,.082);
   box(x,.305,z,u-.19,.042,d-.19,'#836346');
   if(h)tree(x,z,h,.28);
   wall(x,z,u,d);
   near(80,()=>{for(let i=0;i<10;i++){
    let a=pi*i/5,xx=x+Math.cos(a)*u*.364,zz=z+Math.sin(a)*d*.345;
    ball(xx,.46+rand()*.16,zz,.47,.26+rand()*.11,.45,['#7cb733','#459453','#a3ca4d'][i%3]);
    if(i%2===1)ball(xx,.83,zz,.109,.111,.12,['#f5aa56','#f58172','#f5d499'][i%3])
   }})
 }
 function bench(x,z){
  wall(x,z,2.2,.61);
  for(let s of [-1,1])box(x+s*.81,.24,z,.17,.47,.48,deep,.012,.04);
  for(let i=-1;i<=1;i++)box(x,.48,z+i*.18,2.31,.105,.158,'#bc7c48',.012,.025);
  for(let i=0;i<2;i++)box(x,.74+i*.2,z+.24,2.31,.15,.076,'#c48750',.009,.019)
 }
 for(let x of [-19,-12,12,25,36,62,72,87,91.25,130,136])bed(x,x>=87?-52.39:-51.22,.93+rand()*.47);
 for(let x of [-20,21,30,37,63,76,87,128,138])bed(x,-34.8,1.02+rand()*.38);
 for(let x of [-21,33,66,81,93,122,137])lamp(x,-37.56);
 for(let x of [25,34.5,66.6,82,93,121])bench(x,-35.65);
 for(let s of [-1,1]){
  for(let i=0;i<23;i++){
   let x=-44+8.2*i,z=-103.1+s*4.45;if(Math.abs(x-49.8)<10||(x>118&&x<135)||(s<0&&Math.abs(x-88)<4))continue;
   if(!hit(x,z,1.3)){
    const size=.89+rand()*.32;
    // 讓出研究大樓入口與樂活館柱廊的視線，樹穴避開兩條橫向通道。
    if(s>0?Math.abs(x-88)<4||Math.abs(x-9.3)<5:x<32.1)continue;
    tree(x,z,size)
   }
  }
  for(let z of [-57,-66,-75,-87,-96,-114,-124]){
   if(!hit(-50+s*4,z,1.1)){const size=1+rand()*.33;if(s<0||z>-110)tree(-50+s*4,z,size)}
  }
  for(let x=-153;x<-30;x+=11){
   let z=-44+s*5.4;if(Math.abs(x+109)>4&&Math.abs(x+81)>4&&Math.abs(x+35)>4&&Math.abs(x+50)>4&&!hit(x,z,.6)){
    const size=1.18+rand()*.4;
    // 大仁樓大階梯橫跨兩側行樹的中央軸線。
    if(Math.abs(x+140.85)>5.35)tree(x,z,size)
   }
  }
 }
 // 麥側門。
 for(let s of [-1,1]){
  let x=-50.22+s*3.13;
  box(x,1.31,-131.8,.69,2.62,.8,'#c9b399',.033,.072);
  box(x,2.65,-131.8,.84,.16,.92,milk,.018,.043);
  box(x,1.74,-132.23,.425,.71,.07,blue,.01,.028);
  plane(x,1.74,-132.27,.387,.34,text('政大',null,milk,128,64),pi);
  wall(x,-131.8,.74,.85);
  for(let i=0;i<12;i++)box(x+s*.3,.9,-131+i*.19,.053,1.68,.064,deep);
  for(let y of [.38,1.55])box(x+s*.3,y,-129.96,.075,.072,2.3,deep);
  wall(x+s*.3,-129.95,.14,2.3)
 }
 for(let i=0;i<7;i++){
  let x=-52.5+.761*i;
  if(i>1&&i<5)continue;
  cyl(x,.39,-132.7,.071,.09,.73,deep,.009,8);
  cyl(x,.623,-132.7,.077,.083,.081,'#ffe28b')
 }
 for(let [x,z,str] of [[-21,-48,'行政大樓'],[42.4,-39,'四維堂'],[78,-38,'中正圖書館'],[-45.9,-105,'八德道']]){
  let y=2;
  box(x,1.1,z,.105,2.2,.11,deep,.008);
  box(x,y,z,1.67,.408,.1,'#215b59',.016,.042);
  plane(x,y,z-.057,1.5,.364,text(str,null,milk,384,80),pi);
  plane(x,y,z+.057,1.5,.364,text(str,null,milk,384,80),0)
 }
}

const group=(...ids)=>D.buildings.filter(b=>ids.includes(+b.code.slice(1)));
export const regions=[];
function section(label,fn){
 const start=chunks.length;k.zone(label);fn();bake();regions.push([label,start,chunks.length])
}
export function build(){
 section('行政大樓',()=>{miniadmin(k,65);front(k,65);garden(k,65)});
 section('四維堂與中圖',()=>hall(k));
 section('正門與校園大道',()=>avenue(k));
 section('商院、電算與法學院',()=>{commerce(k);computer(k);law(k)});
 section('綜合院館穿堂',()=>zhPassage(k));
 section('校舍',()=>{
  facades(k,group(3,5,8,9,10,11,13,15,16,17,18,19,20,21,22,23,24,25,27,28,38,39,40,41,42,44,45,46,47));
  roofDetails(k,D.buildings);
 });
 section('羅馬廣場與運動區',()=>sports(k,group(6,12,26,29,30,31,32,33,35)));
 const materials=makePaving(k);
 section('四維道與八德道',()=>{paving(materials);park()});
 section('東側校舍',()=>eastDetail(k,D));
 section('西側校舍',()=>westDetail(k,D));
 section('環校道路與醉夢溪',()=>landscape(k,D,hit,materials));
 section('道路與人行鋪面',finishPaving);
 resizeCampus(65);
}
