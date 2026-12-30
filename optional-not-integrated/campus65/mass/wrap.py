import json,math,csv
from pathlib import Path
V=Path(__file__).resolve().parent
D=json.loads((V/'data.json').read_text(encoding='utf-8'));B=D['buildings'];M=D['mpp']
def geo(p):
 u,v=p
 return [round((219598+u/256)*360/2**18-180,9),round(math.degrees(math.atan(math.sinh(math.pi*(1-2*(112270+v/256)/2**18)))),9)]
def ring(p):return [geo(q) for q in p+[p[0]]]
ls=[]
def put(t,co,**props):ls.append({'type':'Feature','geometry':{'type':t,'coordinates':co},'properties':props})
def write(name):
 (V/name).write_text(json.dumps({'type':'FeatureCollection','features':ls},ensure_ascii=False),encoding='utf-8');ls.clear()
with (V/'道路對位.csv').open('w',encoding='utf-8-sig') as f:
 w=csv.writer(f);w.writerow(['編號','名稱','範圍','空照方向 °','電子圖方向 °','遊戲方向換算至空照 °','遊戲順時針差 °','空照採樣點數','點位依據'])
 for t in D['roads']:
  phi=t['A']['theta'];game=(t['G']+D['angle0'])%180;err=(game-phi+90)%180-90
  w.writerow([t['code'],t['name'],t['ends'],round(phi,3),round(t['M']['theta'],3) if t['M'] else '',round(game,3),round(err,3),t['A']['n'],'擬合段，非設計線或法定界址'])
  for l,y in [('line','空照'),('overlay','遊戲')]:
   put('LineString',list(map(geo,t[l])),code=t['code'],name=t['name'],layer=y,bearingFromEast=round(phi if l=='line' else game,4))
for k,name,p in D['curves']:put('LineString',list(map(geo,p)),code=k,name=name,layer='空照折線')
write('道路軸線.geojson')
for t in B:
 for f in t['shell']:put('Polygon',[ring(f['p'])]+[ring(q) for q in f.get('holes',[])],code=t['code'],name=t['name'],layer='遊戲投影',gameSource=t['src'])
 put('LineString',[geo(t['p']),geo(t['gamept'])],code=t['code'],name=t['name'],layer='現實研究點至遊戲研究點',distance=round(math.dist(t['p'],t['gamept'])*M,2))
write('遊戲對位.geojson')
print('reference',geo([768,512]),geo(D['origin']))
print(len(B),len(D['roads']),sum(1 for b in B if b['shell']), sum(len(b['parts']) for b in B))
EX=json.loads((V/'outer.json').read_text(encoding='utf-8'))
with (V/'街廓與歷史量體.csv').open('w',encoding='utf-8-sig') as f:
 w=csv.writer(f);w.writerow(['編號','位置','分區','圖資年份','長邊 m','短邊 m','最高 m','水平投影面積 ㎡','分塊數','來源索引','關聯門牌','備註'])
 for t in EX['buildings']+EX['dorm']:
  w.writerow([t['code'],t['name'],t['area'],t['year'],*t['dims'],t['height'],t['areaM'],len(t['parts']),' '.join(y['ref'] for y in t['parts']),'、'.join(y['name']+y['num']+'號' for y in t['pins']),t['source']])
  for part in t['parts']:put('Polygon',[ring(part['p'])]+[ring(q) for q in part['holes']],code=t['code'],name=t['name'],year=t['year'],layer='拆前外舍' if t['year']==2022 else '市府街廓',height=part['h'],reference=part['ref'],ground=part['ground'])
write('街廓與歷史量體.geojson')
with (V/'門牌與面寬.csv').open('w',encoding='utf-8-sig') as f:
 w=csv.writer(f);w.writerow(['路名','門牌','方位或路別','經度','緯度','量體候選','面寬估值 m','備註'])
 for t in EX['anchors']:
  co=geo(t['p']);c=next((q for q in EX['facades'] if q['no']==t['num'] and q['road']==t['name']),None)
  fl=round(math.dist(c['left'],c['right'])*M,2) if c else ''
  w.writerow([t['name'],t['num']+'號',t['side'],*co,t['ref'],fl,'依門牌投影到樓體邊緣估分，未經實測' if fl else '門牌定位，分間待查' if t['ref'] else '未指派樓體'])
  put('Point',co,layer='民政局門牌',address=t['name']+t['num']+'號',building=t['ref'])
  if c:put('LineString',[geo(c['left']),geo(c['right'])],layer='估計門面',address=t['name']+t['num']+'號',span=fl)
for i,r in enumerate(EX['roads']):put('LineString',[geo(p) for p in r['line']],layer='道路中心概位',name=r['name'],width=r['width'],note=r['note'],length=round(sum(math.dist(a,b)*M for a,b in zip(r['line'],r['line'][1:])),1))
write('門牌與道路.geojson')
print('ex',len(EX['buildings']),len(EX['dorm']),len(EX['anchors']),len(EX['facades']),[round(sum(math.dist(a,b)*M for a,b in zip(r['line'],r['line'][1:])),1) for r in EX['roads'][:2]])
for b in B:
 for j,part in enumerate(b['parts']):
  put('Polygon',[ring(part['p'])]+[ring(q) for q in part.get('holes',[])],id=b['code'],name=b['name'],part=j,height=part['h'],base=part['base'],kind=part['kind'],method=b['method'],action=b['decision'],basis=b['source'])
write('校園量體.geojson')
with (V/'逐棟評估.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f);w.writerow(['編號','建物或設施','建議','理由','足跡信心','長包絡 m','短包絡 m','投影面積 ㎡','主體參考高 m','頂部最高 m（含屋突或顯示層）','遊戲上方投影長 m（換算）','遊戲上方投影短 m（換算）','研究點位置差 m','方向差 °','資料說明','市府資源及要素序','遊戲原始碼'])
 for b in B:w.writerow([b['code'],b['name'],b['decision'],b['why'],b['quality'],*b['dims'],b['areaM'],b['mainH'],b['height'],*(b['gameDims'] or ['','']),round(b['dist']/D['scale'],1),b.get('ang',''),b['source'],' '.join(b['ref']),b['src']])
# 僅保留公開服務網址及索引，本腳本不存取網路。
with (V/'圖磚索引.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f);w.writerow(['縮放級別','列','欄','左上角 u','左上角 v','國土測繪中心 PHOTO2','國土測繪中心 EMAP'])
 for row in range(112267,112274):
  for col in range(219597,219605):
   urls=['https://wmts.nlsc.gov.tw/wmts/'+layer+'/default/GoogleMapsCompatible/18/'+str(row)+'/'+str(col) for layer in ('PHOTO2','EMAP')]
   w.writerow([18,row,col,(col-219598)*256,(row-112270)*256,*urls])
