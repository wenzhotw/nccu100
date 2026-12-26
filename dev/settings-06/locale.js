// 語言選擇只使用這個獨立的鍵。遊戲邏輯、角色 ID、成就及存檔仍用原始資料。
export const preferenceKey = 'nccu100-ui-language-v1';
export function makePreference(storage) {
  let language = 'zh-Hant';
  try { if (storage.getItem(preferenceKey) === 'en') language = 'en'; } catch {}
  const listeners = new Set();
  return {
    get value(){ return language; },
    listen(fn){ listeners.add(fn); return () => listeners.delete(fn); },
    select(next){
      if (!['zh-Hant','en'].includes(next)) return false;
      const changed = language !== next;
      language = next;
      let saved = false;
      try { storage.setItem(preferenceKey, next); saved = true; } catch {}
      if (changed) for (const fn of listeners) fn(next);
      return saved;
    }
  };
}
export const preference = makePreference({
  getItem:key => localStorage.getItem(key),
  setItem:(key,value) => localStorage.setItem(key,value)
});
export const english = () => preference.value === 'en';
export const choose = (zh,en) => english() ? en : zh;

// 地圖和目前位置共用專名。實體建物上的原文不在此處理。
const sites = {
  '指南溪畔':'Zhinan Creek Bank','渡賢橋':'Duxian Bridge','濟賢橋':'Jixian Bridge',
  '正校門口':'Main Gate','中正圖書館前':'Library Plaza','行政大樓前':'Administration Plaza',
  '噴水池旁':'Fountain','學思樓旁':'Xuesi Hall','集英樓前':'Jiying Hall','大仁樓前':'Daren Hall',
  '公車站在南邊':'Bus stop to the south','桌邊用餐':'Dining area','大廳・挑空展示・閱覽':'Lobby and reading area',
  '草坡・湖濱步道':'Lakeside path','小尚品・店內用餐':'Indoor dining',
  '室內':'Indoors','奶蛙':'Naiwa','莊敬內舍（1～3）':'Zhuangjing 1–3','實小附設幼兒園':'Preschool',
  '莊敬九舍':'Zhuangjing 9','井塘樓':'Jingtang','教育學院':'Education','社資中心':'SSIC','李園':'Li Garden','鳳凰林':'Phoenix Grove',
  '國立政治大學':'National Chengchi University','政治大學':'NCCU',
  '指南路二段':'Zhinan Rd., Sec. 2','校園大道':'Campus Walk','四維堂廊道':'Siwei Arcade','正門前':'Main Gate','正門':'Main Gate','政大正門':'NCCU Main Gate','校門':'Main Gate',
  '指南路商店街':'Zhinan Shops','側門':'Side Gate','四維道':'Siwei Rd.','八德道':'Bade Rd.','噴水池':'Fountain',
  '校園步道':'Campus Path','校內道路':'Campus Road','醉夢溪畔道路':'Creekside Rd.','行政大樓旁車道':'Admin Drive',
  '四維堂東側車道':'Siwei East Drive','四維堂前':'Siwei Plaza','四維堂':'Siwei Hall','四維堂裡':'Siwei Hall','四維堂內':'Siwei Hall',
  '四維堂室內':'Siwei Hall','環山一道':'Huanshan Rd. 1','環山道':'Huanshan Rd.',
  '中正圖書館':'Main Library','行政大樓':'Administration','圖書館':'Library','醉夢溪':'Zuimeng Creek',
  '醉夢溪（指南溪）':'Zuimeng Creek','指南溪':'Zhinan Creek','景美溪':'Jingmei River',
  '志希樓':'Zhixi Hall','果夫樓':'Guofu Hall','校名碑':'University Stele','學思樓':'Xuesi Hall','研究大樓':'Research Building',
  '商學院':'College of Commerce','商學院一樓':'Commerce, 1F','逸仙樓':'Yixian Hall','新聞館':'Journalism',
  '聯合服務中心':'Service Center','大智樓':'Dazhi Hall','大勇樓':'Dayong Hall','大仁樓':'Daren Hall',
  '達賢圖書館':'Dah Hsian Library','電算中心':'Computer Center','資訊大樓':'IT Building','電算中心與資訊大樓':'Computing & IT',
  '綜合院館':'General Building','風雩樓':'Fengyu Hall','風雩樓（福利社）':'Fengyu Hall','集英樓':'Jiying Hall',
  '樂活館':'Lohas Hall','樂活小舖':'Lohas Shop','法學院':'Law','體育館':'Gym','游泳館':'Pool','田徑場':'Track',
  '四維網球場':'Tennis','網球場':'Tennis','司令台':'Grandstand','小尚品':'Campus Shop','小尚品店內':'Campus Shop',
  '山上校區':'Upper Campus','玫苑':'Meiyuan','羅馬廣場':'Roman Plaza','八角亭':'Pavilion','校園公車':'Campus Bus',
  '山上校區站':'Upper Campus Stop','操場':'Track','籃球場':'Basketball','學生餐廳':'Dining Hall','校門口':'Main Gate',
  '藝文中心':'Arts Center','四維堂廣場':'Siwei Plaza','忠孝樓':'Zhongxiao Hall','百年樓':'Centennial Hall'
};
const actions = {
  '搬起奶蛙':'Pick up Naiwa','放下奶蛙':'Put down Naiwa','打卡拍照':'Take a photo',
  '你把奶蛙立牌抱了起來，它輕得不可思議。':'You pick up the Naiwa cutout. It feels almost weightless.',
  '奶蛙太大進不去，先把它放在門口。':"Naiwa won't fit. You leave it at the door.",
  '奶蛙坐不下，先把它放在路邊。':"There's no seat for Naiwa. You leave it by the road.",
  '交談':'Talk','對話':'Talk','拾取':'Collect','抓起來':'Pick up','放下':'Put down','放下小穿':'Put down Pangolin',
  '搶警車':'Take police car','下車':'Get out','開門':'Open door','查看':'Inspect','互動':'Interact','看看噴水池':'Look at the fountain',
  '跳進噴水池游泳':'Swim in the fountain','看告示牌':'Read sign','查看包種茶節地圖':'Festival map','查看科系':'Departments',
  '搭公車上山':'Bus uphill','搭公車下山':'Bus downhill','搭公車返回本區':'Return by bus',
  '獲得道具：百年秘寶地圖（按 M 打開）':'Treasure map acquired. Tap Map or press M.',
  '三個校園故事都收集齊了，回四維堂告訴校長吧':'All 3 stories found! Return to the president in Siwei Hall.',
  '你把小穿放回地上了':'You put the pangolin down.',
  '（池水閃閃發亮，好像在對你說話……）':'The water shimmers. Is it trying to tell you something?',
  '穿著泳衣就可以跳進來喔！':'Wear a swimsuit and you can jump in!',
  '好，我要參加':'Yes, count me in','下次再說':'Maybe later','繼續逛':'Keep exploring','離開會場':'Leave the festival',
  '茶香邀請人':'Festival Guide','你想要來包種茶節嗎？我帶你去吧。':'Join the festival?',
  '要不要參加包種茶節？和各系聊聊，集章挑戰學院問答吧！':'Join the Baozhong Festival? Meet the departments, collect stamps and take the college quizzes!',
  '歡迎加入！先去服務台領茶香探索護照。':'Welcome! Pick up your festival passport at the service desk.',
  '沒關係，想參加時再來找我。':'No worries. Come back whenever you like.',
  '想再挑戰一次大會考嗎？已取得的章和勳章會保留。':'Ready for another try? You keep your stamps and medals.'
};
const story = {
  // The eagle system intercepts the president's reply after the third story.
  '三個校園故事，都平安交到我手上了，真是辛苦你了。':"You've brought me all three stories. Thank you for all your hard work.",
  '政大的故事傳承下去了，接下來我想問你一件事。':"NCCU's stories will live on. Now I'd like to ask you something.",
  '你想要自由嗎？':'Do you want to be free?',
  '我想要自由！':'I want to be free!',
  '我還是當人類好了':"I’d rather stay human.",
  '沒關係，隨時歡迎你再回來找我聊聊。':"That's fine. Come back and talk to me anytime.",
  '好，那麼……我讓你成為雄鷹！':"Then I'll turn you into an eagle!",
  '你永遠變成政大雄鷹了！按住空白鍵（手機按跳躍鍵）持續往上飛，放開就會慢慢下降。':"You're the NCCU Eagle for good! Hold Space or Jump to fly up. Release to glide down.",
  '你現在是政大的雄鷹吉祥物了，飛得還順利嗎？':"You're the NCCU Eagle now. How's flying going?",
  '政大的一百年，就託付給你繼續守護了。':"I leave NCCU's century of stories in your care.",
  '遊戲製作人　Wenz':'Wenz · Developer','遊戲製作人．Wenz':'Wenz · Developer',
  '抓住他！':'Catch him!', '飛上來找我啦？':'You flew up here for me?', '哈，沒那麼容易抓到我！':"Ha! Catch me if you can!",
  '再靠近一點試試看！':'Try getting closer!', '哇，真的被你追到屋頂了！':'Wow! You chased me all the way to the roof!',
  '謝謝你陪蓋亞造界玩到最後，希望你喜歡這份政大一百週年的禮物。':"Thanks for playing GaiaCraft to the end. I hope you enjoyed this gift for NCCU's centennial.",
  '祝政大一百歲生日快樂！':'Happy 100th birthday, NCCU!',
  '校長　李蔡彥':'President Li','校長．李蔡彥':'President Tsai-Yen Li','駐校警察':'Campus Police',
  '你好，我是政大校長李蔡彥。':"Hello! I'm Tsai-Yen Li, president of NCCU.",
  '明年就是政大創校一百週年了。':'Next year is our centennial.',
  '我想請你幫個忙：走遍校園，收集大家的校園故事。':'Could you help me gather stories from around campus?',
  '把故事收集齊全，就能找到政大的百年寶藏。':"Find them all to discover NCCU’s centennial treasure.",
  '這張「百年秘寶地圖」交給你，上面標出了故事可能藏著的地方。按 M 就能打開。':'Take this treasure map. It marks places to look for stories. Tap Map or press M to open it.',
  '打開百年秘寶地圖看看，還有哪裡沒去過。':"Check your treasure map for places you haven't visited yet.",
  '三個校園故事都收集齊了，真了不起！':'You found all three campus stories! Well done!',
  '百年寶藏的線索，就藏在這些故事裡。謝謝你為政大的一百年留下紀錄。':"The clues to our centennial treasure are in those stories. Thank you for preserving a century of NCCU memories.",
  '校園故事．校名碑':'Campus Story · The University Stele',
  '紅色花崗岩的校名碑，頂端是校徽，往下是「國立政治大學」六個金字。':'The university crest tops this red granite stele. Six gold characters below spell out National Chengchi University.',
  '門牌是指南路二段64號，很多人的政大生活從這裡開始。':'For many of us, life at NCCU begins right here at 64, Section 2, Zhinan Road.',
  '校園故事．醉夢溪（指南溪）':'Campus Story · Zuimeng Creek',
  '早年景美溪一漲水，醉夢溪的水排不出去，就倒灌進校園。':'Years ago, when the Jingmei River rose, Zuimeng Creek backed up and flooded the campus.',
  '1980年代河道截彎取直，淹水少了，溪也換了模樣。':'Engineers straightened the river in the 1980s. Floods became less frequent, and the creek took on a new shape.',
  '校園故事．四維堂':'Campus Story · Siwei Hall',
  '舞台上方寫著「親愛精誠」，是政大的校訓。':'The four characters above the stage spell out NCCU’s motto, Qin Ai Jing Cheng.',
  '老照片裡，這裡曾經整排坐滿了埋頭應考的考生。':'Old photographs show rows of students bent over their exam papers here.',
  '小穿．政大穿山甲':'Xiaochuan · Campus Pangolin',
  '全部找到啦？那你已經比大部分新生更認識政大了。':"Found them all? You know NCCU better than most new students!",
  '快去四維堂告訴校長吧，我要回後山睡午覺了。':"Tell the president at Siwei Hall. I'm heading back up the hill for a nap.",
  '你好，我是小穿，平常住在後山，今天出來散步。':"Hi, I'm Xiaochuan! I live up in the hills. I'm out for a stroll today.",
  '旁邊那根紅色的是校名碑，門外是指南路二段。':'That red stele bears the university name. Section 2 of Zhinan Road is just outside the gate.',
  '沿著紅磚的四維道一直走，中間有座噴水池，走到底就是四維堂，門開著可以進去。':'Follow the red bricks of Siwei Road past the fountain. Siwei Hall is at the end. The door is open.',
  '四維堂左邊是中正圖書館，右邊是行政大樓，再往右後方走就是田徑場，旁邊是體育館，跑道另一頭的兩棟高樓是綜合院館。':'The Main Library is on the left and Administration on the right. Beyond it are the track and gym. The twin towers across the track form the General Building.',
  '中正圖書館後面有一條小溪，地圖上叫指南溪，流進校園的這一段大家叫它醉夢溪，是1970年代新聞系學生取的名字。':'Zhinan Creek runs behind the library. In the 1970s, journalism students named the campus stretch Zuimeng Creek.',
  '附近藏著三個校園故事，找齊了再來找我。我會在四維道上走來走去。':"Three campus stories are hidden nearby. Come find me on Siwei Road when you have them all."
};
const phrases = new Map(Object.entries({...sites,...actions,...story}));
export function tr(text){
  if (!english() || typeof text !== 'string') return text;
  if (phrases.has(text)) return phrases.get(text);
  let m;
  if ((m=/^📱 Threads：今天奶蛙出沒在(.+)！地圖上找得到牠$/.exec(text)))
    return `Naiwa spotted at ${tr(m[1])}! Check your map.`;
  if ((m=/^欸……那是什麼？一隻白白的奶蛙立牌站在(.+)。$/.exec(text)))
    return `What's that white cutout at ${tr(m[1])}? It's Naiwa!`;
  if ((m=/^你把奶蛙放在(.+)。它看起來很滿意。$/.exec(text)))
    return `You set Naiwa down at ${tr(m[1])}. It looks happy.`;
  if ((m=/^(.+)．預定地$/.exec(text)) && sites[m[1]])return sites[m[1]]+' site';
  if ((m=/^目前收集到 (\d+) 個校園故事，還差 (\d+) 個。$/.exec(text)))
    return `You've collected ${m[1]} of 3 campus stories. ${m[2]} to go!`;
  if ((m=/^還差 (\d+) 個喔。校名碑、醉夢溪，還有四維堂裡面都找找看。$/.exec(text)))
    return `${m[1]} to go! Try the university stele, Zuimeng Creek and the inside of Siwei Hall.`;
  if ((m=/^獲得校園故事 (\d+)／(\d+)$/.exec(text))) return `Campus stories · ${m[1]} / ${m[2]}`;
  if ((m=/^(進入|離開)(.+)$/.exec(text)) && sites[m[2]]) return (m[1]==='進入'?'Enter ':'Leave ')+sites[m[2]];
  return text;
}

// 只包裝地圖底圖這次繪製的文字入口。各棟自訂的 draw 與一般標籤共用地名，
// 其他畫布及世界內的匾額不會改變。每次切換會使縮圖快取失效。
const compact = {
  '鳳凰林':'Grove','莊敬內舍（1～3）':'Dorms 1–3','莊敬九舍':'Dorm 9','資訊大樓':'IT','電算中心與資訊大樓':'IT Center',
  '樂活小舖':'Shop','樂活館':'Lohas','四維道':'Siwei Rd.','李園':'Li Garden','教育學院':'Education',
  '中正圖書館':'Main Library','行政大樓':'Admin','四維堂':'Siwei','綜合院館':'General Bldg.',
  '商學院':'Commerce','研究大樓':'Research','電算中心':'Computing','志希樓':'Zhixi',
  '果夫樓':'Guofu','學思樓':'Xuesi','大智樓':'Dazhi','大勇樓':'Dayong','大仁樓':'Daren',
  '新聞館':'Journalism','集英樓':'Jiying','指南路二段':'Zhinan Rd. Sec. 2','達賢圖書館':'Dah Hsian'
};
export function mapContext(g) {
  if(!english())return g;
  const ink=(label,x,y,limit=Infinity)=>{
    const text=compact[label]||tr(label);
    if(text===label)return g.fillText(label,x,y,limit===Infinity?g.canvas.width:limit);
    g.save();
    g.font='700 17px Arial, sans-serif';
    const width=Math.min(limit,label==='四維堂'?58:label==='校門'?84:label==='指南路二段'?156:104);
    g.lineWidth=3;g.strokeStyle='#f7e7c8';g.lineJoin='round';
    g.strokeText(text,x,y,width);g.fillText(text,x,y,width);
    g.restore();
  };
  return new Proxy(g,{
    set(target,key,value){ return Reflect.set(target,key,value,target); },
    get(target,key){
    if(key==='fillText')return ink;
    const value=target[key];
    return typeof value==='function'?value.bind(target):value;
  }});
}
export function installHelp(ios){
  return '<div class="sheet" role="dialog" aria-label="Install GaiaCraft"><h2>Add to Home Screen</h2>'+
    (ios?'<ol><li>Open this page in Safari.</li><li>Tap Share, then Add to Home Screen.</li><li>Tap Add and open GaiaCraft from your Home Screen.</li></ol>':
      '<ol><li>Open this page in Chrome.</li><li>Open the browser menu and select Install app or Add to Home screen.</li></ol>')+
    '<p>Rotate your phone for a wider view.</p><button type="button">Got it</button></div>';
}
