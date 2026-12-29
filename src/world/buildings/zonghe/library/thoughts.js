import { Vector3, MathUtils } from 'three';

// 小段內心話固定跟著座位。同一名學生在每次靠近時都保留自己的故事。
const lines={
  law:[
    ['好想考上律師……','可是壓力真的好大。'],
    ['律師考試快到了，','民訴還有半本沒念。'],
    ['好不容易寫完申論，','才發現漏了一個爭點。'],
    ['如果這次考上律師，','第一個就打給阿嬤。'],
    ['又把法條背混了……','先深呼吸，再看一次。'],
    ['模考又差兩分。','今年能考上律師嗎？'],
    ['今天先把刑法念完，','明天再煩惱民法。'],
    ['這題去年也錯過。','這次一定要記起來！'],
    ['好想當律師，也好怕','自己撐不到考完。'],
    ['才寫到第二題，','手就開始痠了……'],
    ['下週律師讀書會，','換我帶大家練申論。'],
    ['要是律師二試也能','像在這裡一樣冷靜就好。'],
    ['這頁讀了三次，','腦袋還在想模考成績。'],
    ['等考完律師，','我要睡到自然醒。'],
    ['法條背得出來，','怎麼一寫題目就忘了？'],
    ['好想知道放榜那天，','我會不會笑著回家。'],
    ['下次被問起律師考試，','希望能說「我考上了」！']
  ],
  public:[
    ['準備公職考試好久了，','這次想考回家鄉。'],
    ['高普考倒數中……','先寫完這回考古題。'],
    ['公職考上以後，','希望能分發到台南。'],
    ['行政法再做十題，','就去吃晚餐。'],
    ['這次的高考，','我想報一般行政。'],
    ['考公職的讀書會，','今天輪到我出題。'],
    ['如果普考上榜，','就能搬回家住了。'],
    ['行政學名詞好多，','還是畫張表來記吧。'],
    ['地方特考的考古題，','今天總算寫完一份了。'],
    ['考公職的日子，','還好有室友陪我念。'],
    ['高考報名表……','照片記得上傳了嗎？'],
    ['公職考試前，','想把錯題再做一遍。'],
    ['高普考前最後一週，','可不能再熬夜了。'],
    ['申論一題才幾分鐘，','字要再寫快一點。'],
    ['考完公職那天，','想約大家去貓空。'],
    ['念完這章公共政策，','今天就可以收工了。']
  ],
  film:[
    ['我只是來看影片的，','怎麼旁邊都在念書？'],
    ['再看一集就好。','……剛剛也是這樣說。'],
    ['耳機有接好吧？','這段真的太好笑了。'],
    ['本來只想看預告，','結果整部都快看完了。'],
    ['這集也太精彩了吧，','下課鐘響了都沒聽到。'],
    ['先看完這支旅行影片，','下次換我去拍。'],
    ['這段貓咪跳空的畫面，','我已經重播五次了。'],
    ['先把自動播放關掉，','不然又要看下一集。'],
    ['大家都在拚考試，','只有我在追劇嗎？']
  ],
  diplomacy:[
    ['想考外交官。','英文口試要再練練。'],
    ['外交特考快到了，','今天來複習國際法。'],
    ['以後當了外交官，','第一站會派去哪裡？'],
    ['如果外交官口試','問到這則新聞呢？'],
    ['再讀一篇外電，','試著用英文講一遍。'],
    ['今天的國際關係史，','先整理成時間軸吧。'],
    ['想當外交官的話，','法文得天天開口練。'],
    ['外交特考的讀書會，','明天要模擬記者會。'],
    ['要是能駐外，','真想帶一箱台灣茶。'],
    ['等一下口試練習，','拜託別再一緊張就忘詞。'],
    ['國際公法的筆記，','終於整理到最後一章。'],
    ['外交官的工作，','會跟我想的一樣嗎？'],
    ['報考外交特考之前，','找學姊聊聊駐外生活吧。'],
    ['這篇社論有點難，','先查完生字再翻譯。'],
    ['國際新聞好多……','先挑三則練口說吧。'],
    ['當外交官的夢，','從今天這一頁開始。']
  ],
  abroad:[
    ['留學申請快截止了，','讀書計畫還差一段。'],
    ['如果真的去日本留學，','我會不會很想家？'],
    ['要去英國念碩士了。','先來查宿舍吧！'],
    ['留學的推薦信，','明天去找老師問問。'],
    ['這次托福再多三分，','就能申請那間學校了。'],
    ['好想去巴黎念書，','獎學金拜託讓我上。'],
    ['交換志願第一名，','就填京都吧。'],
    ['要是錄取了，','就能跟姊姊一起留學。'],
    ['出國念書的行李，','一個箱子真的夠嗎？'],
    ['留學面試是半夜兩點，','鬧鐘要多設幾個。'],
    ['宿舍離學校好近，','希望抽得到房間。'],
    ['申請留學的自傳，','這已經是第六版了。'],
    ['雅思口說的搭檔，','等一下會來嗎？'],
    ['交換學校來信了！','好緊張，先喝口水。'],
    ['第一次自己出國，','竟然是去念研究所。'],
    ['留學的機票買好了，','突然好捨不得這裡。'],
    ['出國念書前，','得先學會煮飯才行。']
  ]
};

const focus={
  '1F':{0:'public',3:'law',6:'diplomacy',7:'abroad',43:'film',46:'law',64:'film',80:'film',93:'film'},
  '2F':{5:'film',17:'film',20:'public',25:'film',40:'film',53:'law',56:'abroad'},
  B1:{0:'diplomacy',4:'abroad',7:'abroad',8:'law',11:'public',17:'film'}
};
const topics=['law','public','diplomacy','abroad'];
export function assignThoughts(room){
  const offset={'1F':0,'2F':7,'B1':13}[room.name];
  let cursor=offset;
  const counts={
    '1F':{law:0,public:0,diplomacy:0,abroad:0,film:0},
    '2F':{law:10,public:8,diplomacy:8,abroad:8,film:4},
    B1:{law:16,public:14,diplomacy:12,abroad:14,film:8}
  }[room.name];
  room.b.seats.forEach((s,i)=>{
    if(!s.occupied)return;
    const kind=focus[room.name][i]??topics[cursor++%topics.length];
    const part=counts[kind]++%lines[kind].length;
    s.thought={kind,lines:lines[kind][part]};
  });
}

const worldAnchor=new Vector3(),anchor=new Vector3(),origin=new Vector3(),eyeLocal=new Vector3(),visibleEye=new Vector3();
const clamp=MathUtils.clamp;
const tree={x:-.53,z:-.71,tx:1,tz:0,u:.77,v:.78,lo:0,hi:2.76};
function blocks(box,p,q){
  const {x,z,tx,tz,u,v,lo,hi}=box;
  if(hi<1.38||lo>Math.max(q.y,p.y)||hi<Math.min(q.y,p.y))return false;
  const rx=p.x-x,rz=p.z-z,dx=q.x-p.x,dz=q.z-p.z;
  const a=rx*tx+rz*tz,b=rz*tx-rx*tz;
  if(Math.abs(a)<u+.001&&Math.abs(b)<v+.001)return false;
  const s=1/((dx*tx+dz*tz)||1e-9),t=1/((dz*tx-dx*tz)||1e-9),h=1/((q.y-p.y)||1e-9);
  const xm=(-u-a)*s,xp=(u-a)*s,zm=(-v-b)*t,zp=(v-b)*t,ym=(lo-p.y)*h,yp=(hi-p.y)*h;
  return Math.max(.001,Math.min(xm,xp),Math.min(zm,zp),Math.min(ym,yp))<
    Math.min(.999,Math.max(xm,xp),Math.max(zm,zp),Math.max(ym,yp))
}

// 以人和人之間的地面距離觸發。切換鏡頭、樓層、靠近梯段時不顯示。
// 目前的文字多保留 20 公分，避免在邊界走動時閃爍。
export function nearestThought(room,walker,camera,previous,plane,decorated=true){
  if(!walker||walker.flight!=null||room.name!==walker.floor)return null;
  const {group,b}=room;
  origin.set(walker.x,walker.y+1.23,walker.z);
  group.worldToLocal(origin);group.worldToLocal(eyeLocal.copy(camera.position));
  camera.updateMatrixWorld();
  let choice=null,best=Infinity;
  for(const seat of b.seats){
    if(!seat.thought||!seat.body?.visible)continue;
    const same=previous===seat;
    const gap=Math.hypot(origin.x-seat.x,origin.z-seat.z);
    if(gap>(same?2.07:1.87))continue;
    const depth=seat.kind==='sofa'?.163:.127;
    const point=anchor.set(seat.x+depth*Math.sin(seat.a),seat.seatY+.79,seat.z+depth*Math.cos(seat.a));
    if(b.cameraBoxes.some(box=>blocks(box,point,origin)))continue;
    if(decorated&&room.name==='1F'&&blocks(tree,point,origin))continue;
    if(!seat.full.boundingBox)seat.full.computeBoundingBox();
    point.y=seat.full.boundingBox.max.y-.06;
    visibleEye.copy(eyeLocal);
    if(plane){
      const start=plane.distanceToPoint(camera.position),end=plane.distanceToPoint(group.localToWorld(worldAnchor.copy(anchor)));
      if(start<0&&end>0)visibleEye.lerp(point,-start/(end-start)+.0001);
    }
    if(b.cameraBoxes.some(box=>box.hi>=1.6&&blocks(box,point,visibleEye)))continue;
    if(decorated&&room.name==='1F'&&blocks(tree,point,visibleEye))continue;
    point.y+=.078;group.localToWorld(point);
    if(plane&&plane.distanceToPoint(point)<.07)continue;
    point.project(camera);
    if(point.z>1||point.z< -1||Math.abs(point.x)>.97||point.y<-.65||point.y>.84)continue;
    const score=gap+Math.abs(point.x)*.19-(same?.18:0);
    if(score<best){
      best=score;
      choice={seat,x:(1+point.x)/2,y:(1-point.y)/2};
    }
  }
  return choice
}
