import { Group, MathUtils as M, SphereGeometry, TorusGeometry } from 'three';
import { camera } from '../../../core/engine.js';
import { late } from '../../../core/late.js';
import { state } from '../../../core/state.js';
import { dlg, openDialog } from '../../../ui/dialog.js';
import { BOX, SPH, block } from '../../../render/kit.js';
import { createHumanoid } from '../../../actors/humanoid-factory.js';
import { npcHumanoidProfile } from '../../../actors/humanoid-profiles.js';
import { outlineU, part } from '../../../actors/player.js';
import { BODIES } from '../../../actors/toy/actor.js';
import { TOY_ENABLED, installToyNpc } from '../../../actors/toy/index.js';
import { toyLib } from '../../../actors/toy/parts.js';

const installed=new WeakMap();

// 主迴圈負責距離排序、交談按鈕和公仔動畫。房間建好時 state.room 仍是上一個場景。
export function installReaders(scene) {
  if(installed.has(scene)) return installed.get(scene);
  const {librarian,entranceReader,sofaReader,highReader,update}=createLibraryReaders(scene,'library');
  late.spots.push(librarian.spot,entranceReader.spot,sofaReader.spot,highReader.spot);
  installed.set(scene,update);
  return update;
}

// 獨立預覽也使用相同座位、台詞與姿勢，但不在正式遊戲登記互動點。
export function createLibraryReaders(scene,room) {
  const figures=[];
  function figure(index,x,z,yaw,seat) {
    const actor=addFigure(room,index,x,z,yaw,seat);
    scene.add(actor.g);
    figures.push(actor);
    return actor;
  }
  function speaker(id,actor,name,lines,canTalk) {
    const {x,z}=actor.position;
    const spot={id:'library-'+id,room,x,z,r:2.4,label:'交談',actor,
      ok:(pos=late.pos)=>state.room===room&&!state.driving&&!state.holdPang&&
        actor.g.visible&&actor.ready()&&(!canTalk||canTalk(pos)),
      fn:()=>openDialog(name,lines)};
    return {name,lines,actor,spot};
  }
  const librarian=speaker('librarian',figure(0,17.02,15.05,-Math.PI/2),'流通館員',[
    '中正圖書館當年蓋好時，是全台灣最大的大學圖書館喔！',
  ]);
  const entranceReader=speaker('entrance-reader',figure(1,-2.35,12.05,Math.PI/2,{seatY:.38,deskY:.69}),'門口看書的同學',[
    '從人文歷史跨越到資訊科技，政大很多這種人吧？現在是跨域的時代。',
  ]);
  const sofaReader=speaker('sofa-reader',figure(2,8.65,1,Math.PI/2,{seatY:.39,halfDepth:.365}),'沙發上的同學',[
    '這本「杜姆降臨還在喝咖啡」的作者寫的書好有趣喔！他還去緬甸出家過，不知道他後來怎麼了？',
  ]);
  const highReader=speaker('high-reader',figure(3,6.535,12.25,Math.PI/2,{seatY:.61,deskY:.93}),'高桌旁的同學',[
    '每每閱讀的時候，真的會感受到，有時候被全天下誤會也沒關係。',
    '只要愛你的人認識真實的你就好。真的別讓世界定義你啊！',
  ],pos=>pos.x<=8); // 不隔著高桌後面的牆從電腦區交談。
  figure(4,3.805,20.457,-1.278,{seatY:.405,deskY:.793});

  function update(dt,pos=late.pos) {
    const focus=dlg.hidden?null:state.talkFocus;
    for(const actor of figures) {
      const {g,book,rest,head,position,yaw}=actor;
      g.visible=camera.position.distanceToSquared(position)<25*25;
      if(book) book.visible=actor.ready();
      // interact() 會複製互動點座標。點開對話才抬頭，關閉後回到原本讀書的姿勢。
      const talking=focus&&focus.x===position.x&&focus.z===position.z;
      if(!talking&&Math.abs(head.rotation.x-rest.x)+Math.abs(head.rotation.y-rest.y)<.001) continue;
      let turn=rest.y;
      if(talking) {
        const a=Math.atan2(pos.x-position.x,pos.z-position.z)-yaw;
        const limit=actor===highReader.actor?1.12:.82;
        turn=M.clamp(Math.atan2(Math.sin(a),Math.cos(a)),-limit,limit);
      }
      head.rotation.y=M.damp(head.rotation.y,turn,7,dt);
      head.rotation.x=M.damp(head.rotation.x,talking?-.08:rest.x,7,dt);
    }
  }
  return {librarian,entranceReader,sofaReader,highReader,update};
}

// 在舊角色模式或公仔零件還沒載入時，用原版 NPC 的身體與支點。公仔接手後自動隱藏。
function originalBody(look,sitting) {
  const {root:g,body:rig,joints:P,limbParts}=createHumanoid(npcHumanoidProfile({...look,scale:1}),{part,outlineU,BOX,SPH});
  part(new SphereGeometry(.296,20,10,0,Math.PI*2,0,Math.PI*.39),look.cap||look.hair,0,.012,-.006,P.head).scale.set(1.05,.97,1);
  if(look.cap) {
    block(0,.105,.235,.34,.027,.172,'#14171f',.006,P.head);
    block(0,.162,.244,.073,.055,.012,'#e8c547',0,P.head);
  }
  if(look.hairStyle==='long') part(SPH,look.hair,0,-.163,-.149,P.head).scale.set(.27,.34,.148);
  part(SPH,'#9a5145',0,-.127,.253,P.head).scale.set(.031,.009,.011);
  const lens=look.glasses&&new TorusGeometry(.056,.009,6,18);
  if(lens) block(0,-.04,.282,.048,.011,.01,look.glasses,0,P.head);
  for(const s of [-1,1]) {
    part(SPH,'#352b33',s*.077,-.039,.269,P.head).scale.set(.014,.024,.012);
    if(lens) part(lens,look.glasses,s*.078,-.045,.275,P.head);
    if(!sitting) continue;
    const {leg,shoe}=limbParts[s<0?'legL':'legR'];
    leg.position.y=-.065;
    leg.scale.y=.72;
    const knee=new Group();
    knee.position.y=-.127; knee.rotation.x=1.22;
    leg.parent.add(knee); knee.add(shoe); shoe.position.y+=.127;
    part(SPH,look.pants,0,-.052,0,knee).scale.set(.058,.093,.058);
  }
  return {g,rig,P};
}

function toyBody() {
  const g=new Group(), rig=new Group();
  g.add(rig);
  const {shoulder:[sx,sy],hip:[hx,hy]}=BODIES.npc;
  const joint=(x,y)=>{
    const part=new Group();
    part.position.set(x,y,0); rig.add(part); return part;
  };
  const P={head:joint(0,.99),shL:joint(-sx,sy),shR:joint(sx,sy),hipL:joint(-hx,hy),hipR:joint(hx,hy)};
  return {g,rig,P};
}

function addFigure(room,index,x,z,yaw,{seatY,deskY,halfDepth}={}) {
  const sitting=seatY!=null, lap=sitting&&deskY==null;
  const {shoulder:[,sy],hip:[,hy],elbow}=BODIES.npc;
  const look=[
    {hairStyle:'bowl',hair:'#3e3036',top:'#2c7b76',buttons:true,glasses:'#603b43',pants:'#414258'},
    {hairStyle:'long',hair:'#603f35',top:'#bd634d',glasses:'#463647',pants:'#414960'},
    {hairStyle:'short',hair:'#322e39',top:'#557aa4',hood:true,pants:'#45445b'},
    {hairStyle:'side',hair:'#774537',top:'#c58b39',pants:'#385165'},
    {hairStyle:'short',cap:'#243755',police:true,top:'#5096be',pants:'#293454',hair:'#373341',tie:'#283b5a',pin:true},
  ][index];
  look.like='library-preview-'+index; // 保留預覽版由編號挑選的髮型、表情和衣服。
  const original=!TOY_ENABLED||!toyLib();
  const {g,rig,P}=original?originalBody(look,sitting):toyBody();
  const guard=index===4;
  g.name=guard?'入口保全':sitting?'閱覽學生 '+index:'流通館員';
  g.position.set(x,sitting?0:.164,z); g.rotation.y=yaw;
  let toyPose,book;
  if(sitting) {
    // 局部 +Z 朝前。長椅坐到前緣，讓小腿垂下。圓凳朝桌面靠近十公分。
    const hipZ=lap?halfDepth-.067:.10;
    rig.position.set(0,seatY+.062-hy,hipZ);
    P.hipL.rotation.x=P.hipR.rotation.x=-1.506;
    P.head.rotation.set(guard?.025:.29,guard?.11:.04*(index-2),.022*(index%2?1:-1));
    const shoulder=guard?-1.418:lap?-.89:-1.33;
    P.shL.rotation.x=P.shR.rotation.x=shoulder;
    const elbowY=rig.position.y+sy+elbow*Math.cos(shoulder);
    const handY=(deskY??seatY+.21)+(guard?.012:.07);
    const bend=-Math.acos(M.clamp((elbowY-handY)/.152,-1,1))-shoulder;
    toyPose={knee:1.22,arms:[[bend,.36],[bend,-.36]]};
    if(!guard) {
      book=new Group();
      book.visible=original;
      book.position.set(0,lap?seatY+.26:deskY+.005,hipZ+.266);
      book.rotation.x=lap?-.46:0; g.add(book);
      block(0,0,0,.347,.01,.208,index%2?'#31596b':'#a74b38',.003,book);
      for(const s of [-1,1]) {
        block(s*.082,.011,0,.161,.013,.196,'#fff2d8',0,book).rotation.z=-s*.043;
        block(s*.08,.019,.055,.096,.003,.014,'#638692',0,book);
      }
    }
  } else {
    P.head.rotation.z=.04;
    P.shL.rotation.set(-.22,0,-.11); P.shR.rotation.set(-.22,0,.11);
    toyPose={arms:[[-.45,0],[-.45,0]]};
  }
  const toy=installToyNpc({id:'library-'+index,g,rig,P,room,toyPose},{look,title:guard?'保全':sitting?'學生':'館員學姊'});
  return {g,book,position:g.position,yaw,head:P.head,rest:P.head.rotation.clone(),ready:()=>original||toy.shown};
}
