/** 可審查的獨立產物。普通 vite build 不載入這份設定或試走模型。 */
import { defineConfig } from 'vite';
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import normal from './vite.config.js';

const root = resolve('optional-not-integrated/campus65/model');
const preview = createRequire(import.meta.url)(resolve(root,'walk/build.cjs'));
const candidate = name => resolve('src/campus65', name+'.js');
const legacy = /\/world\/(terrain\/(fountain|campus-roads)|environment\/grass)\.js$/;

export default defineConfig(env=>{
  if(env.mode!=='campus65') throw Error('請用 npm run build:campus65 建置');
  const config=normal(env);
  config.build.outDir='dist/campus65';
  config.plugins=[{
    name:'campus65', enforce:'pre',
    transformIndexHtml(html) {
      return html.replace('<title>蓋亞造界</title>','<title>蓋亞造界 · Campus65 整合預覽</title>')
        .replace('class="ribbon">政大百年慶版','class="ribbon">Campus65 整合預覽')
        .replace('© 2026 GaiaCraft．依照片手工建模，建築比例與距離為示意','© 2026 GaiaCraft．進度只存在此瀏覽器，預覽版獨立存檔');
    },
    resolveId(id, importer) {
      if(id==='virtual:campus65') return '\0campus65';
      if(!importer || !id.startsWith('.')) return;
      const path=resolve(importer,'..',id);
      // 正式版各舊地形模組在 import 時立即建模。只替換山下，保留角色、房間和系統載入順序。
      if(importer===resolve('src/main.js')){
        if(id==='./world/buildings/index.js') return candidate('buildings');
        if(id==='./world/terrain/ground.js') return candidate('install');
        if(id==='./world/zones.js'||id==='./world/lots.js'||id.startsWith('./world/terrain/')) return '\0skip-downhill';
      }
      if(legacy.test(path)) return candidate('terrain');
    },
    transform(code,id) {
      if(id===resolve('src/main.js')) {
        const entry="import './systems/baozhong/index.js';";
        if(!code.includes(entry)) this.error('找不到包種茶節入口');
        return code.replace(entry,"import './campus65/festival.js';\n"+entry);
      }
    },
    async load(id) {
      if(id==='\0skip-downhill') return 'export {}';
      if(id!=='\0campus65') return;
      // 和試走版共用建模轉接，不打包第二套 Three、引擎、主角或試走介面。
      const result=await build({absWorkingDir:root,write:false,bundle:true,format:'esm',platform:'browser',
        external:['three'],plugins:[preview],metafile:true,
        stdin:{resolveDir:root,contents:`
          export {build} from './walk/site.js';
          export {setLionActor} from './walk/adapt.js';
          export {hit,ground,worldX,worldZ,baseX,baseZ,walls,chunks,detail,xy} from './walk/kit.js';
          export {within} from './walk/guide.js';
          export {places,paths} from './walk/places.js';
          export {roads,waterways,drives} from './walk/landscape.js';
          export {roadPlan} from './walk/road-surfaces.js';
          export {default as D} from './walk/base.json';
        `}});
      for(const path of Object.keys(result.metafile.inputs)) if(path!=='<stdin>') this.addWatchFile(resolve(root,path));
      return result.outputFiles[0].text;
    }
  }];
  return config;
});
