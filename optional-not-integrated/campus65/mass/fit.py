from pathlib import Path
import math,json,csv
from shapely.geometry import Polygon
from shapely.affinity import translate,scale,rotate
from shapely.ops import unary_union
from shapely import make_valid
V=Path(__file__).resolve().parent
D=json.loads((V/'data.json').read_text(encoding='utf-8'))
M=D['mpp']
def good(g):return make_valid(g).buffer(0) if not g.is_valid else g
def center(g):return translate(g,-g.centroid.x,-g.centroid.y)
def feat(ts):return unary_union([good(Polygon(t['p'])) for t in ts])
def iou(a,b):
 i=a.intersection(b).area
 return i/max(a.area+b.area-i,1e-9)
def path(g):
 if g.is_empty:return ''
 polys=[g] if g.geom_type=='Polygon' else list(g.geoms)
 return ''.join('M'+'L'.join('%.2f %.2f'%(x,y)for x,y in r.coords[:-1])+'Z' for q in polys for r in [q.exterior,*q.interiors])
def panel(a,b):
 x,y,u,v=a.union(b).bounds
 w=max(u-x,1.4*(v-y),1)*1.18
 return f'<svg viewBox="{(x+u-w)/2} {(y+v-w/1.4)/2} {w} {w/1.4}"><path d="{path(a)}" fill-rule="evenodd" fill="#10897330" stroke="#076c64" stroke-width="{w*.009}"/><path fill-rule="evenodd" d="{path(b)}" fill="#ff784517" stroke="#d85328" stroke-dasharray="{w*.036} {w*.02}" stroke-width="{w*.01}"/></svg>'
rows=[];cards=[]
for b in D['buildings']:
 k=b['code'];name=b['name'];a=feat(b['fp']);g=feat(b['shell'])
 label=b['decision'];why=b['why'];q=b['quality']
 intro=f'<article data-kind="{label}"><div class="row"><h2><small>{k}</small>{name}</h2><strong class="{label}">{label}</strong></div>'
 if not g.is_empty:
  x=center(a);y=center(g);factor=math.sqrt(x.area/y.area);sy=scale(y,factor,factor,origin=(0,0))
  j=iou(x,y);fit,alpha=max((iou(x,rotate(sy,i,origin=(0,0))),i) for i in sorted(range(-180,180,2),key=lambda t:-abs(t)))
  approved=rotate(sy,alpha,origin=(0,0))
  rows.append([k,name,label,q,round(a.area*M*M,1),round(g.area*M*M,1),round(factor,3),round(100*j,1),round(100*fit,1),why])
  part=f'<div class="pair"><div>{panel(x,y)}<div>同尺度移中　<b>{j:.0%}</b></div></div><div>{panel(x,approved)}<div>等面積旋轉　<b>{fit:.0%}</b></div></div></div><p class="muted">遊戲等面積縮放 × {factor:.2f}　·　現實輪廓可信度{q}</p>'
 else:
  rows.append([k,name,label,q,round(a.area*M*M,1),'','','','',why])
  part=f'<div class="pair"><div>{panel(a,a.difference(a))}<div>現實預估輪廓</div></div><p>缺少獨立遊戲外輪廓，請在 3D 頁面以原場景核對。</p></div>'
 cards.append(intro+part+f'<p>{why}</p></article>')
with (V/'平面形狀診斷.csv').open('w',encoding='utf-8-sig') as f:
 w=csv.writer(f);w.writerow(['編號','名稱','造型評估','輪廓可信度','現實外輪廓面積 ㎡','遊戲外輪廓面積 ㎡','等面積倍率','移中同方向 IoU %','等面積旋轉最高 IoU %','建議理由']);w.writerows(rows)
html="""<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>政大山下校區｜逐棟形狀比對</title>
<style>*{box-sizing:border-box}body{font:15px/1.7 system-ui,"PingFang TC",sans-serif;margin:0;color:#1c373d;background:#edf2f0}main{margin:auto;max-width:1400px;padding:24px 3vw}h1{font-size:clamp(24px,3vw,34px);margin:6px 0}p{margin:8px 0}article p:last-child{font-size:14px}.row,nav{display:flex;align-items:center;justify-content:space-between;gap:10px}small{color:#657b7d;font-size:13px;margin-right:10px;font-weight:500}section{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,350px),1fr));gap:17px}article{background:white;border-radius:13px;border:1px solid #d5dfdb;padding:16px}strong{border-radius:5px;padding:3px 9px;font-size:12px;white-space:nowrap}.保留{background:#dcf2e6;color:#066456}.局改{background:#fff0d7;color:#92450f}.重建{background:#ffded6;color:#9c3516}.待查{background:#dfe6ee;color:#4c6078}h2{margin:0;font-size:18px}.pair{display:grid;grid-template-columns:1fr 1fr;column-gap:10px;align-items:center;text-align:center;font-size:13px;margin:18px 0 0}.muted{color:#536e70;font-size:12px}svg{display:block;width:100%;background:#f4f7f6;border-radius:8px;margin-bottom:5px}nav{position:sticky;top:0;background:#edf2f0fa;flex-wrap:wrap;justify-content:flex-start;padding:15px 0;z-index:1}a{color:#06655c}button{background:white;color:#185453;border:1px solid #bccdca;border-radius:7px;padding:6px 11px;font:inherit;font-size:14px;cursor:pointer}button.active{color:white;background:#115f5b;border-color:#115f5b}header{max-width:960px}@media print{article{break-inside:avoid}nav{display:none}section{grid-template-columns:1fr 1fr}body{font-size:12px}}</style>
<main><header><a href="white.html">← 回到白模與遊戲疊圖</a><h1>移動、旋轉和等比縮放能解決多少差異？</h1>
<p><b style="color:#076c64">綠色實線為現實輪廓</b>，<b style="color:#c04d24">橘色虛線為遊戲投影</b>。左圖把雙方的面積重心移到一起，保留原比例與方向。右圖把遊戲等比縮放到相同面積，再以 2° 為間隔試轉一圈，取最吻合的結果。兩側都取外輪廓，封閉內孔不扣面積。田徑場比整圈外緣，與逐棟評估表中單計跑道帶的面積不同。各圖的顯示比例獨立。</p>
<p>校舍幾何參考臺北市都市發展局 2025 年積木模型、國土測繪中心 PHOTO2 與 EMAP、國立政治大學校圖。遊戲投影以 NCCU100 6a9f6b6 為基準。</p><p>百分比為重疊面積除以聯集面積。數值越高，外形越接近。固定為等面積可能使細長弧形的貼合度下降。旋轉搜尋可能把正門轉向背面，實際改圖仍需看門向、樓高和路網。40 處有雙方投影，8 處只列現實輪廓。遊戲取上方可見模型面，市府資料大多取地面投影，屋簷、連棟、樹蔭與屋突都可能影響判讀。</p></header>
<nav><button class="active">全部</button><button>保留</button><button>局改</button><button>重建</button><button>待查</button><span id="count">48 處</span></nav><section>"""+''.join(cards)+"""</section></main><script>for(let btn of document.querySelectorAll('button'))btn.onclick=()=>{let n=0;for(let a of document.querySelectorAll('article')){a.hidden=btn.textContent!=='全部'&&btn.textContent!==a.dataset.kind;if(!a.hidden)n++}document.querySelector('.active').classList.remove('active');btn.classList.add('active');document.querySelector('#count').textContent=n+' 處';document.querySelector('nav').scrollIntoView()}</script></html>"""
(V.parent/'site').mkdir(exist_ok=True)
(V.parent/'site/shapes.html').write_text(html,encoding='utf-8')
print('比較數量',len([x for x in rows if x[6]]))
for i in [3,7,8,14,15,22,24,27,28,29,45]:print(rows[i-1][0:9])
