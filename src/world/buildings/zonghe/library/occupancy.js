// 同排指隔板的同一側。兩個位置共用一組關係，包包只會有一位主人。
function pair(person,bag){
  if(person.occupied||bag.occupied||bag.bagOwner||person.bagOwner)throw Error('座位重複分配');
  person.occupied=true;
  person.bagSeat=bag;
  bag.bagOwner=person;
}

export function assignSeats(floor,seats){
  const byKind=k=>seats.filter(seat=>seat.kind===k);
  for(const seat of seats)seat.occupied=false;
  // 閱覽桌依次建出左前、左後、右前、右後，共四張椅子。
  // 大部分的學生隔著隔板斜對角坐，偶爾兩側同時選靠近走道的座位。
  const desks=byKind('desk');
  for(let i=0;i<desks.length;i+=4){
    const a=(i/4+(floor==='B1'?0:1))%2,b=i/4%4===2?a:1-a;
    pair(desks[i+a*2],desks[i+(1-a)*2]);
    pair(desks[i+1+b*2],desks[i+1+(1-b)*2]);
  }
  // 窗邊有獨坐、相鄰的兩人和一整段空位。沙發和高腳椅都不放包包。
  const windows=byKind('window'),sofas=byKind('sofa');
  const windowIds={'1F':[0,3,4,9,12,16,17,21],'2F':[1,5,6,11],B1:[0,4]};
  const sofaIds={'1F':[0,3,6],'2F':[0,3],B1:[1]};
  for(const i of windowIds[floor])windows[i].occupied=true;
  for(const i of sofaIds[floor])sofas[i].occupied=true;

  // 圓桌兩人對坐，各放一個包。
  const round=byKind('round');
  for(let i=0;i<round.length;i+=4){
    const side=i===0?0:1;
    pair(round[i+side],round[i+1-side]);
    pair(round[i+3-side],round[i+2+side]);
  }
  // 電腦室保留較低的使用率，包包在相同桌面同一側，不佔走道。
  const rooms=new Map();
  for(const seat of byKind('pc')){
    const name=seat.z<0?'入口檢索室':seat.x<6?'網路資源檢索室':'流通櫃台後方電腦室';
    seat.computerRoom=name;
    if(!rooms.has(name))rooms.set(name,[]);
    rooms.get(name).push(seat)
  }
  for(const [name,list] of rooms){
    pair(list[1],list[3]);
    if(name!=='入口檢索室')pair(list.at(-2),list.at(-4));
  }
}
