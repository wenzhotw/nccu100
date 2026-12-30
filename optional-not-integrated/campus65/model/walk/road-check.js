import {Box2,Color,Raycaster,ShapeUtils,Vector2,Vector3} from 'three';
import {chunks,detail,factor,worldX,worldZ} from './kit.js';

// 採用縮放前的白模座標，避開標線、路緣和植栽。
const asphalt='#5b6270';
const samples=[
  // 新增路段包含兩類交界。資訊樓保留草坪，中圖、司令台和井塘的側道須接回柏油。
  ['麥側門斑馬線銜接',-50.11,-139.29,'road:walk'],
  ['麥側門西側店前',-62.44,-136.74,'road:walk'],
  ['麥側門東側店前',-44.27,-136.74,'road:walk'],
  ['集英樓支道南彎',-56.47,-80.72,asphalt],
  ['正門外路口',52.5,-143.92,asphalt],
  ['資訊大樓圓梯',-9.14,-64,'road:walk'],
  ['電算中心橫向通路',-15,-58.9,'road:walk'],
  ['資訊大樓方庭',-16,-69,'#99cd66'],
  ['資訊大樓白塔',-1.58,-70,'road:walk'],
  ['資訊大樓側透水磚',13.54,-68.3,'road:permeable'],
  ['四維堂與中圖側道',68.6,-8,asphalt],
  ['中圖斜車格',75,10,asphalt],
  ['風雩樓側',69.32,27.81,asphalt],
  ['中圖南側彎道',70,44,asphalt],
  ['中圖後方接沿溪',82.6,50.2,asphalt],
  ['行政後場',23,41,asphalt],
  ['司令台旁車格',6.5,37.3,asphalt],
  ['八角亭旁車道',26.8,56.2,asphalt],
  ['四維網球場側',27.4,73,asphalt],
  ['風雨走廊',31.68,74,'road:walk'],
  ['田徑場側接沿溪',27.91,108,asphalt],
  ['環山三道接法學院',158.88,-44.6,asphalt],
  ['法學院草地步道',169.1,-13.56,'road:walk'],
  ['游泳館前斜徑',199,8.32,'road:walk'],
  ['井塘樓西側車道',251.2,-35.8,asphalt],
  ['井塘樓迴車',271.8,-18.6,asphalt],
  ['社資中心後側',285.89,-19.1,asphalt],
  // 空拍範圍外沿用原路網。每棟選一處相接的路面或入口通道，避免後來的補面吃掉支路。
  ['噴水池北側',49.9,-84.4,'road:avenue'],
  ['志希樓前',53.95,-84.4,'road:avenue'],
  ['果夫樓前',45.85,-84.4,'road:avenue'],
  ['商院階梯前主道',112.75,-49.22,'road:plaza'],
  ['商院牌前主道',124.4,-49.22,'road:plaza'],
  ['商院階梯前緣',112.75,-50.49,'road:walk'],
  ['商院牌前緣',124.4,-50.49,'road:walk'],
  ['商院左翼坡道前',98.74,-50.49,'road:walk'],
  ['商院至四維道',112.36,-46.1,'road:plaza'],
  ['逸仙樓',129.32,-103.7,asphalt],
  ['研究大樓',92.72,-102.65,asphalt],
  ['學思樓',123.51,-102.48,asphalt],
  ['玫苑側集英支路',-107.13,-83.4,asphalt],
  ['樂活館',7.15,-102.45,asphalt],
  ['校友中心',30.02,-102.26,asphalt],
  ['大智樓前步道',-141,-73,'road:walk'],
  ['大勇樓前',-124.34,-45.65,asphalt],
  ['集英樓側',-68.95,-102.77,asphalt],
  ['綜院北三角草坪',-75.85,-24.2,'#688e4a'],
  ['綜院南三角草坪',-70.56,-16.9,'#688e4a'],
  ['綜院斜向鋪帶',-76.53,-18.04,'#928d80'],
  ['體育館轉角外環道',-129.29,122.4,asphalt],
  ['健身房車道',-111.04,89.92,asphalt],
  ['健身房椰林人行道',-109.73,99.34,'road:walk'],
  ['綜院連接步道',-75.1,-29.3,'road:walk'],
  ['體育館南側步道',-64,152.7,'road:walk'],
  ['河濱籃球場側道',-154,53.6,'road:walk'],
  ['棒球場入口',-152,118,'road:walk'],
  ['體育館小球場旁',-37.2,140.68,'road:walk'],
  ['渡賢橋北引道',-25.4,171.03,asphalt],
  ['東側門',144.61,-123.66,asphalt],
  ['莊敬內舍西棟',146.68,-89.64,asphalt],
  ['莊敬一舍',176.1,-46.3,asphalt],
  ['莊敬內舍長棟側徑',187,-67.2,'road:walk'],
  ['莊敬內舍東棟側徑',212.8,-53,'road:walk'],
  ['幼兒園前路',214.5,-46.63,asphalt],
  ['莊敬九舍前路',255.43,-46.25,asphalt],
  ['濟賢橋旁平面車道',151.44,12.45,asphalt],
  // 兩處橫切都要從步道進入車道，再回到另一側步道。
  ['八德道西段',-6.7,-106.1,'road:walk'],
  ['八德道西段',-6.7,-104.6,asphalt],
  ['八德道西段',-6.7,-103.85,asphalt],
  ['八德道西段',-6.7,-101.75,asphalt],
  ['八德道西段',-6.7,-99,'road:walk'],
  ['大仁樓前',-134,-48.25,'road:walk'],
  ['大仁樓前',-134,-46.3,asphalt],
  ['大仁樓前',-134,-45.1,asphalt],
  ['大仁樓前',-134,-40.5,'road:walk'],
  ['樂活小舖階梯前',-31.87,-103.29,asphalt],
  ['樂活小舖綠帶旁',-31.87,-100.48,asphalt],
  ['八德西段北黃線',-6.7,-103.215,'#f7c557'],
  ['八德西段南黃線',-6.7,-102.985,'#f7c557'],
  ['文學獎牆穿越區',18.8,-103.5,'road:permeable'],
  ['麥側門穿越區',-46.7,-103.5,'road:permeable'],
  ['八德道東段無中線',95.7,-103.1,asphalt],
  ['學思樓天橋西側',122.8,-103.13,asphalt],
  ['八德道東段',95.7,-102.6,asphalt],
  ['八德道與校園大道路口',49.8,-103.1,asphalt],
  ['麥側門',-50.1,-116.3,'road:walk'],
  ['麥側門往羅馬廣場',-50.5,-71.2,asphalt],
  ['正門車道',46.3,-128.4,asphalt],
  ['正門步道',39.37,-125.7,'road:gate'],
  ['羅馬廣場樹穴旁',-43.05,-42.5,asphalt],
  ['羅馬廣場舊磚收邊',-34.25,-34.89,asphalt],
  ['社資中心階梯前',304.08,-49.3,asphalt],
  ['井塘樓前路',267.4,-46.51,asphalt],
  ['斜向車道',-37.86,-36.75,asphalt],
  ['新聞館前',-85,-45.1,asphalt],
  ['行政大樓乘車道',27.4,6.3,asphalt],
  ['環山三道',146.6,-66.5,asphalt],
  ['四維道西側',4,-44.1,'road:plaza'],
  ['四維道東側',99.8,-44.1,'road:plaza'],
  ['校園大道',49.8,-90.56,'road:avenue'],
  ['道南文學獎牆通道',19,-119,'road:permeable']
];

function surface({object,face}){
  const m=object.material;
  if(m.map)return m.isMeshToonMaterial&&m.map.isCanvasTexture&&m.name?m.name:'未標示的貼圖';
  const color=m.color.clone();
  if(m.vertexColors)color.multiply(new Color().fromBufferAttribute(object.geometry.attributes.color,face.a));
  // r149 的 getHex 會截斷小數，浮點頂點色轉回色碼時需四捨五入。
  return '#'+color.convertLinearToSRGB().toArray().map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('');
}

// 烘焙後三角形不共用頂點索引。沿同一條邊反向相接的兩面只算一層。
function sharedEdge(a,b){
  if(a.object!==b.object)return false;
  const points=({object,face})=>[face.a,face.b,face.c].map(i=>object.getVertexPosition(i,new Vector3()));
  const p=points(a),q=points(b);
  return p.some((v,i)=>q.some((w,j)=>v.equals(w)&&p[(i+1)%3].equals(q[(j+2)%3])));
}

export function checkRoads(){
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,.6);
  const errors=[];
  for(const [name,x,z,expected] of samples){
    // 從地面上方半公尺向下檢查近景網格，避開樹冠與屋簷。
    ray.ray.origin.set(worldX(x),.5,worldZ(z));
    detail(ray.ray.origin,false);
    const meshes=chunks.map(q=>q.m).filter(m=>m.visible&&m.material.visible);
    const [top,...rest]=ray.intersectObjects(meshes,false);
    const found=top?surface(top):'沒有路面';
    const where=`${name}（${x}，${z}）`;
    if(found!==expected)errors.push(`${where} 預期 ${expected}，最上層為 ${found}`);
    const clash=rest.find(h=>h.distance-top.distance<1e-5&&!sharedEdge(top,h));
    if(clash)errors.push(`${where} ${found} 與 ${surface(clash)} 同高重疊，可能閃爍`);
  }
  checkRoadOverlap(errors);
  if(errors.length)throw Error(errors.join('\n'));
  console.log('道路最上層材質與同高重疊檢查通過',samples.length,'點');
}

// 沿三角形的三條邊依序裁切。朝上的面投影至 XZ 平面後為順時針，右側為內部。
function clipTriangle(points,mask){
  for(let i=0;i<3&&points.length;i++){
    const a=mask[i],b=mask[(i+1)%3],next=[];
    const side=p=>(b.y-a.y)*(p.x-a.x)-(b.x-a.x)*(p.y-a.y);
    let p=points.at(-1),u=side(p);
    for(const q of points){
      const v=side(q);
      if((u<0)!==(v<0))next.push(p.clone().lerp(q,u/(u-v)));
      if(v>=0)next.push(q);
      p=q;u=v;
    }
    points=next;
  }
  return points;
}

function checkRoadOverlap(errors){
  // 讀取烘焙後的非索引網格，包含剛才取樣視野外的路段。座標沿用白模，面積換算為遊戲平方公尺。
  const faces=[],target=new Color(asphalt);
  for(const {m,mode,off} of chunks){
    const {position:p,color}=m.geometry.attributes;
    const tile=m.material.name.startsWith('road:');
    if(off||mode<0||(!tile&&!color))continue;
    const isRoad=i=>Math.abs(color.getX(i)-target.r)<1e-6&&Math.abs(color.getY(i)-target.g)<1e-6&&Math.abs(color.getZ(i)-target.b)<1e-6;
    for(let i=0;i<p.count;i+=3){
      if(!tile&&!(isRoad(i)&&isRoad(i+1)&&isRoad(i+2)))continue;
      const y=p.getY(i);
      if(Math.abs(y-p.getY(i+1))>1e-6||Math.abs(y-p.getY(i+2))>1e-6)continue;
      const points=[i,i+1,i+2].map(j=>new Vector2(p.getX(j),p.getZ(j)));
      if(ShapeUtils.area(points)>=0)continue;
      faces.push({points,y,box:new Box2().setFromPoints(points),name:tile?m.material.name:'柏油'});
    }
  }
  const roads=faces.filter(f=>f.name==='柏油').length,tiles=faces.length-roads;
  if(!roads||!tiles)errors.push('缺少柏油或磚面，無法檢查重疊');
  const overlaps=[];
  let total=0;
  // 依左界排序，每對只檢查一次。同一條步道在急彎內側也可能與自己重疊。
  faces.sort((a,b)=>a.box.min.x-b.box.min.x);
  for(let i=0;i<faces.length;i++)for(let j=i+1;j<faces.length;j++){
    const a=faces[i],b=faces[j];
    if(b.box.min.x>=a.box.max.x)break;
    // 排除橋上、橋下等不同高度的路面。
    if(Math.abs(a.y-b.y)*factor>.1||!a.box.intersectsBox(b.box))continue;
    const polygon=clipTriangle(a.points,b.points);
    if(polygon.length<3)continue;
    const area=Math.abs(ShapeUtils.area(polygon));
    // Float32 在校園座標極端位置的間隔約 0.00003 公尺，忽略僅共邊造成的極窄碎片。
    const perimeter=polygon.reduce((s,p,i)=>s+p.distanceTo(polygon.at(i-1)),0);
    if(2*area<=perimeter*.00003)continue;
    const size=area*factor*factor;
    total+=size;
    const center=polygon.reduce((s,p)=>s.add(p),new Vector2()).divideScalar(polygon.length);
    overlaps.push({size,center,name:a.name+' 與 '+b.name});
  }
  overlaps.sort((a,b)=>b.size-a.size);
  console.log(`水平柏油 ${roads} 面、鋪磚 ${tiles} 面，重疊 ${overlaps.length} 對，合計 ${total.toFixed(6)} 平方公尺`);
  if(total>=.0001){
    errors.push('路面重疊合計達到 1 平方公分，以下列出最大 10 對的白模座標');
    for(const {size,center,name} of overlaps.slice(0,10)){
      errors.push(`${name}（${center.x.toFixed(3)}，${center.y.toFixed(3)}）重疊 ${size.toFixed(6)} 平方公尺`);
    }
  }
}
