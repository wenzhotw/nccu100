/**
 * 天空、太陽光、天光與雲。
 *
 * 整片天空只有一個球、一次繪製：藍天漸層、高空絲狀雲、太陽、遠方雲塔、近處散雲都在同一個著色器裡。
 * 雲的形狀在 clouds.js，開場時畫好一張貼圖。
 */
import * as THREE from 'three';
import { MOBILE, renderer, scene } from '../../core/engine.js';
import { noiseTexture, paintClouds } from './clouds.js';
import { registerSky } from '../../core/rooms.js';

/* ---------- sky, light, clouds ---------- */
const SUN=new THREE.Vector3(0.72,0.6,0.34).normalize();
const clouds=paintClouds(renderer,SUN,MOBILE?3072:4096);
clouds.paint();
renderer.domElement.addEventListener('webglcontextrestored',()=>clouds.paint());   // 顯示卡重置後貼圖會空掉
/** t：秒，雲靠它慢慢飄；gloom：0 晴天、1 下雨（systems/weather 調整） */
const skyU={sunDir:{value:SUN},t:{value:0},gloom:{value:0},cloudT:{value:clouds.texture},noiseT:{value:noiseTexture()}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(450,32,16),new THREE.ShaderMaterial({
  side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU,
  vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:`
    varying vec3 vP;
    uniform vec3 sunDir;
    uniform float t,gloom;
    uniform sampler2D cloudT,noiseT;
    const vec3 HAZE=vec3(.64,.82,.93);
    // 從雲的貼圖取一層：回傳（受光程度、不透明度、靠邊緣的程度）
    vec3 layer(vec2 uv,vec2 band,float lo,float hi){
      vec4 k=texture2D(cloudT,vec2(uv.x,clamp(uv.y,.004,.996)*.5+band.x));
      float a=smoothstep(lo,hi,k.a);
      return vec3(k.r/max(k.a,.02),a,1.0-smoothstep(.55,1.0,k.a));
    }
    void main(){
      vec3 d=normalize(vP);
      float h=clamp(d.y,0.0,1.0), el=degrees(asin(clamp(d.y,-1.0,1.0))), az=atan(d.x,d.z)*.15915494;
      float s=max(dot(d,sunDir),0.0);
      // 天色：地平線接上遠山的霧，往上很快變成深藍
      vec3 c=mix(HAZE,vec3(.25,.55,.88),smoothstep(0.0,.26,h));
      c=mix(c,vec3(.055,.23,.62),smoothstep(.16,.92,h));
      // 高空的絲狀雲：順著風拉長
      vec2 p=d.xz/(h+.16);
      p=vec2(p.x*.8+p.y*.6,p.y*.8-p.x*.6);
      float w=texture2D(noiseT,p*vec2(.05,.05)+vec2(t*.0006,0.0)).r;
      float c1=texture2D(noiseT,vec2(p.x*.045,p.y*.30)+vec2(t*.0009,w*.35)).r;
      float ci=smoothstep(.50,.80,c1*.72+w*.38)*smoothstep(.10,.34,h)*.62;
      c=mix(c,vec3(.80,.90,.97),ci);
      // 太陽：外圈大片暖光、中圈、日輪
      vec3 warm=vec3(1.0,.88,.66);
      c=mix(c,warm,pow(s,7.0)*.34+pow(s,60.0)*.30);
      c+=vec3(1.0,.95,.82)*smoothstep(.99915,.99955,s)*1.3;
      // 撕開雲邊用的細雜訊
      vec2 q=(texture2D(noiseT,vec2(az*14.0,el*.07)).rg-.5);
      vec2 tear=q*vec2(.0042,.03);
      vec3 lit=mix(vec3(.93,.95,.95),vec3(1.0,.93,.80),pow(s,3.0)*.8), dark=mix(vec3(.36,.52,.74),vec3(.52,.55,.66),pow(s,3.0)*.7);
      // 遠方雲塔：越靠地平線越融進霧裡，才有好幾十公里遠的感覺
      vec3 f=layer(vec2(az+t*.000045,(el+2.0)/48.0)+tear,vec2(0.0),.30,.62);
      vec3 fc=mix(dark,lit,smoothstep(.12,.92,f.x));
      fc+=warm*f.z*pow(s,10.0)*.30;   // 逆光的亮邊
      fc=mix(fc,HAZE,(1.0-smoothstep(1.0,20.0,el))*.72);
      c=mix(c,fc,f.y*smoothstep(-1.0,5.0,el));
      // 近處散雲：飄得快一點，跟遠方雲塔錯開
      vec3 g=layer(vec2(az+t*.00016,(el-26.0)/42.0)+tear*vec2(1.3,.8),vec2(.5),.28,.80);
      vec3 gc=mix(dark*vec3(1.15,1.1,1.05),lit,smoothstep(.10,.85,g.x))+warm*g.z*pow(s,10.0)*.22;
      c=mix(c,gc,g.y*.96*step(26.2,el)*step(el,67.5));
      // 下雨：整片壓成灰藍，雲塔還留著一點輪廓
      float lum=dot(c,vec3(.3,.5,.2));
      c=mix(c,vec3(.40,.46,.53)*(.55+.45*lum+.12*d.y),gloom);
      gl_FragColor=vec4(c,1.0);
      #include <encodings_fragment>
    }`
}));
sky.frustumCulled=false;
sky.renderOrder=-1;
scene.add(sky);
const hemi=new THREE.HemisphereLight('#bfe0ff','#a89a7a',0.74);
scene.add(hemi);
const sun=new THREE.DirectionalLight('#fff1d4',1.7);
sun.castShadow=true;
sun.shadow.mapSize.set(MOBILE?1024:2048,MOBILE?1024:2048);   // 手機用 1024，省 12 MB 顯示記憶體
const sc=sun.shadow.camera;
sc.left=-34;
sc.right=34;
sc.top=34;
sc.bottom=-34;
sc.near=1;
sc.far=170;
sun.shadow.bias=-0.0006;
sun.shadow.normalBias=0.04;
scene.add(sun);
scene.add(sun.target);
registerSky([sky,hemi,sun,sun.target]);   // 借給山上校區教學區用（core/rooms.js）

export { SUN, hemi, sky, skyU, sun };
