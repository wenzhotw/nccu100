import * as T from 'three';
import {canvasTex,basic,GRAD} from '../../../../render/kit.js';

export const H=Math.PI/2;

function seeded(s=13){ return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296) }
const paint=(map,opts={})=>new T.MeshToonMaterial({map,gradientMap:GRAD,...opts});
const rect=(g,c,...a)=>{g.fillStyle=c;g.fillRect(...a)};

export const labels=['流通櫃台','現期期刊區','館藏查詢','西文書庫','研討室','網路資源檢索室','新書展示','閱報區','中文書庫','合訂期刊','密集書庫','洗手間','電梯','回一樓','綜合院館圖書分館','自助借書','請勿攜帶飲食入館','出口','參考書區','檢索室','主題書展','上二樓','往地下一樓','閱覽區'];
const english=['CIRCULATION','PERIODICALS','CATALOG','WESTERN BOOKS','SEMINAR ROOM','E-RESOURCES','NEW ARRIVALS','NEWSPAPERS','CHINESE BOOKS','BOUND JOURNALS','COMPACT STACKS','RESTROOMS','ELEVATOR','1F','SOCIAL SCIENCES LIBRARY','SELF CHECK','NO FOOD OR DRINK','EXIT','REFERENCE','COMPUTERS','EXHIBITION','2F','B1','READING AREA'];

// 僅在初次入館時繪製，三層共用同一組材質。
export let carpet,ceiling,windowView,books,ink;
export function prepareTextures(){
  if(ink)return;
  carpet=paint(canvasTex(256,256,g=>{
    const rnd=seeded();
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      g.save();g.translate(32+64*i,32+64*j);if((i+j)%2)g.rotate(H);
      rect(g,['#647682','#728492','#697e8c','#627680'][(i*5+j*3+i*j)%4],-32,-32,64,64);
      for(let l=0;l<22;l++)rect(g,rnd()>.5?'#5f718929':'#e4e6dd1d',-32,-32+Math.floor(rnd()*62),64,rnd()*2);
      if(rnd()<.68)rect(g,'#639ace77',-32,-22+Math.floor(rnd()*42),64,4);
      g.restore();
    }
  },[1,1]));
  ceiling=basic({map:canvasTex(512,256,g=>{
    rect(g,'#a6a49c',0,0,512,256);
    for(let x=0;x<8;x++)for(let y=0;y<4;y++)rect(g,['#dcd9cf','#d8d6ce','#dfdcd3'][(x+y*2)%3],x*64+1,y*64+1,63,63);
    for(let x of [0,256]){
      rect(g,'#bebcb5',x+1,66,254,60);
      for(let t=0;t<3;t++)rect(g,'#fffcf2',x+4,68+t*19,248,17);
      for(let t=0;t<9;t++)rect(g,'#e9e7dd',x+t*31+3,68,1,56);
    }
    for(let i=0;i<7;i++){let s=54-i*6;rect(g,i%2?'#dedcd3':'#a4a5a0',416-s/2,224-s/2,s,s)}
  },[1,1])});
  windowView=basic({map:canvasTex(512,256,g=>{
    let rnd=seeded(31);rect(g,'#b9e3f3',0,0,512,256);rect(g,'#b9cead',0,120,512,136);
    rect(g,'#dddbc8',0,187,512,29);rect(g,'#e8d1b6',0,222,512,34);
    for(let i=0;i<12;i++){
      let x=i*50-12,h=34+105*rnd();
      rect(g,'#88755c',x-4,h,9,215-h);
      for(let k=0;k<14;k++){
        let xx=x+(rnd()-.5)*97,y=h+(rnd()-.5)*89;
        g.fillStyle=['#6fa370','#99bf65','#c7d878','#9dcb78','#82b972'][k%5];
        g.beginPath();g.arc(xx,y,14+20*rnd(),0,Math.PI*2);g.fill();
      }
    }
    rect(g,'#fffdf12f',0,0,512,256);rect(g,'#fffffc32',0,0,512,72);
  },[1,1])});
  books=paint(canvasTex(1024,512,g=>{
    let rnd=seeded(74);
    const colors=['#f3dcae','#56899b','#f5f0df','#a25b48','#db9659','#6c8675','#a64951','#334963','#eec366','#bcbd9c','#e9b2a2','#d9e1de','#8a6559','#467575'];
    for(let k=0;k<4;k++){
      let y=k*128;
      rect(g,k===3?'#b98252':'#493a3a',0,y,1024,128);
      if(k===3){
        for(let x=8;x<994;x+=86){
          if(rnd()<.13)continue;
          let c=colors[Math.floor(14*rnd())];rect(g,c,x,y+14,72,98);
          rect(g,'#fcf3da',x+5,y+19,62,18);rect(g,'#334255',x+11,y+23,49,4);rect(g,'#b2825b',x+12,y+31,28,2);
          g.fillStyle=colors[Math.floor(14*rnd())];g.beginPath();g.arc(x+36,y+72,24,0,2*Math.PI);g.fill();
          rect(g,'#fdedda',x+14,y+97,42,3);
        }
      }else{
        let x=0;
        while(x<1024){
          let w=Math.floor(9+rnd()*15),h=Math.floor(83+rnd()*29),c=colors[Math.floor(14*rnd())];
          if(k===2){w=19;h=109;c=['#7c968b','#3a6673','#99574c','#36546d'][Math.floor(x/256)]}
          let top=y+114-h;
          rect(g,c,x,top,w-1,h);rect(g,'#fff5cc69',x+1,top+4,w-3,2);
          rect(g,'#fff5cc',x+1,y+93,w-3,15);rect(g,'#4e536b',x+2,y+101,w-5,2);
          for(let l=0;l<6;l++)rect(g,x%2?'#33384977':'#f7efe1a5',x+w/2-2,top+12+l*6,4,4);
          x+=w;
        }
      }
      rect(g,'#724b33',0,y+113,1024,15); rect(g,'#dba56b',0,y+113,1024,11);
      for(let x=1;x<1024;x+=341){rect(g,'#cb935d',x,y,9,128);rect(g,'#f8efc5',x+48,y+114,68,8)}
    }
  },[1,1]));
  ink=basic({alphaTest:.38,map:canvasTex(1024,512,g=>{
    g.textAlign='center';g.textBaseline='middle';
    labels.forEach((l,i)=>{
      let x=i%4*256,y=Math.floor(i/4)*60;
      const white=i===16||i===14;
      rect(g,white?'#fff3d7':'#215854',x,y,256,60);
      g.fillStyle=white?'#39334a':'#fffbe9';g.font='900 32px "Noto Sans TC",sans-serif';
      g.fillText(l,x+128,y+21,242);g.font='700 13px Arial,sans-serif';g.fillText(english[i],x+128,y+47,241)
    });
    g.fillStyle='#574a44';g.font='900 88px Arial,sans-serif';g.fillText('NCCU',165,401,300);
    for(let y of [436,449]){g.beginPath();g.moveTo(8,y);g.lineTo(140,y);g.lineTo(165,y+10);g.lineTo(190,y);g.lineTo(320,y);g.lineWidth=6;g.strokeStyle='#574a44';g.stroke()}
    g.font='700 33px Arial,sans-serif';g.fillText('L I B R A R I E S',165,485);
    g.fillStyle='#2a2c3b';g.font='700 74px Georgia,serif';g.fillText('1F',401,411);
    rect(g,'#2a2c3b',337,375,6,133);
    for(let x of [338,369]) {rect(g,'#2a2c3b',x-8,371,17,18);g.beginPath();g.moveTo(x-14,372);g.lineTo(x,361);g.lineTo(x+14,372);g.fill()}
    rect(g,'#2a2c3b',338,389,32,4);
    g.beginPath();g.ellipse(392,489,12,19,-.45,0,7);g.fill();g.beginPath();g.arc(382,472,10,0,7);g.fill();
    g.beginPath();g.moveTo(373,472);g.lineTo(372,458);g.lineTo(382,465);g.lineTo(393,458);g.lineTo(391,474);g.fill();
    g.strokeStyle='#2a2c3b';g.lineWidth=4;g.beginPath();g.moveTo(397,499);g.bezierCurveTo(438,508,400,459,429,471);g.stroke();
    rect(g,'#e4efe6',460,364,228,144);rect(g,'#215854',460,364,228,29);g.font='700 18px Arial,sans-serif';g.fillStyle='#f4f6e9';g.fillText('NCCU  LIBRARIES',574,380);
    rect(g,'#fffdfa',478,423,192,21);rect(g,'#4a827f',638,423,32,21);
    for(let i=0;i<4;i++){rect(g,'#81b9a5',478+i*48,461,41,26);rect(g,'#e9f7e8',482+i*48,469,33,3)}
    for(let i=0;i<4;i++){
      let x=694+i*82;
      rect(g,'#fbf1cd',x,363,78,146);rect(g,['#5e9caa','#539268','#db9358','#79586b'][i],x+3,366,72,39);
      g.fillStyle='#fff7ed';g.font='bold 26px Arial,sans-serif';g.fillText(['A','B','C','D'][i]+'0'+(i+1),x+39,387);
      for(let j=0;j<9;j++)rect(g,'#927f72',x+9,416+j*9,55-j%3*4,3);
    }
  })});
}
export const uv=(x,y,w,h)=>[(x+1)/1024,1-(y+h-1)/512,(x+w-1)/1024,1-(y+1)/512];
export const labelUV=l=>{let i=labels.indexOf(l);if(i<0) throw Error(l);return uv(i%4*256,Math.floor(i/4)*60,256,60)};

export class Surfaces{
  store=new Map()
  tri(mat,points,coords){
    if(!this.store.has(mat))this.store.set(mat,{pos:[],tex:[]});
    let {pos,tex}=this.store.get(mat);
    for(let i=0;i<3;i++){pos.push(...points[i]);tex.push(...coords[i])}
  }
  face(mat,p,[a,b,c,d]=[0,0,1,1]){
    this.tri(mat,[p[0],p[1],p[2]],[[a,b],[c,b],[c,d]]);
    this.tri(mat,[p[0],p[2],p[3]],[[a,b],[c,d],[a,d]]);
  }
  panel(mat,x,y,z,yaw,w,h,coords){
    let u=Math.cos(yaw)*w/2,v=-Math.sin(yaw)*w/2;
    this.face(mat,[[x-u,y-h/2,z-v],[x+u,y-h/2,z+v],[x+u,y+h/2,z+v],[x-u,y+h/2,z-v]],coords)
  }
  finish(group){
    for(let [mat,{pos,tex}] of this.store){
      let geom=new T.BufferGeometry();
      geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
      geom.computeVertexNormals();group.add(new T.Mesh(geom,mat));
    }
    this.store.clear();
  }
}
