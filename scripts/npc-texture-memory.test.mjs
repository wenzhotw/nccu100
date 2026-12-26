import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as THREE from 'three';

const source = fs.readFileSync(new URL('../src/actors/npc.js',import.meta.url),'utf8');
function harness(document=undefined){
  const allocations=[], draws=[];
  const ctx = new Proxy({},{
    get(target,key){
      if(key==='measureText') return text=>({width:text.length*10});
      if(key==='fillText') return text=>draws.push(String(text));
      return key in target?target[key]:()=>{};
    },
    set(target,key,value){target[key]=value;return true;}
  });
  const canvasTex=(w,h,draw)=>{
    const t=new THREE.Texture();
    const row={w,h,t,redraws:0}; allocations.push(row);
    draw(ctx,w,h); t.redraw=()=>{row.redraws++;draw(ctx,w,h);};
    return t;
  };
  const state={room:null,time:0,driving:false};
  const pos=new THREE.Vector3(), dlg={hidden:true};
  const ctxVM=vm.createContext({
    THREE,canvasTex,document,MOBILE:true,state,pos,dlg,npcTmp:new THREE.Vector3(),
    resolve(){},police:{position:new THREE.Vector3()},groundH:()=>0,lerpA:(a,b,t)=>a+(b-a)*t,PANIC:['驚慌'],
  });
  vm.runInContext(source.slice(source.indexOf('function rrect'),source.indexOf('function makePerson'))+
    '\n'+source.slice(source.indexOf('const NPC_FAR='),source.indexOf('/* 角色：'))+
    '\nglobalThis.api={speech,nameTag,npcFace,npcUpdate,faceTextures,FACE_TEXTURE_LIMIT};',ctxVM);
  const {api}=ctxVM;
  const makeNpc=()=>{
    const P=Object.fromEntries(['hipL','hipR','shL','shR'].map(name=>[name,new THREE.Object3D()]));
    Object.assign(P,{fm:{},fA:{},fB:{},fC:{}});
    return {g:new THREE.Object3D(),rig:new THREE.Object3D(),P,home:{x:0,z:0},state:'idle',
      fear:0,ph:0,blink:3,sayT:3,spot:{},tag:api.nameTag('名牌','#e6c47d'),sp:api.speech()};
  };
  return {api,allocations,draws,makeNpc,pos,dlg,state};
}
test('空白泡泡不配置畫布，第一次發言才建立，每位 NPC 各自保留可變貼圖',()=>{
  const {api,allocations,draws}=harness(),a=api.speech(),b=api.speech();
  assert.equal(a.visible,false);assert.equal(a.material.map,null);
  a.say('');b.say('');assert.equal(allocations.length,0);
  a.material.depthTest=false;a.renderOrder=10;
  a.say('第一句');assert.equal(a.visible,true);assert.equal(a.material.depthTest,false);assert.equal(a.renderOrder,10);
  assert.equal(allocations.length,1);assert.deepEqual([allocations[0].w,allocations[0].h],[720,190]);
  const map=a.material.map;
  a.say('第一句');assert.equal(allocations[0].redraws,0);
  a.say('');assert.equal(a.visible,false);assert.equal(allocations[0].redraws,0,'hide does not expand cleared canvas');
  a.say('第二句');assert.equal(a.material.map,map);assert.equal(allocations[0].redraws,1);
  b.say('第二句');assert.notEqual(a.material.map,b.material.map);assert.equal(allocations.length,2);
  assert.deepEqual(draws,['第一句','第二句','第二句']);
});
test('名牌只在既有距離規則內配置一次，遠近反覆不重建，場景切換不觸發',()=>{
  const {api,makeNpc,pos,allocations,state}=harness(), n=makeNpc();
  for(const d of [50,24,2.6,1]){pos.x=d;api.npcUpdate(n,.01);assert.equal(n.tag.visible,false);}
  assert.equal(allocations.length,0);
  n.room='gym';pos.x=10;api.npcUpdate(n,.01);assert.equal(allocations.length,0);
  state.room='gym';api.npcUpdate(n,.01);assert.equal(n.tag.visible,true);
  assert.equal(allocations.length,1);assert.deepEqual([allocations[0].w,allocations[0].h],[512,112]);
  const map=n.tag.material.map;
  for(let i=0;i<50;i++){
    pos.x=30;api.npcUpdate(n,.01);assert.equal(n.tag.visible,false);
    pos.x=10;api.npcUpdate(n,.01);assert.equal(n.tag.visible,true);assert.equal(n.tag.material.map,map);
  }
  assert.equal(allocations.length,1);
});
test('通報、喊話、驚慌仍走同一套泡泡 API，且不改既有距離規則',()=>{
  const {api,makeNpc,pos,dlg,allocations,draws}=harness(),n=makeNpc();
  n.bubble='活動邀請';pos.x=41;api.npcUpdate(n,.01);assert.equal(allocations.length,0);
  pos.x=39;api.npcUpdate(n,.01);assert.equal(n.sp.visible,true);assert.equal(draws.at(-1),'活動邀請');
  dlg.hidden=false;api.npcUpdate(n,.01);assert.equal(n.sp.visible,false);
  dlg.hidden=true;api.npcUpdate(n,.01);assert.equal(n.sp.visible,true);
  n.bubble=null;n.shout=['喊話'];n.sayT=0;n.si=-1;pos.x=25;api.npcUpdate(n,.01);
  assert.equal(n.sp.visible,true);assert.equal(draws.at(-1),'喊話');
  pos.x=3;api.npcUpdate(n,.01);assert.equal(n.sp.visible,false);
  n.fear=1;n.sayT=0;api.npcUpdate(n,.01);assert.equal(n.sp.visible,true);assert.equal(draws.at(-1),'驚慌');
  assert.equal(allocations.filter(r=>r.w===720).length,1);
});
test('完全相同眉色及表情共享不變貼圖，不同表情或眉色不共享，快取有上限',()=>{
  const {api,allocations}=harness();
  const a=api.npcFace('#112233','open');
  assert.equal(api.npcFace('#112233','open'),a);assert.equal(a.redraw,undefined);
  assert.notEqual(api.npcFace('#112233','closed'),a);
  assert.notEqual(api.npcFace('#332211','open'),a);
  assert.equal(allocations.length,3);
  let disposed=0;a.addEventListener('dispose',()=>disposed++);
  for(let i=0;i<api.FACE_TEXTURE_LIMIT+1;i++) api.npcFace('#'+i.toString(16).padStart(6,'0'),'panic');
  assert.equal(api.faceTextures.size,api.FACE_TEXTURE_LIMIT);
  assert.equal(api.npcFace('#112233','open'),a);assert.equal(disposed,0);
});

test('較晚載入中文字形時重畫目前文字，不因已關閉舊泡泡擴大畫布',async()=>{
  const pending=[];
  const document={fonts:{check:()=>false,load:(font,text)=>new Promise(resolve=>pending.push({font,text,resolve}))}};
  const {api,allocations,draws}=harness(document),a=api.speech(),tag=api.nameTag('新名牌','#112233');
  a.say('舊台詞');a.say('新台詞');tag.ensureTexture();
  assert.deepEqual(pending.map(p=>p.text),['舊台詞','新台詞','新名牌']);
  pending[0].resolve();await Promise.resolve();
  assert.equal(allocations[0].redraws,1,'舊台詞載入完成不覆蓋新台詞');
  a.say('');pending[1].resolve();pending[2].resolve();await Promise.resolve();
  assert.equal(allocations[0].redraws,1,'泡泡已隱藏時不重畫');
  assert.equal(allocations[1].redraws,1,'名牌字形完成後重畫');
  assert.equal(draws.at(-1),'新名牌');
});
