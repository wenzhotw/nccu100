"""python3 foothills.py 臺北市20MDEM.zip > foothills.json。只取政大指南溪南側與景美溪附近，不發布原始檔。"""
from math import sin, cos, tan, radians, floor, atan, sinh, sqrt
import json, sys, zipfile

# 白模圖磚原點與遊戲相對旋轉見 mass/README.md 及 walk/kit.js。經緯度轉 TWD97 二度分帶。
def tm2(lon, lat):
    a, f = 6378137, 1 / 298.257222101
    e2 = f * (2 - f)
    e4, e6 = e2 ** 2, e2 ** 3
    n = a / sqrt(1 - e2 * sin(lat) ** 2)
    t = tan(lat) ** 2
    c = e2 * cos(lat)**2 / (1 - e2)
    d = (lon - radians(121)) * cos(lat)
    m = a * ((1-e2/4-3*e4/64-5*e6/256)*lat
        - (3*e2/8+3*e4/32+45*e6/1024)*sin(2*lat)
        + (15*e4/256+45*e6/1024)*sin(4*lat) - 35*e6/3072*sin(6*lat))
    east = 250000 + .9999*n*(d + (1-t+c)*d**3/6 + (5-18*t+t*t+72*c-58*e2/(1-e2))*d**5/120)
    north = .9999*(m + n*tan(lat)*(d*d/2 + (5-t+9*c+4*c*c)*d**4/24 + (61-58*t+t*t+600*c-330*e2/(1-e2))*d**6/720))
    return east, north

def project(x, z):
    a = radians(11.52)
    k = 0.8 * 0.5412727683501286
    u = 590 + (x*cos(a)-z*sin(a))/k
    v = 485 + (z*cos(a)+x*sin(a))/k
    lon = radians(360*((219601*256+u-768)/2**26-.5))
    lat = atan(sinh(radians(360*(.5-(112272*256+v-512)/2**26))))
    return tm2(lon, lat)

def read(path):
    data = {}
    with zipfile.ZipFile(path) as archive:
        for name in archive.namelist():
            if name.endswith('.grd'):
                with archive.open(name) as file:
                    for line in file:
                        e, n, h = line.split()
                        data[int(e), int(n)] = float(h)
    return data


if __name__ == '__main__':
    data = read(sys.argv[1])
    # 白模座標只涵蓋約一公里，使用局部仿射座標。包含堤外灘地，以供堤線取樣。
    p = project(0, 0)
    dx, dz = ([round((b-a)/100, 7) for a, b in zip(p, project(x, z))] for x,z in [(100,0),(0,100)])
    limits = [project(x, z) for x in [-240, 410] for z in [-160, 410]]
    east, north = zip(*limits)
    lo = [20*floor(min(v)/20)-20 for v in [east,north]]
    hi = [20*floor(max(v)/20)+40 for v in [east,north]]
    rows = [[round(data[e,n]*100) for e in range(lo[0],hi[0]+1,20)] for n in range(lo[1],hi[1]+1,20)]
    print(json.dumps(dict(
        source='內政部地政司，2026 年版全臺灣 20 公尺網格數值地形模型 DTM 資料，分幅臺北市。政府資料開放授權條款第 1 版。https://data.gov.tw/dataset/178729',
        description='TWD97 TM2 121，西南角起由西往東、由南往北，高程以公分記錄。dx、dz 是白模座標轉平面公尺的增量。',
        cell=20, origin=lo, ref=list(map(lambda i:round(i,3),p)), dx=dx, dz=dz, cm=rows),
        ensure_ascii=False, separators=(',',':')).replace('],[','],\n['))
