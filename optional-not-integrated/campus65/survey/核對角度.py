"""Python 3，僅使用標準函式庫。在解壓後的資料夾執行，從 CSV 重新估計道路方向。"""
from pathlib import Path
import csv, math, json
p=Path(__file__).parent
def csvdata(n):
    with (p/(n+'.csv')).open(encoding='utf-8-sig') as f:
        return list(csv.reader(f))[1:]
def direction(ps):
    xs,ys=zip(*ps)
    vertical=(max(xs)-min(xs))<(max(ys)-min(ys))
    if vertical:xs,ys=ys,xs
    mx,my=sum(xs)/len(xs),sum(ys)/len(ys)
    slope=sum((x-mx)*(y-my) for x,y in zip(xs,ys))/sum((x-mx)**2 for x in xs)
    a=math.degrees(math.atan(slope))
    return (90-a if vertical else a)%180
def diff(x,y):return abs((x-y+90)%180-90)
points={}
for layer,name,u,v,lon,lat in csvdata('道路取樣'):
    points.setdefault((layer,name),[]).append((float(u),float(v)))
directions={k:direction(ps) for k,ps in points.items()}
observed,game={},{}
for r in json.loads((p/'axes.json').read_text(encoding='utf-8'))['routes']:
    n=r['name']
    a=observed[n]=directions['PHOTO2',n]
    (x0,z0),(x1,z1)=r['game'][0],r['game'][-1]
    g=game[n]=math.degrees(math.atan2(z0-z1,x0-x1))%180
    assert abs(a-r['A']['theta'])<1e-6
    if r['M']:assert abs(directions['EMAP',n]-r['M']['theta'])<1e-6
    print(n, '圖面 %.2f°   遊戲 %.2f°'%(a,g))
pairs=csvdata('道路夾角')
for n,m,a,g,delta,err in pairs:
    assert abs(diff(observed[n],observed[m])-float(a))<=.00501
    assert abs(diff(game[n],game[m])-float(g))<=.00501
assert len(pairs)==55
count=0
for row in csvdata('地標核對'):
    if row[11]:
        assert abs(diff(float(row[9])-observed['八德道西段'],float(row[10]))-float(row[11]))<.05001
        count+=1
print('核對完成，共 %d 組道路夾角及 %d 處地標方向差。'%(len(pairs),count))
