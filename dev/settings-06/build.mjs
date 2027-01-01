// 僅在私人包接入文字顯示層。原始來源、規則、版本與公開建置保持原樣。
// 若上游接點已移動就中止建置，避免悄悄漏掉部分雙語介面。
import {build} from 'vite';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const here='/dev/settings-06/';
const changes={
  'core/loop.js':[["$('locname').textContent=z;", "$('locname').textContent=tr(z);"]],
  'ui/interaction.js':[[
    'if (action && label.textContent !== action.label) label.textContent = action.label;',
    'if (action) { const display=tr(action.label); if(label.textContent!==display)label.textContent=display; }'
  ]],
  'ui/dialog.js':[
    ['dlgLines=lines;', 'dlgLines=lines.map(tr);'],
    ['typedFull=dlgLines[dlgI];', "typedFull=dlgLines[dlgI]; $('dialog-reading').textContent=dname.textContent+' — '+typedFull;"],
    ['dname.textContent=name;', 'dname.textContent=tr(name);'],
    ['t.textContent=s;', 't.textContent=tr(s);t.dataset.source=s;'],
    ["$('bannerText').textContent=s;", "$('bannerText').textContent=tr(s); $('bannerText').dataset.source=s;"]
  ],
  'ui/choice.js':[['b.textContent = t;', 'b.textContent = tr(t);']],
  'systems/naiwa/index.js':[["g.fillText('奶蛙', x, y + 28);","g.fillText(tr('奶蛙'), x, y + 28);"]],
  'systems/feel.js':['name','miniSub'].map((key,i)=>{
    const label="(ROOMS.current&&ROOMS.current.def&&ROOMS.current.def."+key+")||'室內'";
    const y=i?'W/2+30':'W/2-4';
    return ['mg.fillText('+label+',W/2,'+y+');','mg.fillText(tr('+label+'),W/2,'+y+',W-36);'];
  }),
  'actors/npc.js':[
    // At interaction range the real Talk prompt takes over from the wide invitation.
    ['n.sp.say(sameSide&&dP<40&&dlg.hidden?n.bubble:',"n.sp.say(sameSide&&dP<40&&dlg.hidden&&!(n.id==='bz26-host'&&dP<=2.9)?n.bubble:"],
    ['function nameTag(label,col){ return textSprite(512,112,(g,w,h)=>{','function nameTag(source,col){ return textSprite(512,112,(g,w,h)=>{ const label=tr(source);'],
    ['g.fillText(label,w/2,h/2+2);','g.fillText(label,w/2,h/2+2,w-45);'],
    ["function speech(){ let text='';","function speech(){ let original='';"],
    ['(720,190,(g,w,h)=>{ if(!text)', '(720,190,(g,w,h)=>{ const text=tr(original); if(!text)'],
    ['if(t!==text){ text=t;', 'if(t!==original){ original=t;'],
    ['g.fillText(text,w/2,70);','g.fillText(text,w/2,70,w-64);']
  ],
  'systems/items.js':[['let mapFontRevision=0;', 'let mapFontRevision=0; preference.listen(()=>{mapFontRevision++; if(!$(\'mapw\').hidden)drawMap();});']],
  'systems/map-painter.js':[
    ["function drawBase(c, shapes) {\n    const g=c.getContext('2d'),",
     "function drawBase(c, shapes) {\n    const g=mapContext(c.getContext('2d')),"]
  ],
  'systems/save.js':[["confirm('確定要清除存檔、從頭開始嗎？')","confirm(choose('確定要清除存檔、從頭開始嗎？','Delete your saved progress and start over?'))"]],
  'ui/install-hint.js':[['w.innerHTML = ios', 'w.innerHTML = english() ? installHelp(ios) : ios']]
};
const seen=new Set();
await build({root,configFile:false,base:'./',build:{
  target:'es2020',outDir:'dist/settings',emptyOutDir:true,chunkSizeWarningLimit:3000
},plugins:[{name:'private-language-settings',enforce:'pre',
  transform(code,id){
    if(!id.startsWith(root+'src/'))return;
    const file=id.slice((root+'src/').length);
    if(file==='main.js'){seen.add(file);return code+"\nimport '"+here+"settings.js';\n";}
    if(!Object.hasOwn(changes,file))return;
    for(const [key,value] of changes[file]){
      if(code.split(key).length!==2)throw Error('Unexpected source in '+file+' at '+key);
      code=code.replace(key,()=>value);
    }
    seen.add(file);
    return "import {tr,preference,choose,english,mapContext,installHelp} from '"+here+"locale.js';\n"+code;
  },
  generateBundle(){if(seen.size!==1+Object.keys(changes).length)throw Error('Missing language bindings');}
}]});
