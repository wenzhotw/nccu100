/**
 * 純 canvas 地圖繪圖：共用原本的底圖與標記畫法，讓小地圖能快取底圖。
 * 保留「底圖、秘寶標記、玩家、羅盤與外框」的覆蓋順序。
 *
 * 方向：北（z 越大）在上、西（x 越大）在左，跟學校官方地圖一樣。
 * mx(x) 是 x 換成畫面左右位置，x 越大越左邊；矩形的左邊緣是 mx(x + w/2)。
 */
export function createMapPainter({ MAP_BOUNDS, RIV, SIWEI, bdZ, swZ, CREEK_ROAD, WEST_ROAD, WEST_LANE, JINGMEI, FZ, random = Math.random }) {
  function drawBase(c, shapes) {
    const g=c.getContext('2d'), W=c.width, H=c.height, {x0:X0,x1:X1,z0:Z0,z1:Z1}=MAP_BOUNDS;
    const mx=x=>(X1-x)/(X1-X0)*W, my=z=>(Z0-z)/(Z0-Z1)*H;
    g.fillStyle='#f3e6c6'; g.fillRect(0,0,W,H);
    for(let i=0;i<900;i++){ g.fillStyle=`rgba(150,110,60,${random()*0.06})`; g.fillRect(random()*W,random()*H,3,3); }
    g.lineCap='round'; g.lineJoin='round';
    const road=(pts,w,col)=>{ g.strokeStyle=col; g.lineWidth=w; g.beginPath(); pts.forEach(([x,z],i)=>i?g.lineTo(mx(x),my(z)):g.moveTo(mx(x),my(z))); g.stroke(); };
    road(RIV,22,'#9cc7c9'); road(RIV,3,'#6f9fa3');
    if(JINGMEI){ road(JINGMEI,46,'#9cc7c9'); road([[170,25],[235,25]],24,'#cdb68d'); road([[-150,25],[-160,24],[-192,1],[-244,-42],[-275,-66]],24,'#cdb68d'); }   // 景美溪（兩條溪在棒球場南邊匯合）
    road([[-160,25],[170,25]],24,'#cdb68d'); road([[-90,bdZ(-90)],[0,bdZ(0)],[94,bdZ(94)]],10,'#d9c49b');
    if(WEST_LANE) road(WEST_LANE,11,'#d9c49b');   // 四維道西段（柏油路）
    else road([[-160,swZ(-160)],[170,swZ(170)]],7,'#e6dcc6');
    road([[SIWEI.x0,swZ(SIWEI.x0)],[SIWEI.x1,swZ(SIWEI.x1)]],16,'#d79b7b'); road([[0,12],[0,-76]],14,'#d9c49b');
    road(CREEK_ROAD,9,'#d9c49b');   // 沿溪道路
    if(WEST_ROAD){ road(WEST_ROAD,11,'#d9c49b'); road([[88,-193],[88,-224]],10,'#d9c49b'); }   // 西側道路、渡賢橋
    road([[-88,15],[-88,-176]],10,'#d9c49b'); road([[23.5,-60],[23.5,-172]],10,'#d9c49b'); road([[-16,-68],[-16,-158]],7,'#d9c49b');
    road([[96,-1.5],[96,swZ(96)]],12,'#d9c49b'); road([[96,-1.5],[176,-1.5]],8,'#d9c49b'); road([[96,-1.5],[96,15]],10,'#e6dcc6');   // 電算中心後面的校內道路、往西的路、側門廣場
    const bld=(x,z,w,d,col,name,dy)=>{ g.fillStyle=col; g.strokeStyle='#6b4a2a'; g.lineWidth=3; g.fillRect(mx(x+w/2),my(z+d/2),w/(X1-X0)*W,d/(Z0-Z1)*H); g.strokeRect(mx(x+w/2),my(z+d/2),w/(X1-X0)*W,d/(Z0-Z1)*H);
      if(name){ g.fillStyle='#4a3520'; g.font='700 22px "Noto Sans TC",sans-serif'; g.textAlign='center'; g.fillText(name,mx(x),my(z)+(dy||7)); } };
    // 建築圖示由各建築的 index.js 登記（map 欄位）
    shapes.forEach(m=>{ if(m.draw) m.draw(g,mx,my); else bld(m.x,m.z,m.w,m.d,m.color,m.label||'',m.dy); });
    g.beginPath(); g.arc(mx(0),my(FZ),9,0,7); g.fillStyle='#9cc7c9'; g.fill(); g.stroke();
    g.fillStyle='#4a3520'; g.font='700 20px "Noto Sans TC",sans-serif'; g.fillText('校門',mx(0),my(14)); g.fillText('指南路二段',mx(-100),my(30)); g.fillText(JINGMEI?'指南溪':'醉夢溪',mx(-175),my(-145));
    { const lx=WEST_LANE?-40:-120; g.fillText('四維道',mx(lx),my(swZ(lx))-12); } g.fillText('八德道',mx(-14),my(bdZ(-14))+24);
    return { lineCap:g.lineCap, lineJoin:g.lineJoin, textAlign:g.textAlign };
  }
  function drawDetails(c, { haveMap, crystals, player = null, baseStyle }) {
    const g=c.getContext('2d'), W=c.width, H=c.height, {x0:X0,x1:X1,z0:Z0,z1:Z1}=MAP_BOUNDS;
    const mx=x=>(X1-x)/(X1-X0)*W, my=z=>(Z0-z)/(Z0-Z1)*H;
    // drawImage 不會複製底圖的繪圖狀態，快取重組時保留原本的圓角與文字對齊。
    if(baseStyle) Object.assign(g,baseStyle);
    if(haveMap) crystals.forEach(c=>{ const X=mx(c.mapAt.x), Y=my(c.mapAt.z);
      if(c.got){ g.fillStyle='#3f8a4f'; g.beginPath(); g.arc(X,Y,16,0,7); g.fill(); g.strokeStyle='#fff'; g.lineWidth=5; g.beginPath(); g.moveTo(X-8,Y); g.lineTo(X-2,Y+7); g.lineTo(X+9,Y-7); g.stroke(); }
      else { g.fillStyle='#2bb5a3'; g.strokeStyle='#14524a'; g.lineWidth=3; g.beginPath(); g.moveTo(X,Y-18); g.lineTo(X+13,Y); g.lineTo(X,Y+18); g.lineTo(X-13,Y); g.closePath(); g.fill(); g.stroke(); } });
    if(haveMap){ const X=mx(-30), Y=my(-185); g.fillStyle='#b23a3a'; g.font='900 46px "Noto Serif TC",serif'; g.fillText('？',X,Y+16); g.strokeStyle='#b23a3a'; g.lineWidth=3; g.setLineDash([8,8]); g.beginPath(); g.arc(X,Y,30,0,7); g.stroke(); g.setLineDash([]); }
    if(player){ g.fillStyle='#e8463c'; g.strokeStyle='#fff'; g.lineWidth=4; g.beginPath(); g.arc(mx(player.x),my(player.z),11,0,7); g.fill(); g.stroke(); }
    g.save(); g.translate(W-60,70); g.fillStyle='#4a3520'; g.beginPath(); g.moveTo(0,-34); g.lineTo(12,6); g.lineTo(0,0); g.lineTo(-12,6); g.closePath(); g.fill(); g.font='900 26px serif'; g.fillText('N',0,36); g.restore();
    g.strokeStyle='#b98a4e'; g.lineWidth=10; g.strokeRect(5,5,W-10,H-10);
  }
  return { drawBase, drawDetails };
}
