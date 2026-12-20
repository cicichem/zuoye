'use strict';
(() => {
const by=id=>document.getElementById(id);
let hasGeneratedRule=false;
const node=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
const button=(text,fn)=>{const b=node('button',text);b.type='button';b.onclick=fn;return b};
const read=(k,fallback)=>{try{return JSON.parse(localStorage.getItem('brickshop.'+k))??fallback}catch{return fallback}};
const write=(k,v)=>localStorage.setItem('brickshop.'+k,JSON.stringify(v));
const fields=['trigger','cm','pickColor','pickAction','rule'];
const kinds={light:'灯光',sound:'声音',combo:'声光组合'};
const pics={light:'px-scene-nightlight',sound:'px-scene-stage',combo:'px-scene-magic'};
const colors=['#ffca69','#afc8ff','#f5a0bd','#ade1ce','#c8b0ff'];
const light=by('panel-custom'),library=by('panel-scenes'),device=by('panel-device'),bench=by('benchBody');
[light,library,device].forEach(n=>{n.removeAttribute('role');n.removeAttribute('aria-labelledby');bench.append(n)});
const studio=by('labStudio'),board=document.querySelector('.lab-board'),side=document.querySelector('.studio-side');
const chooser=node('section',undefined,'mode-picker'),pickTitle=node('h1','选择工作模式');
chooser.append(pickTitle,side.querySelector('.module-grid'));studio.prepend(chooser);
const topbar=node('div',undefined,'studio-topbar'),changeMode=button('切换模式',()=>showStudio(true));
topbar.append(side.querySelector('.studio-heading'),changeMode,side.querySelector('.studio-actions'));board.prepend(topbar);
board.append(document.querySelector('.feedback'));side.remove();
device.append(document.querySelector('.site-meta'));
let kind='light',pane=1,workId=null,pos=0,verified=false;
const works=()=>read('works',[]);
const dialog=by('workDialog'),body=by('dialogBody');
let clean=()=>{};
function modal(title){dialog.classList.remove('project-sheet');by('dialogTitle').translate=true;clean();clean=()=>{};by('dialogTitle').textContent=title;body.replaceChildren();if(!dialog.open)dialog.showModal();return body}
by('closeWorkDialog').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{clean();clean=()=>{}});
function input(label,type='text',value=''){const l=node('label',label),i=node('input');i.type=type;i.value=value;l.append(i);return [l,i]}
function select(label,choices,value){const l=node('label',label),i=node('select');for(const x of choices)i.add(new Option(x,x));i.value=value||choices[0];l.append(i);return [l,i]}
function photoUrl(asset){return 'art/'+asset+'.webp'}
function mediaDB(){return new Promise((resolve,reject)=>{const q=indexedDB.open('brickshop-media',1);q.onupgradeneeded=()=>q.result.createObjectStore('files');q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})}
async function fileIO(id,file){const db=await mediaDB();return new Promise((resolve,reject)=>{const tx=db.transaction('files',file?'readwrite':'readonly'),store=tx.objectStore('files'),req=file?store.put(file,id):store.get(id);tx.oncomplete=()=>{db.close();resolve(req.result)};tx.onerror=()=>{db.close();reject(tx.error)}})}
const tones={'星光铃':[523,659,784],'小火车':[330,392,330,440],'海浪':[220,262,294,262],'庆祝号角':[392,523,659,784],
'消防警笛':[660,880,660,880],'警车巡逻':[520,780,520,780],'火箭出发':[110,220,440,880],'飞机起航':[196,247,330,440],
'森林清晨':[784,1047,988,784],'细雨滴答':[440,349,523,392],'溪流潺潺':[294,330,392,349],'篝火噼啪':[110,165,147,196],
'魔法咒语':[659,831,988,1319],'水晶回响':[1047,1319,1568,1319],'宝藏开启':[392,494,587,784],'幽灵小屋':[196,208,233,196],
'生日派对':[392,392,440,392,523,494],'早安闹钟':[880,660,880,660],'门铃叮咚':[659,523],'睡前摇篮':[330,392,440,392,330]};
const soundCatalog=Object.keys(tones).map((name,i)=>({name,group:i<4?'精选':i<8?'交通工具':i<12?'自然环境':i<16?'幻想情景':'日常生活',art:['star','stage','ocean','party','firetruck','police','rocket','airplane','forest','wave','ocean','campfire','magic','crystal','treasure','ghost','candle','sun','home','moon'][i]}));
let soundGroup='全部',soundQuery='';
let tone='星光铃',audioCtx,voices=[],armed=false,near=false;
function stop(){voices.forEach(v=>{try{v.stop()}catch{}});voices=[]}
function ring(){stop();audioCtx??=new AudioContext();audioCtx.resume();tones[tone].forEach((f,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain(),start=audioCtx.currentTime+i*.2;o.frequency.value=f;o.type='sine';g.gain.setValueAtTime(.001,start);g.gain.exponentialRampToValueAtTime(.16,start+.02);g.gain.exponentialRampToValueAtTime(.001,start+.35);o.connect(g).connect(audioCtx.destination);o.start(start);o.stop(start+.36);voices.push(o)})}
new MutationObserver(()=>{const d=parseFloat(by('distance').textContent),inside=Number.isFinite(d)&&d<=Number(by('cm').value);if(armed&&inside&&!near&&kind!=='light')ring();near=inside}).observe(by('distance'),{childList:true,characterData:true,subtree:true});
let soundInput='';
const sound=node('section',undefined,'sound-box');bench.prepend(sound);
function runSound(sensor=false){armed=sensor;near=false;if(sensor){audioCtx??=new AudioContext();audioCtx.resume()}else ring();if(kind==='combo'){const cmd=sensor?withTrigger(by('pickColor').value+by('pickAction').value):by('pickColor').value+by('pickAction').value; if(cmd){previewCommand(cmd);if(live())void send(cmd)}}}
function soundPanel(){if(pane===2){soundScenePanel();return}sound.replaceChildren();

if(pane===1&&kind==='sound'){
 const [tr,t]=select('触发条件',['持续执行','距离感应'],by('trigger').value==='sensor'?'距离感应':'持续执行'),[dl,d]=input('距离阈值（cm）','number',by('cm').value);dl.hidden=t.value!=='距离感应';d.min=2;d.max=100;t.onchange=()=>{by('trigger').value=t.value==='距离感应'?'sensor':'always';dl.hidden=t.value!=='距离感应';updateBuilder()};d.onchange=()=>{d.value=Math.max(2,Math.min(100,+d.value||5));by('cm').value=d.value;updateBuilder()};sound.append(tr,dl,button('应用声音规则',()=>runSound(t.value==='距离感应')));
 const [desc,text]=input('用文字描述声音规则','text',soundInput);text.placeholder='例如：靠近 10 厘米时播放星光铃';text.oninput=()=>soundInput=text.value;sound.append(desc);
 if(window.SpeechRecognition||window.webkitSpeechRecognition)sound.append(button('语音描述',()=>dictate(text)));
 sound.append(button('预览声音规则',()=>{const chosen=Object.keys(tones).find(k=>(text.value.includes(k)||text.value.toLowerCase().includes((window.brickEnglish?.(k)||k).toLowerCase()))),cm=text.value.match(/(\d+)\s*(?:厘米|cm)/i);modal('声音规则预览');if(!chosen||(cm&&(+cm[1]<2||+cm[1]>100))){body.append(node('p','请填写声音场景名称，感应距离应在 2–100 cm 之间。'));return}body.append(node('p',(cm?'距离 ≤ '+cm[1]+' cm':'持续执行')+' · '+chosen),button('确认应用',()=>{tone=chosen;by('trigger').value=cm?'sensor':'always';if(cm)by('cm').value=cm[1];updateBuilder();runSound(!!cm);dialog.close();soundPanel()}))}));
}}
let comboPage='light';
const comboTabs=node('nav',undefined,'combo-tabs');
for(const [value,label] of [['light','灯光场景'],['sound','声音场景']])comboTabs.append(button(label,()=>{comboPage=value;bench.scrollTop=0;if(window.nodeConsoleReady)showHardwareTab('scenes');else paintBench()}));
bench.before(comboTabs);
function soundScenePanel(){
 const catalog=node('div',undefined,'panel catalog'),intro=library.querySelector('.scene-intro').cloneNode(true);
 intro.querySelector('h2').textContent='声音场景';const status=intro.querySelector('p');status.removeAttribute('id');status.textContent=tone+' · 点击卡片试听';
 intro.querySelector('.tag').textContent='5 / 20';
 const tools=node('div',undefined,'catalog-tools'),groups=node('div',undefined,'pills'),search=node('input');
 search.type='search';search.placeholder='搜索声音或场景';search.value=soundQuery;
 const list=node('div');
 for(const label of ['全部','精选','交通工具','自然环境','幻想情景','日常生活']){const b=button(label,()=>{soundGroup=label;soundScenePanel()});b.classList.toggle('active',label===soundGroup);b.setAttribute('aria-pressed',String(label===soundGroup));groups.append(b)}
 function results(){
  list.querySelectorAll('.scene-grid').forEach(g=>railObserver.unobserve(g));list.replaceChildren();
  const matches=soundCatalog.filter(v=>(soundGroup==='全部'||soundGroup===v.group)&&(v.name.includes(soundQuery)||(window.brickEnglish?.(v.name)||'').toLowerCase().includes(soundQuery.toLowerCase())));
  for(const group of new Set(matches.map(v=>v.group))){
   const items=matches.filter(v=>v.group===group),title=node('h3',group,'scene-group'),grid=node('div',undefined,'scene-grid');
   title.append(node('small',String(items.length).padStart(2,'0')));
   for(const item of items){
    const card=button('',()=>{tone=item.name;ring();if(window.nodeConsoleReady){by('responseNodeValue').textContent=tone;soundSelect.value=tone}status.textContent='正在试听 · '+tone;list.querySelectorAll('[data-scene]').forEach(b=>b.setAttribute('aria-pressed',String(b===card)))});
    card.dataset.scene=item.name;card.setAttribute('aria-pressed',String(tone===item.name));
    const label=node('span',undefined,'scene-button-label'),stage=node('span',undefined,'model-stage'),caption=node('span',undefined,'model-caption'),img=new Image();
    img.alt='';img.src=photoUrl('doodle-sound-'+soundCatalog.indexOf(item));
    stage.append(img);caption.append(node('span',item.name),node('small',item.group+' · 试听'));label.append(stage,caption);card.append(label);grid.append(card)
   }
   list.append(title,grid);attachRail(title,grid,group)
  }
  if(!matches.length)list.append(node('p','没有匹配的声音场景。'))
 }
 sound.querySelectorAll('.scene-grid').forEach(g=>railObserver.unobserve(g));
 search.oninput=()=>{soundQuery=search.value;results()};tools.append(groups,search);catalog.append(intro,tools,list,button('停止试听',stop),button('应用所选声音',()=>runSound(by('trigger').value==='sensor')));sound.replaceChildren(catalog);results()
}
function paintBench(){document.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind===kind)));document.querySelectorAll('[data-pane]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.pane===pane)));
comboTabs.hidden=kind!=='combo'||pane!==2;[...comboTabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===(comboPage==='light'?0:1))));sound.classList.toggle('sound-catalog',pane===2);light.hidden=pane!==1||kind==='sound';library.hidden=pane!==2||kind==='sound'||(kind==='combo'&&comboPage==='sound');device.hidden=pane!==3;sound.hidden=(kind==='combo'&&pane===1)||pane===3||kind==='light'||(kind==='combo'&&pane===2&&comboPage==='light');if(!sound.hidden)soundPanel();
light.dataset.soundOnly=String(kind==='sound');const current=album().find(w=>w.id===workId);by('activeWork').translate=!current||!!current.sample||current.name==='未命名作品';by('activeWork').textContent=current?.name||'未命名作品';by('workDate').textContent=localDate(current?.updated||Date.now());if(window.nodeConsoleReady)syncNodeConsole()}
document.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{stop();armed=false;kind=b.dataset.kind;pane=1;bench.scrollTop=0;showStudio(true,true);paintBench()});document.querySelectorAll('[data-pane]').forEach(b=>b.onclick=()=>{pane=+b.dataset.pane;bench.scrollTop=0;paintBench()});
by('sceneList').addEventListener('click',e=>{const name=e.target.closest('[data-scene]')?.dataset.scene,sc=scenes.find(x=>x.name===name);if(sc){by('pickColor').value=sc.effect.slice(0,2);by('pickAction').value=sc.effect.slice(2);if(!window.nodeConsoleReady)by('trigger').value='always';if(kind==='combo')ring()}});
function showStudio(on,chosen=false){by('labStudio').classList.toggle('picking',on&&!chosen);by('labStudio').hidden=!on;document.querySelector('#page-home .hero').hidden=on;document.querySelector('.lab-entry').hidden=on;window.scrollTo(0,0)}
by('maker').value=read('maker','');by('rememberMaker').checked=!!by('maker').value;
by('localEntry').onsubmit=e=>{e.preventDefault();write('maker',by('rememberMaker').checked?by('maker').value.trim():'');if(!restricted()){history.pushState({studio:true},'', '#lab');showStudio(true)}};
by('exitLab').hidden=true;
by('exitLab').onclick=()=>{history.replaceState(null,'',location.pathname+location.search);showStudio(false)};
window.addEventListener('popstate',()=>{switchTab('home');showStudio(location.hash==='#lab'&&!restricted())});
function enterEditor(chosen=false){switchTab('home');if(restricted())return;history.replaceState({studio:true},'','#lab');showStudio(true,chosen);paintBench()}
let toastTimer,toastHideTimer;
const savedToast=node('div','√ 已成功保存','saved-toast');savedToast.setAttribute('role','status');savedToast.setAttribute('aria-live','polite');document.body.append(savedToast);
function showSaved(){
 clearTimeout(toastTimer);clearTimeout(toastHideTimer);
 savedToast.textContent=document.documentElement.lang==='en'?'√ Saved successfully':'√ 已成功保存';
 savedToast.hidden=false;savedToast.classList.add('visible');
 toastTimer=setTimeout(()=>{savedToast.classList.remove('visible');toastHideTimer=setTimeout(()=>{savedToast.hidden=true},450)},1800)
}
function currentConfig(){return {kind,tone,hasGeneratedRule,reactionDelay,chatHistory,receiveHardware,timingHardware,microphoneThreshold,scene:selectedScene?.effect===by('pickColor').value+by('pickAction').value?selectedScene.name:null,values:fields.map(f=>by(f).value),preset:by('demoPreset').value,color:by('demoColor').value,mode:demo.mode}}
function persistCurrent(patch={}){
 const all=works(),old=all.find(w=>w.id===workId)||album().find(w=>w.id===workId);
 const w={...old,id:old?.id||crypto.randomUUID(),name:old?.name||'未命名作品',author:old?.author||by('maker').value.trim(),sample:false,updated:Date.now(),config:currentConfig(),...patch};
 write('works',[w,...all.filter(x=>x.id!==w.id)]);workId=w.id;pos=0;paintBench();return w
}
function fresh(){
 modal('我的作品命名');
 const [label,name]=input('作品名称','text','');name.maxLength=40;name.placeholder='未命名作品';
 const form=node('form');form.append(label,button('创建作品',()=>form.requestSubmit()));
 form.onsubmit=e=>{e.preventDefault();workId=null;hasGeneratedRule=false;stopMicrophone();receiveHardware='auto';timingHardware='delay';nodePositions=[{x:.17,y:.48},{x:.5,y:.48},{x:.83,y:.48}];changeDelay(0);chatHistory=[];chatLog.replaceChildren();kind='light';pane=1;tone='星光铃';armed=false;stop();['always',5,'红色','常亮',''].forEach((v,i)=>by(fields[i]).value=v);updateBuilder();invalidateAIDraft();persistCurrent({name:name.value.trim()||'未命名作品'});dialog.close();enterEditor()};
 body.append(form);name.focus()
}
by('newWork').onclick=by('addProject').onclick=fresh;
by('saveWork').onclick=()=>{persistCurrent();showSaved()};
async function editCurrent(){
 modal('编辑作品信息');
 const old=works().find(w=>w.id===workId)||album().find(w=>w.id===workId);
 const [label,name]=input('作品名称','text',old?.name||'');name.maxLength=40;name.placeholder='未命名作品';
 const story=node('textarea');story.value=old?.story||'';story.placeholder='写下作品故事';story.setAttribute('aria-label','作品故事');
 const [photoLabel,photo]=input('作品照片','file');photo.accept='image/*';
 const image=new Image();image.className='photo';image.alt='';image.src=old?.image||officialImage(0);
 let previewUrl;
 const previousCleanup=clean;clean=()=>{previousCleanup();if(previewUrl)URL.revokeObjectURL(previewUrl)};
 if(old?.photo){try{const blob=await fileIO(old.photo);if(blob&&dialog.open){previewUrl=URL.createObjectURL(blob);image.src=previewUrl}}catch{}}
 photo.onchange=()=>{if(!photo.files[0])return;if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=URL.createObjectURL(photo.files[0]);image.src=previewUrl};
 const form=node('form'),save=button('保存',()=>form.requestSubmit()),message=node('p','', 'report-foot');
 form.append(label,node('h3','作品故事'),story,photoLabel,image,message,save);
 form.onsubmit=async e=>{e.preventDefault();save.disabled=true;try{
  const patch={name:name.value.trim()||'未命名作品',story:story.value};
  if(photo.files[0]){const key=(workId||crypto.randomUUID())+'-photo-'+crypto.randomUUID();await fileIO(key,photo.files[0]);patch.photo=key}
  persistCurrent(patch);dialog.close();showSaved()
 }catch{message.textContent='保存失败，请重试。';save.disabled=false}};
 body.append(form);name.focus()
}
const editProject=button('',editCurrent);editProject.id='editProject';editProject.title='编辑作品信息';editProject.setAttribute('aria-label','编辑作品信息');
editProject.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 4 5 5M4 20l5-1L21 7a2 2 0 0 0-5-5L4 14z"/></svg>';
by('activeWork').insertAdjacentElement('afterend',editProject);
function openWork(w){hasGeneratedRule=w.config.hasGeneratedRule??true;stopMicrophone();receiveHardware=w.config.receiveHardware||'auto';timingHardware=w.config.timingHardware||'delay';microphoneThreshold=w.config.microphoneThreshold||25;by('microphoneThreshold').value=microphoneThreshold;by('microphoneThresholdLabel').textContent=microphoneThreshold+'%';nodePositions=[{x:.17,y:.48},{x:.5,y:.48},{x:.83,y:.48}];changeDelay(w.config.reactionDelay||0);chatHistory=[];chatLog.replaceChildren();for(const m of w.config.chatHistory||[])addChat(m.role,m.text,m);workId=w.id;kind=w.config.kind;tone=w.config.tone;fields.forEach((f,i)=>by(f).value=w.config.values[i]);invalidateAIDraft();updateBuilder();setDemo({preset:w.config.preset,color:w.config.color,mode:w.config.mode,name:w.name});pane=1;dialog.close();enterEditor()}
const officialCodes=["10305", "10332", "10316", "21325", "10350", "10312", "10297", "10326", "10270", "10278", "21318", "21330", "21338", "21343", "10333", "10320", "10318", "10327", "21335", "21322"];
const officialImage=i=>photoUrl('lego-'+officialCodes[i%officialCodes.length]);
if(!read('officialPhotosMigrated',false)){const existing=works();write('previousProjectPhotos',existing.map(w=>({id:w.id,image:w.image,photo:w.photo})));write('works',existing.map((w,i)=>{const next={...w,image:officialImage(i)};delete next.photo;return next}));write('officialPhotosMigrated',true)}
const demoSets=[
{id:'demo-lego-10305',name:'雄狮骑士的城堡 · 10305',type:'套装',qty:1,color:'灰色',shape:'城堡',code:'10305',image:photoUrl('lego-10305'),uploaded:3,sample:true},
{id:'demo-lego-10332',name:'中世纪城市广场 · 10332',type:'套装',qty:1,color:'多色',shape:'建筑',code:'10332',image:photoUrl('lego-10332'),uploaded:2,sample:true},
{id:'demo-lego-10316',name:'幽谷 · 10316',type:'套装',qty:1,color:'多色',shape:'建筑',code:'10316',image:photoUrl('lego-10316'),uploaded:1,sample:true}];
if(!read('demoSetsSeeded',false)){const existing=read('bricks',[]);write('bricks',[...existing,...demoSets.filter(x=>!existing.some(y=>y.id===x.id||y.code===x.code))]);write('demoSetsSeeded',true)}
const samples=[
 ['云端升降屋','light','sensor',12,'黄色','常亮','星光铃','让楼层像手风琴一样升起，给高处的施工队点亮一盏灯。'],
 ['落日街区','light','always',5,'橙色','呼吸','星光铃','把日落时分的彩色街区装进画框。'],
 ['垂直街市','combo','sensor',8,'紫色','闪烁','庆祝号角','层层叠起的小店在夜晚开启声光招牌。'],
 ['创作者公寓','sound','sensor',15,'白色','常亮','星光铃','从画室到录音棚，为每层工作室留下声音。'],
 ['屋顶养蜂学校','combo','sensor',10,'黄色','呼吸','海浪','用柔和的光和提示音欢迎来到屋顶花园的访客。']
].map(([name,kind,trigger,cm,color,action,tone,story],i)=>({
 id:'album-example-'+i,name,story,sample:true,image:officialImage(i),updated:new Date(2026,10,22+i,12).getTime(),
 config:{kind,tone,values:[trigger,cm,color,action,''],preset:'custom',color,mode:{'常亮':'on','呼吸':'breath','闪烁':'blink'}[action]}
}));
const studyNames='信标塔|拱桥|滑翔机|夜班列车|峡谷栈道|车站|穹顶展馆|时钟塔|帆船|探测车|山门|风车|晶体山|双塔剧院|通讯站'.split('|');
studyNames.forEach((name,i)=>{
 const base=samples[i%5];
 samples.push({...base,id:'study-'+i,name,story:'',image:officialImage(i+5),updated:new Date(2026,10,1+i,12).getTime()})
});
function album(){const saved=works().map((w,i)=>({...w,image:officialImage(i)}));return [...saved,...samples.filter(s=>!saved.some(w=>w.id===s.id))]}
function ruleText(w){const {kind,tone,values:[trigger,cm,color,action,description]}=w.config;
 return [trigger==='sensor'?'当物体进入 '+cm+' cm 范围时':'作品启动后',kind==='sound'?'播放「'+tone+'」':color+action+(kind==='combo'?'，同步播放「'+tone+'」':''),trigger==='sensor'&&kind!=='sound'?'离开感应范围后关灯。':''].filter(Boolean).join('，').replace('，。','。').replace(/。?$/,'。')}
function localDate(t){return new Date(t).toLocaleDateString('zh-CN',{year:'numeric',month:'2-digit',day:'2-digit'})}
const deck=by('deck');let phase=0,target=0,frame=0,drag=null,suppressClick=false;
function layoutRing(){
 const cards=[...deck.children],n=cards.length;if(!n)return;
 const gap=cards[0].offsetWidth*1.16+12;
 cards.forEach((card,i)=>{
  const offset=((i-phase+n/2)%n+n)%n-n/2;
  const focus=Math.max(0,1-Math.abs(offset));
  card.style.transform='translate(-50%,-50%) translateX('+offset*gap+'px) scale('+(1+.115*focus)+')';
  card.style.setProperty('--focus',focus);card.style.zIndex=String(Math.round(100*focus)+1);
  card.tabIndex=i===pos?0:-1
 });
}
function rotateTo(value){
 target=value;
 function step(){
  const diff=target-phase;phase+=matchMedia('(prefers-reduced-motion:reduce)').matches?diff:diff*.18;
  if(Math.abs(diff)<.002)phase=target;
  const n=deck.children.length;pos=((Math.round(phase)%n)+n)%n;layoutRing();
  frame=phase===target?0:requestAnimationFrame(step)
 }
 if(!frame)step()
}
let settleTimer;
deck.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();rotateTo(Math.round(target)+(e.key==='ArrowRight'?1:-1))}};
deck.addEventListener('wheel',e=>{e.preventDefault();const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;clearTimeout(settleTimer);rotateTo(target+delta*(e.deltaMode===1?16:1)/240);settleTimer=setTimeout(()=>rotateTo(Math.round(target)),140)},{passive:false});
deck.onpointerdown=e=>{clearTimeout(settleTimer);drag={x:e.clientX,start:target};suppressClick=false};
deck.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>4){suppressClick=true;deck.setPointerCapture(e.pointerId);rotateTo(drag.start-dx/180)}};
deck.onpointerup=deck.onpointercancel=()=>{if(drag&&suppressClick)rotateTo(Math.round(target));drag=null};
new ResizeObserver(layoutRing).observe(deck);
function renderMine(){
 const all=album();pos=Math.min(pos,all.length-1);cancelAnimationFrame(frame);frame=0;target=phase=pos;
 const cards=[];
 for(const [index,item] of all.entries()){
  const card=button('',()=>{if(suppressClick){suppressClick=false;return}detail(item)});card.className='orbit-card';card.ondragstart=e=>e.preventDefault();
  const photo=new Image();photo.alt='';photo.src=item.image||photoUrl('assembly');
  if(item.photo)fileIO(item.photo).then(blob=>{if(blob&&card.isConnected){const url=URL.createObjectURL(blob);photo.onload=()=>URL.revokeObjectURL(url);photo.src=url}});
  const meta=node('div',undefined,'project-meta');const title=node('h3',item.name);title.translate=!!item.sample||item.name==='未命名作品';const cfg=item.config,[trigger,,color,effect]=cfg.values;
  const parts=[cfg.kind!=='sound'&&(cfg.scene||color+effect),cfg.kind!=='light'&&cfg.tone,cfg.kind!=='sound'&&'LED 灯',cfg.kind!=='light'&&'浏览器音频',trigger==='sensor'&&'距离传感器'].filter(Boolean);
  meta.append(title,node('time',localDate(item.updated)),node('small',parts.join('，')),node('span','查看详情 ↗','detail-link'));
  const picture=node('div',undefined,'project-cover');picture.append(photo);card.append(picture,meta);cards.push(card)
 }
 deck.replaceChildren(...cards);
 layoutRing();
}
function updateWork(w,patch){Object.assign(w,patch);write('works',[w,...works().filter(x=>x.id!==w.id)]);renderMine();showSaved()}
async function detail(w){modal(w.name);dialog.classList.add('project-sheet');by('dialogTitle').translate=!!w.sample||w.name==='未命名作品';const stamp=node('p',new Date(w.updated).toLocaleString()+' · '+kinds[w.config.kind],'report-foot');const [trigger,cm,color,action]=w.config.values;body.append(stamp,node('p',(trigger==='sensor'?'距离 ≤ '+cm+' cm':'持续执行')+' · '+[w.config.kind!=='sound'&&color+action,w.config.kind!=='light'&&w.config.tone].filter(Boolean).join(' + ')),button('到工作台调整',()=>openWork(w)));
const [label,upload]=input('作品照片','file');upload.accept='image/*';upload.onchange=async()=>{if(!upload.files[0])return;const key=w.id+'-photo';await fileIO(key,upload.files[0]);updateWork(w,{photo:key});detail(w)};body.append(label);const img=new Image();img.className='photo';if(w.image)img.src=w.image;body.append(img);
const story=node('textarea');story.value=w.story||'';story.placeholder='写下作品故事';story.setAttribute('aria-label','作品故事');body.append(node('h3','作品故事'),story,button('保存故事',()=>{updateWork(w,{story:story.value});detail(w)}));
const speech=window.SpeechRecognition||window.webkitSpeechRecognition;if(speech)body.append(button('语音转文字',()=>{const r=new speech();r.lang=document.documentElement.lang;r.onresult=e=>story.value+=e.results[0][0].transcript;r.start();const prev=clean;clean=()=>{prev();r.abort()}}));
const rec=button('录音讲故事',async()=>{if(!navigator.mediaDevices||!window.MediaRecorder){rec.textContent='当前浏览器不支持录音';return}if(rec.recorder?.state==='recording'){rec.recorder.stop();return}try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});if(!rec.isConnected||!dialog.open){stream.getTracks().forEach(t=>t.stop());return}const r=new MediaRecorder(stream),chunks=[];rec.recorder=r;r.ondataavailable=e=>chunks.push(e.data);r.onstop=async()=>{stream.getTracks().forEach(t=>t.stop());const key=w.id+'-audio';await fileIO(key,new Blob(chunks,{type:r.mimeType}));updateWork(w,{audio:key});if(rec.isConnected&&dialog.open)detail(w)};const prev=clean;clean=()=>{prev();if(r.state==='recording')r.stop()};r.start();rec.textContent='结束录音'}catch{rec.textContent='无法使用麦克风，点击重试'}});body.append(rec);
for(const [key,el] of [[w.photo,img],[w.audio,node('audio')]])if(key){const blob=await fileIO(key);if(!blob||!rec.isConnected)continue;const url=URL.createObjectURL(blob);el.src=url;if(el.tagName==='AUDIO'){el.controls=true;body.append(el)}const prev=clean;clean=()=>{prev();URL.revokeObjectURL(url)}}
body.append(button('翻下一件作品',()=>{const list=album();pos=(list.findIndex(x=>x.id===w.id)+1)%list.length;renderMine();detail(list[pos])}))}
let inventoryFilter='全部',colorFilter='',shapeFilter='';
const swatches={'红色':[200,48,40],'黄色':[235,191,46],'蓝色':[47,94,181],'绿色':[54,141,77],'黑色':[46,46,46],'白色':[222,222,222],'橙色':[232,127,49]};
function inventory(){modal('我的积木库');const list=read('bricks',[]),row=node('div',undefined,'toolrow');
for(const type of ['全部','套装','散装']){const b=button(type,()=>{inventoryFilter=type;inventory()});b.setAttribute('aria-pressed',String(inventoryFilter===type));row.append(b)}body.append(row);
for(const [label,key,cur,fn] of [['颜色','color',colorFilter,v=>colorFilter=v],['形状','shape',shapeFilter,v=>shapeFilter=v]]){const [l,i]=select(label,['全部',...new Set(list.map(x=>x[key]).filter(Boolean))],cur||'全部');i.onchange=()=>{fn(i.value==='全部'?'':i.value);inventory()};body.append(l)}
const filtered=list.filter(x=>(inventoryFilter==='全部'||x.type===inventoryFilter)&&(!colorFilter||x.color===colorFilter)&&(!shapeFilter||x.shape===shapeFilter));if(!filtered.length)body.append(node('p',list.length?'没有符合条件的积木。':'库存为空，添加第一块积木吧。','report-foot'));
for(const x of filtered){const row=node('div',undefined,'item-row');row.append(node('b',x.name),node('small',[x.type,x.color,x.shape,x.qty+' 块'].filter(Boolean).join(' · ')),button('核对',()=>brickForm(x)));row.firstChild.translate=false;body.append(row)}
body.append(button('添加积木',()=>brickForm()))}
by('inventoryEntry').onclick=inventory;
function brickForm(x={}){modal('核对积木并入库');const form=node('form');const [l,n]=input('名称','text',x.name||''),[tl,t]=select('类型',['散装','套装'],x.type),[cl,c]=select('颜色',Object.keys(swatches),x.color),[sl,sh]=input('形状','text',x.shape||''),[ql,q]=input('数量','number',x.qty??1),[bl,barcode]=input('套装条码','text',x.code||'');q.min=1;q.max=99999;n.required=true;q.required=true;const [fl,file]=input('拍照初识颜色 / 扫描套装条码','file');file.accept='image/*';file.setAttribute('capture','environment');const note=node('p','确认名称、形状和数量后入库。','report-foot');
file.onchange=async()=>{try{const im=await createImageBitmap(file.files[0]);if(t.value==='套装'){if(!window.BarcodeDetector){note.textContent='当前浏览器不支持条码识别，请手动输入条码。';im.close();return}const codes=await new BarcodeDetector().detect(im);if(codes[0]){barcode.value=codes[0].rawValue;n.value||='套装 '+barcode.value}note.textContent=codes.length?'已读到条码，请核对套装信息。':'未读到条码，可重拍或手动输入。'}else{const canvas=document.createElement('canvas');canvas.width=canvas.height=32;const ctx=canvas.getContext('2d');ctx.drawImage(im,im.width*.25,im.height*.25,im.width*.5,im.height*.5,0,0,32,32);const data=ctx.getImageData(0,0,32,32).data,votes={};for(let i=0;i<data.length;i+=4){const nearest=Object.keys(swatches).sort((a,b)=>dist(a)-dist(b))[0];votes[nearest]=(votes[nearest]||0)+1;function dist(k){return swatches[k].reduce((sum,v,j)=>sum+(v-data[i+j])**2,0)}}c.value=Object.keys(votes).sort((a,b)=>votes[b]-votes[a])[0];note.textContent='照片中心的主要颜色为'+c.value+'，请核对并补充形状。'}im.close()}catch{note.textContent='图片读取失败，请手动录入。'}};
form.append(tl,fl,note,l,bl,cl,sl,ql,button('确认入库',()=>form.requestSubmit()));form.onsubmit=async e=>{e.preventDefault();if(!n.value.trim())return;const list=read('bricks',[]),b={...x,updated:Date.now(),uploaded:x.uploaded||Date.now(),id:x.id||crypto.randomUUID(),name:n.value.trim(),type:t.value,color:c.value,shape:sh.value.trim(),qty:+q.value,code:barcode.value.trim()};if(file.files[0]){const key=b.id+'-set-photo';try{await fileIO(key,file.files[0]);b.photo=key}catch{note.textContent='照片保存失败，请重试。';return}}write('bricks',[b,...list.filter(i=>i.id!==b.id)]);inventoryFilter='全部';colorFilter=shapeFilter='';renderMine();inventory()};body.append(form)}
const dayKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const day=()=>dayKey(new Date());
const usage=()=>read('usage',{}), total=(arr=[])=>arr.reduce((a,b)=>a+(b||0),0);
const limits=()=>read('limits',{daily:0,session:0,rest:5});
const family=by('family');let last=Date.now(),session=0,page=document.body.dataset.page,familyView='gate',recovery=false;
const todaySec=()=>total(usage()[day()]);
function remaining(){const lim=limits(),extra=read('extra',{});return lim.daily?lim.daily*60+(extra.date===day()?extra.minutes*60:0)-todaySec():Infinity}
function restricted(){return remaining()<=0||read('restUntil',0)>Date.now()}
function tick(enforce=true){const now=Date.now(),seconds=Math.min(6,Math.max(0,(now-last)/1000));last=now;if(document.hidden||page==='parent')return;if(!restricted()){const u=usage(),key=day(),arr=u[key]||Array(24).fill(0);arr[new Date().getHours()]+=seconds;u[key]=arr;write('usage',u);session+=seconds;const lim=limits();if(lim.session&&session>=lim.session*60){session=0;write('restUntil',now+lim.rest*60000)}}if(enforce&&restricted()){stop();armed=false;if(dialog.open)dialog.close();switchTab('parent')}}
setInterval(tick,5000);window.addEventListener('pagehide',tick);document.addEventListener('visibilitychange',()=>{last=Date.now()});
async function digest(v,salt){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+v));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
function gate(){familyView='gate';family.replaceChildren();const box=node('form',undefined,'gate'),auth=read('auth',null);box.append(node('h2',auth?(recovery?'重设家长 PIN':'家长验证'):'设置本机家长 PIN'));
if(restricted())box.append(node('p',remaining()<=0?'今日使用额度已到，可由家长延长时间。':'休息时间到了，请稍后继续。','report-foot'));if(!auth)box.append(node('p','首次使用请设置 4–8 位数字 PIN，并保存恢复码。','report-foot'));
const [l,pin]=input(recovery?'恢复码':'家长 PIN','password');pin.required=true;if(!recovery){pin.pattern='[0-9]{4,8}';pin.inputMode='numeric'}box.append(l);const [nl,next]=input('新的 4–8 位数字 PIN','password');if(recovery){next.required=true;next.pattern='[0-9]{4,8}';box.append(nl)}const msg=node('p','','report-foot');box.append(msg,button(auth?'确认':'设置并进入',()=>box.requestSubmit()));if(auth)box.append(button(recovery?'使用 PIN':'忘记 PIN',()=>{recovery=!recovery;gate()}));
box.onsubmit=async e=>{e.preventDefault();if(!auth){const salt=crypto.randomUUID(),code=crypto.randomUUID().slice(0,8);write('auth',{salt,pin:await digest(pin.value,salt),recovery:await digest(code,salt)});modal('保存恢复码');body.append(node('p','更换 PIN 时需要此恢复码，请由家长保管。'),node('strong',code),button('我已保存',()=>dialog.close()))}else{const value=await digest(pin.value.trim(),auth.salt);if(value!==auth[recovery?'recovery':'pin']){msg.textContent='验证未通过，请重新输入。';return}if(recovery)write('auth',{...auth,pin:await digest(next.value,auth.salt)})}verified=true;recovery=false;report()};family.append(box)}
function chart(title,values,labels){
 const card=node('article',undefined,'family-card'),bars=node('div',undefined,'bars'),axis=node('div',undefined,'axis');
 const peak=Math.max(...values),ceiling=Math.max(60,Math.ceil(peak/60)*60);
 const caption=node('p',peak?'纵轴上限 · '+ceiling/60+' 分钟':'暂无使用记录','chart-scale');
 bars.setAttribute('role','group');bars.setAttribute('aria-label',title);
 values.forEach((seconds,i)=>{
  const bar=node('i'),value=seconds<60?Math.floor(seconds)+' 秒':Math.round(seconds/60)+' 分钟';
  bar.style.height=(seconds?Math.max(1,100*seconds/ceiling):0)+'%';
  bar.dataset.peak=String(seconds>0&&seconds===peak);
  bar.title=labels[i]+' · '+value;bar.setAttribute('aria-label',bar.title);
  bars.append(bar);
 });
 [labels[0],labels[Math.floor(labels.length/2)],labels.at(-1)].forEach(l=>axis.append(node('span',l)));
 card.append(node('h2',title),caption,bars,axis);return card
}
function report(){
 if(!verified)return gate();
 familyView='report';
 const u=usage(),today=u[day()]||Array(24).fill(0),seconds=total(today),values=[],labels=[];
 for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);values.push(total(u[dayKey(d)]));labels.push((d.getMonth()+1)+'/'+d.getDate())}
 const metrics=node('div',undefined,'report-metrics');
 const duration=n=>n<60?Math.floor(n)+' 秒':Math.round(n/60)+' 分钟';
 for(const [label,value] of [['今日使用时长',duration(seconds)],['近七天累计',duration(total(values))],['今日剩余额度',Number.isFinite(remaining())?duration(Math.max(0,remaining())):'不限时']]){
  const tile=node('article',undefined,'metric-tile');tile.append(node('h2',label),node('strong',value));metrics.append(tile)
 }
 const grid=node('div',undefined,'report-charts');
 grid.append(chart('今日使用时段',today,Array.from({length:24},(_,i)=>String(i).padStart(2,'0')+':00')),chart('近七天使用趋势',values,labels));
 const overview=node('div',undefined,'family-overview'),gauge=node('article',undefined,'quota-card');
 gauge.append(node('h2','今日使用额度'));
 const dailyLimit=Number.isFinite(remaining())?seconds+Math.max(0,remaining()):0,ratio=dailyLimit?Math.min(1,seconds/dailyLimit):0;
 const arc=node('div',undefined,'quota-arc');arc.setAttribute('role','img');arc.setAttribute('aria-label',dailyLimit?Math.round(ratio*100)+'%':'不限时');
 for(let i=0;i<20;i++){const segment=node('span');segment.style.setProperty('--angle',(-90+i*180/19)+'deg');segment.classList.toggle('filled',i<Math.round(ratio*20));arc.append(segment)}
 const center=node('div',undefined,'quota-value');center.append(node('strong',dailyLimit?Math.round(ratio*100)+'%':'不限时'),node('small','已使用额度'));arc.append(center);
 const summary=node('div',undefined,'quota-summary');summary.append(node('p','今日使用时长'),node('strong',duration(seconds)),node('p','今日剩余额度'),node('strong',dailyLimit?duration(Math.max(0,remaining())):'不限时'));gauge.append(arc,summary);
 overview.append(grid,gauge);
 const controls=node('div',undefined,'report-controls');controls.append(node('p','当前浏览器 · 儿童页面前台使用时间','report-foot'),button('时间管理',manage),button('锁定家长模式',()=>{verified=false;gate()}));
 family.replaceChildren(metrics,overview,controls)
}
function manage(){if(!verified)return gate();modal('时间管理');const lim=limits(),form=node('form');const inputs=[['每日额度（分钟，0 表示不限）','daily',1440],['连续使用多久后休息（分钟，0 表示关闭）','session',1440],['每次休息（分钟）','rest',120]].map(([label,key,max])=>{const [l,i]=input(label,'number',lim[key]);i.min=key==='rest'?1:0;i.max=max;i.required=true;form.append(l);return [key,i]});form.append(button('保存设置',()=>form.requestSubmit()));form.onsubmit=e=>{e.preventDefault();write('limits',Object.fromEntries(inputs.map(([k,i])=>[k,+i.value])));dialog.close();report()};body.append(form,button('今天延长 10 分钟',()=>{const x=read('extra',{});write('extra',{date:day(),minutes:(x.date===day()?x.minutes:0)+10});write('restUntil',0);dialog.close();report()}));if(read('restUntil',0)>Date.now())body.append(button('结束本次休息',()=>{write('restUntil',0);dialog.close();report()}))}
window.addEventListener('workshop-route',e=>{if(e.detail!=='parent'&&restricted()){queueMicrotask(()=>switchTab('parent'));return}tick(false);if(location.hash==='#lab'&&e.detail!=='home')history.replaceState(null,'',location.pathname+location.search);showStudio(false);page=e.detail;last=Date.now();if(page!=='parent'){verified=false;recovery=false}if(page==='mine')renderMine();else if(page==='parent'){verified?report():gate()}else paintBench()});

document.getElementById('assetConnection').append(document.querySelector('#site-nav .connection'));
by('connect').setAttribute('aria-label','连接设备');by('connect').title='连接设备';
by('mapStatus').append(document.querySelector('.connection-state'));
function assets(){
 const list=by('setList');list.replaceChildren();
 const sets=read('bricks',[]).filter(b=>b.type==='套装');
 if(!sets.length)list.append(node('p','暂无套装'));
 const recent=sets.map((set,index)=>({set,index})).sort((a,b)=>(b.set.uploaded||b.set.updated||0)-(a.set.uploaded||a.set.updated||0)||a.index-b.index).slice(0,3);
 recent.forEach(({set},i)=>{const card=button('',()=>brickForm(set));card.className='set-card';const count=node('small',String(i+1).padStart(2,'0'));const image=new Image();image.alt='';image.src=set.image||officialImage(i);if(set.photo)fileIO(set.photo).then(blob=>{if(!blob||!image.isConnected)return;const url=URL.createObjectURL(blob);image.onload=()=>URL.revokeObjectURL(url);image.src=url}).catch(()=>{});
 const name=node('h3',set.name);name.translate=false;card.append(count,image,name,node('p',set.qty+' 套'+(set.sample?' · 模拟数据':'')));list.append(card)})

}
window.addEventListener('workshop-route',e=>{if(e.detail==='assets')assets()});
dialog.addEventListener('close',()=>{if(page==='assets')assets()});
document.querySelector('.asset-outline path').addEventListener('click',()=>by('manageBricks').click());

by('manageBricks').onclick=()=>{inventoryFilter='套装';inventory()};
by('assetStatus').onclick=()=>{enterEditor(true);pane=3;paintBench()};
by('tab-scenes').addEventListener('click',()=>{if(!restricted())enterEditor()});
const mirrorDevice=()=>{
 by('assetDistance').textContent=by('distance').textContent;
 by('assetThreshold').textContent=by('threshold').textContent;
 by('assetLed').textContent=by('led').textContent;
 by('assetDistanceMeter').value=Math.min(100,Math.max(0,parseFloat(by('distance').textContent)||0));
 by('assetSerial').textContent=by('log').innerText.slice(-2400)||'等待设备连接';
};
for(const id of ['distance','threshold','led','log'])new MutationObserver(mirrorDevice).observe(by(id),{childList:true,subtree:true,characterData:true});
mirrorDevice();
const accountToggle=by('railAccount'), accountTools=by('railTools');
function toggleAccount(open){
 accountTools.hidden=!open;
 accountToggle.setAttribute('aria-expanded',String(open));
}
accountToggle.onclick=()=>toggleAccount(accountTools.hidden);
document.addEventListener('click',e=>{if(!accountToggle.contains(e.target))toggleAccount(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!accountTools.hidden){toggleAccount(false);accountToggle.focus()}});
by('railLogout').onclick=()=>{switchTab('home');by('exitLab').click();by('enterLab').focus()};
by('preferences').onclick=()=>{modal('设置');const label=node('label','系统语言'),choice=document.querySelector('.system-language').cloneNode(true);choice.value=document.documentElement.lang==='en'?'en':'zh';choice.onchange=()=>{const control=document.querySelector('#localEntry select');control.value=choice.value;control.dispatchEvent(new Event('change'))};label.append(choice);body.append(label)};
by('profile').onclick=()=>{modal('个人资料');const [label,field]=input('创作者昵称','text',by('maker').value);field.maxLength=40;body.append(label,button('保存',()=>{by('maker').value=field.value.trim();by('rememberMaker').checked=true;write('maker',by('maker').value);dialog.close()}))};

const recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
function dictate(target){const r=new recognition();r.lang=document.documentElement.lang;r.onresult=e=>{target.value=e.results[0][0].transcript;target.dispatchEvent(new Event('input'))};r.onerror=()=>feedback('语音输入未完成','可以直接输入描述。');r.start()}
if(recognition)by('rule').after(button('语音描述',()=>dictate(by('rule'))));
if(!localAIPage()){
 by('aiSettings').hidden=true;
 const parse=()=>{if(window.nodeConsoleReady){translateChildRequest();return}const raw=window.brickCommand?window.brickCommand(by('rule').value.trim()):by('rule').value.trim(),preset=scenes.find(s=>raw.includes(s.name)),cmd=normalize(raw)||preset?.effect;
 const text=cmd||raw,col=text.match(/[红绿蓝黄紫青白橙]色?/),act=text.match(/呼吸|闪烁|常亮|亮灯/),cm=raw.match(/(\d+)\s*(?:cm|厘米)/i);
 if(!col&&!act){aiMessage('请指定颜色和动作，例如“靠近 5 厘米时蓝色呼吸”。',true);return}
 if(cm&&(+cm[1]<2||+cm[1]>100)){aiMessage('请选择 2 至 100 厘米的距离。',true);return}
 const color=col?col[0][0]+'色':by('pickColor').value,action=act&&act[0]!=='亮灯'?act[0]:'常亮',desc=(cm?'距离 '+cm[1]+' cm 感应':'持续执行')+' · '+color+action;
 modal('规则预览');body.append(node('p',desc),button('返回修改',()=>dialog.close()),button(live()?'确认并运行':'确认并预览',()=>{by('pickColor').value=color;by('pickAction').value=action;by('trigger').value=cm?'sensor':'always';if(cm)by('cm').value=cm[1];updateBuilder();if(kind==='combo')runSound(!!cm);else if(live())void send(withTrigger(color+action));dialog.close();aiMessage('已确认：'+desc)}))};
 by('form').addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation();parse()},true);
 by('rule').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();e.stopImmediatePropagation();parse()}},true);
 by('send').textContent='生成规则预览';aiMessage('输入颜色、动作或情景名称，可在本机生成规则预览。');
 function enablePreview(){by('send').disabled=!by('rule').value.trim()}
 new MutationObserver(()=>{if(by('send').disabled&&by('rule').value.trim())enablePreview()}).observe(by('send'),{attributes:true,attributeFilter:['disabled']});by('rule').addEventListener('input',enablePreview);
}
let reactionDelay=0,reactionTimer=null,nodeRuleArmed=false,nodeWasNear=false,chatHistory=[];
const nodeConsole=node('section',undefined,'node-console');
nodeConsole.innerHTML=`<aside class="conversation"><header><h2>创作对话</h2><span>说说你的想法</span></header><div class="chat-history" role="log" aria-live="polite"></div><div class="chat-composer"></div></aside><section class="patch-workspace"><header><h2>规则操作台</h2><span>接收 → 反应规则 → 反应</span></header><div class="patch-canvas"><svg class="patch-wires" viewBox="0 0 900 420" preserveAspectRatio="none" aria-hidden="true"><path d="M220 210 C290 210 290 210 360 210"/><path d="M540 210 C610 210 610 210 680 210"/></svg><button class="patch-node receive-node" id="receiveNode"><small>接收</small><span class="hardware-symbol">◉</span><strong id="receiveNodeName">超声波传感器</strong><span id="receiveNodeValue"></span></button><div class="patch-node timing-node"><button id="timingNode"><small>反应规则</small><strong id="timingNodeName">即刻反应</strong></button><input id="reactionDelay" type="range" min="0" max="60" step="1" value="0" aria-label="反应等待时间（秒）"><output id="reactionDelayValue">0 s</output></div><button class="patch-node response-node" id="responseNode"><small>反应</small><span class="hardware-symbol">☼</span><strong id="responseNodeName">灯光</strong><span id="responseNodeValue"></span></button></div><div class="patch-actions"><button id="previewNodeRule">预览规则</button><button id="applyNodeRule">应用规则</button><button id="stopNodeRule">停止</button><span id="nodeRuleStatus" role="status">尚未应用</span></div></section><aside class="hardware-drawer" hidden><header><h2 id="hardwareDrawerTitle">硬件详情</h2><button id="closeHardwareDrawer" aria-label="关闭硬件详情">×</button></header><div class="drawer-receive"></div><div class="drawer-timing"><label>等待时间（秒）<input id="drawerDelay" type="number" min="0" max="60" step="1" value="0"></label><p>0 秒为即刻反应。计时由当前页面执行，页面需要保持打开。</p></div><div class="drawer-response"></div></aside>`;
const chatLog=nodeConsole.querySelector('.chat-history'),drawer=nodeConsole.querySelector('.hardware-drawer');
light.before(nodeConsole);
nodeConsole.querySelector('.chat-composer').append(by('ai-fields'));
by('ai-fields').hidden=false;
const mic=button('',()=>{if(recognition)dictate(by('rule'));else addChat('assistant','当前浏览器未提供语音识别，请使用文字输入。')});
mic.id='chatMicrophone';mic.title='语音输入';mic.setAttribute('aria-label','语音输入');mic.innerHTML='<svg viewBox="0 0 24 24" width="27" height="27" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/></svg>';
by('rule').parentElement.prepend(mic);
const receiveFields=nodeConsole.querySelector('.drawer-receive');
receiveFields.append(by('trigger').closest('label'),by('distanceField'));
nodeConsole.querySelector('.drawer-response').append(by('pickColor').closest('label'),by('pickAction').closest('label'),by('builderPreview'),by('build').parentElement,by('quickPanel'),by('previewPanel'));
const soundChoice=node('label','声音情景'),soundSelect=document.createElement('select');
soundSelect.id='nodeSoundChoice';
for(const value of Object.keys(tones))soundSelect.add(new Option(value,value));
soundSelect.onchange=()=>{tone=soundSelect.value;syncNodeConsole()};
soundChoice.append(soundSelect);nodeConsole.querySelector('.drawer-response').prepend(soundChoice);
const chooseScene=button('选择情景',()=>{drawer.hidden=true;pane=2;paintBench()});nodeConsole.querySelector('.drawer-response').prepend(chooseScene);
const fixedPreview=node('div',undefined,'sticky-scene-preview');fixedPreview.hidden=true;
const miniLamp=node('div',undefined,'scene-preview-lamp');miniLamp.setAttribute('aria-hidden','true');miniLamp.append(document.querySelector('#demoStage .demo-lamp-art').cloneNode(true));
const fixedText=node('div'),previewTitle=node('strong','选择一个情景'),previewCopy=node('span','点击卡片预览效果');
fixedText.append(previewTitle,previewCopy);
fixedPreview.append(miniLamp,fixedText,button('暂停 / 继续',()=>{if(kind==='sound'||comboPage==='sound'){stop()}else by('demoToggle').click()}));
bench.before(fixedPreview);
function addChat(role,text){chatHistory.push({role,text});if(chatHistory.length>80)chatHistory.shift();const message=node('p',text,'chat-message '+role);chatLog.append(message);while(chatLog.children.length>80)chatLog.firstChild.remove();chatLog.scrollTop=chatLog.scrollHeight}
addChat('assistant','你好！告诉我，你想让积木怎样发光、发声？例如：靠近 10 厘米，等 5 秒后亮蓝灯。');
function changeDelay(value){reactionDelay=Math.max(0,Math.min(60,Math.round(+value||0)));clearTimeout(reactionTimer);by('reactionDelay').value=reactionDelay;by('drawerDelay').value=reactionDelay;by('reactionDelayValue').textContent=reactionDelay+' s';by('timingNodeName').textContent=reactionDelay?'等待 '+reactionDelay+' 秒':'即刻反应';nodeRuleArmed=false}
by('reactionDelay').oninput=e=>changeDelay(e.target.value);by('drawerDelay').oninput=e=>changeDelay(e.target.value);
function openHardware(type){
 drawer.hidden=false;drawer.dataset.type=type;
 by('hardwareDrawerTitle').textContent=type==='receive'?'接收硬件 · 超声波传感器':type==='timing'?'反应规则':'反应硬件 · '+kinds[kind];
 for(const section of ['receive','timing','response'])nodeConsole.querySelector('.drawer-'+section).hidden=section!==type;
}
by('receiveNode').onclick=()=>openHardware('receive');by('timingNode').onclick=()=>openHardware('timing');by('responseNode').onclick=()=>openHardware('response');
by('closeHardwareDrawer').onclick=()=>drawer.hidden=true;
nodeConsole.addEventListener('keydown',e=>{if(e.key==='Escape')drawer.hidden=true});
function syncNodeConsole(){
 const active=pane===1;
 nodeConsole.hidden=!active;light.hidden=true;if(active)sound.hidden=true;
 fixedPreview.hidden=pane!==2;
 board.classList.toggle('node-mode',active);board.classList.toggle('scene-mode',pane===2);
 if(!active)drawer.hidden=true;
 by('receiveNodeName').textContent=by('trigger').value==='sensor'?'超声波传感器':'作品启动';
 by('receiveNodeValue').textContent=by('trigger').value==='sensor'?'距离 ≤ '+by('cm').value+' cm':'持续执行';
 by('responseNodeName').textContent=kinds[kind];
 by('responseNodeValue').textContent=kind==='sound'?tone:by('pickColor').value+by('pickAction').value+(kind==='combo'?' + '+tone:'');
 soundChoice.hidden=kind==='light';soundSelect.value=tone;
 nodeConsole.querySelector('.drawer-response').classList.toggle('only-sound',kind==='sound');
 previewTitle.textContent=pane===2&&(kind==='sound'||kind==='combo'&&comboPage==='sound')?'试听：'+tone:'预览：'+(selectedScene?.name||demo.name||'自定义');
 fixedPreview.style.setProperty('--demo-color',palette[by('demoColor').value]||'#7fbbdd');fixedPreview.dataset.mode=by('demoStage').dataset.mode;fixedPreview.dataset.paused=by('demoStage').dataset.paused;
 previewCopy.textContent=pane===2&&(kind==='sound'||kind==='combo'&&comboPage==='sound')?'声音情景 · 点击卡片试听':(selectedScene?.effect||by('pickColor').value+by('pickAction').value);
}
function translateChildRequest(){
 const raw=by('rule').value.trim();if(!raw)return;receiveHardware='auto';timingHardware='delay';stopMicrophone();
 addChat('user',raw);const normalized=window.brickCommand?window.brickCommand(raw):raw;
 const childIdea=raw.replace(/[\s，。！？、,.!?]/g,'');
 if(childIdea.includes('战舰')&&childIdea.includes('变得更聪明')){
  addChat('assistant','小朋友，你想让他在哪些方面变得更聪明？是要带着战舰去探险吗？那我为他加上灯光和声音吧');
  by('rule').value='';
  by('rule').dispatchEvent(new Event('input'));
  return;
 }
 if(childIdea.includes('靠近')&&childIdea.includes('戒备')){
  kind='combo';tone='消防警笛';selectedScene=null;
  by('trigger').value='sensor';by('cm').value='5';
  by('pickColor').value='红色';by('pickAction').value='闪烁';
  hasGeneratedRule=true;nodeRuleArmed=false;armed=false;changeDelay(0);
  invalidateAIDraft();updateBuilder();
  setDemo({color:'红色',mode:'blink',name:'戒备状态'});
  syncNodeConsole();
  by('nodeRuleStatus').textContent='戒备规则已生成 · 请确认后应用';
  addChat('assistant','好的，请问戒备状态时我将距离设置为有物体靠近5cm以内的时候就发出警报声音以及进入红色灯光闪烁状态可以吗');
  by('rule').value='';by('rule').dispatchEvent(new Event('input'));
  return;
 }
 const preset=scenes.find(s=>normalized.includes(s.name)),matchColor=normalized.match(/[红绿蓝黄紫青白橙]色?/),matchAction=normalized.match(/呼吸|闪烁|常亮|亮灯/),distance=normalized.match(/(\d+)\s*(?:cm|厘米)/i),delay=normalized.match(/(?:等待|等|延迟)\s*(\d+)\s*(?:秒|s(?:ec(?:onds)?)?)/i),chosen=Object.keys(tones).find(t=>normalized.includes(t));
 if(!preset&&!matchColor&&!matchAction&&!distance&&!delay&&!chosen){addChat('assistant','请告诉我颜色、灯光动作或声音情景，例如“靠近 10 厘米后蓝色呼吸”。');return}
 if(distance&&(+distance[1]<2||+distance[1]>100)){addChat('assistant','感应距离可以设置在 2–100 厘米之间。');return}
 if(delay&&+delay[1]>60){addChat('assistant','等待时间可以设置为 0–60 秒。');return}
 if(preset){by('pickColor').value=preset.effect.slice(0,2);by('pickAction').value=preset.effect.slice(2)}
 if(matchColor)by('pickColor').value=matchColor[0][0]+'色';
 if(matchAction)by('pickAction').value=matchAction[0]==='亮灯'?'常亮':matchAction[0];
 by('trigger').value=distance?'sensor':'always';if(distance)by('cm').value=distance[1];
 hasGeneratedRule=true;if(chosen)tone=chosen;changeDelay(delay?delay[1]:0);updateBuilder();syncNodeConsole();
 addChat('assistant','已转成节点：'+by('receiveNodeName').textContent+'（'+by('receiveNodeValue').textContent+'）→ '+by('timingNodeName').textContent+' → '+by('responseNodeValue').textContent+'。点击节点可继续调整，确认后应用规则。');
 by('rule').value='';by('rule').dispatchEvent(new Event('input'));
}
function previewNodeRule(){setDemo({color:by('pickColor').value,mode:{'常亮':'on','闪烁':'blink','呼吸':'breath'}[by('pickAction').value],name:'规则预览'});if(kind!=='light')ring();by('nodeRuleStatus').textContent='正在预览';syncNodeConsole()}
async function executeNodeResponse(){
 previewNodeRule();
 if(kind!=='sound'&&live())await send(by('pickColor').value+by('pickAction').value);
 by('nodeRuleStatus').textContent=live()?'已执行':'本机预览 · 等待设备连接';
}
function scheduleNodeResponse(){
 clearTimeout(reactionTimer);
 by('nodeRuleStatus').textContent=reactionDelay&&timingHardware!=='microphone'?'等待 '+reactionDelay+' 秒后反应':'即刻反应';
 reactionTimer=setTimeout(()=>{if(nodeRuleArmed)void executeNodeResponse()},(timingHardware==='microphone'?0:reactionDelay)*1000);
}
function applyNodeRule(){
 clearTimeout(reactionTimer);armed=false;nodeRuleArmed=true;nodeWasNear=false;
 if(by('trigger').value==='sensor'){
  const d=parseFloat(by('distance').textContent);nodeWasNear=Number.isFinite(d)&&d<=+by('cm').value;
  by('nodeRuleStatus').textContent=live()?'等待距离感应':'规则已就绪 · 连接设备后感应';
  if(nodeWasNear)scheduleNodeResponse();
 }else scheduleNodeResponse();
}
new MutationObserver(()=>{if(!nodeRuleArmed||by('trigger').value!=='sensor'||timingHardware==='microphone')return;const d=parseFloat(by('distance').textContent),near=Number.isFinite(d)&&d<=+by('cm').value;
 if(near&&!nodeWasNear)scheduleNodeResponse();if(!near){clearTimeout(reactionTimer);if(nodeWasNear){stop();if(live()&&kind!=='sound')void send('关灯')}by('nodeRuleStatus').textContent='等待距离感应'}nodeWasNear=near;
}).observe(by('distance'),{childList:true,subtree:true,characterData:true});
by('previewNodeRule').onclick=previewNodeRule;by('applyNodeRule').onclick=applyNodeRule;
by('stopNodeRule').onclick=()=>{nodeRuleArmed=false;clearTimeout(reactionTimer);stop();setDemo({mode:'off'});if(live()&&kind!=='sound')void send('关灯');by('nodeRuleStatus').textContent='已停止'};
by('build').addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();applyNodeRule()},true);
for(const id of ['trigger','cm','pickColor','pickAction'])by(id).addEventListener('change',()=>{clearTimeout(reactionTimer);nodeRuleArmed=false;syncNodeConsole()});
by('sceneList').addEventListener('click',()=>queueMicrotask(syncNodeConsole));
new MutationObserver(()=>{if(window.nodeConsoleReady)syncNodeLamp()}).observe(by('demoStage'),{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['data-mode','data-paused','style']});
window.addEventListener('workshop-route',()=>{nodeRuleArmed=false;clearTimeout(reactionTimer)});
let scrubStart=null;
const scrub=by('reactionDelayValue');scrub.tabIndex=0;scrub.setAttribute('aria-label','拖动或滚动调整等待秒数');
scrub.onpointerdown=e=>{scrubStart={x:e.clientX,value:reactionDelay};scrub.setPointerCapture(e.pointerId)};
scrub.onpointermove=e=>{if(scrubStart)changeDelay(scrubStart.value+Math.round((e.clientX-scrubStart.x)/8))};
scrub.onpointerup=scrub.onpointercancel=()=>{scrubStart=null};
scrub.addEventListener('wheel',e=>{e.preventDefault();changeDelay(reactionDelay+(e.deltaY>0?-1:1))},{passive:false});
scrub.onkeydown=e=>{if(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].includes(e.key)){e.preventDefault();changeDelay(reactionDelay+(['ArrowUp','ArrowRight'].includes(e.key)?1:-1))}};
for(const b of document.querySelectorAll('[data-kind]'))b.addEventListener('click',()=>{clearTimeout(reactionTimer);nodeRuleArmed=false;drawer.hidden=true});
window.nodeConsoleReady=true;

let drawerTab='settings';
const patchCanvas=nodeConsole.querySelector('.patch-canvas'),wireSvg=nodeConsole.querySelector('.patch-wires');
const patchNodes=[by('receiveNode'),by('timingNode').closest('.patch-node'),by('responseNode')];
const soundResponseNode=node('div',undefined,'patch-node sound-response-node');
soundResponseNode.id='soundResponseNode';soundResponseNode.hidden=true;
soundResponseNode.innerHTML='<small>反应</small><span class="hardware-symbol">♫</span><strong>声音</strong><span class="sound-response-value"></span>';
patchCanvas.append(soundResponseNode);
const soundWire=document.createElementNS('http://www.w3.org/2000/svg','path');
wireSvg.append(soundWire);
let nodePositions=[{x:.17,y:.48},{x:.5,y:.48},{x:.83,y:.48}];
const drawerTabs=node('nav',undefined,'hardware-tabs');
for(const [key,label] of [['settings','硬件设置'],['scenes','情景控制'],['status','设备状态']]){
 const tab=button(label,()=>showHardwareTab(key));tab.dataset.hardwareTab=key;drawerTabs.append(tab)
}
drawer.querySelector('header').after(drawerTabs);
const hardwareScenes=node('div',undefined,'hardware-scenes'),hardwareStatus=node('div',undefined,'hardware-status');
hardwareScenes.hidden=hardwareStatus.hidden=true;
hardwareScenes.append(comboTabs,library,sound);hardwareStatus.append(device);drawer.append(hardwareScenes,hardwareStatus);
const outputType=node('label','反应硬件'),outputSelect=document.createElement('select');outputSelect.id='nodeOutputType';
for(const [value,label] of Object.entries(kinds))outputSelect.add(new Option(label,value));
outputType.append(outputSelect);nodeConsole.querySelector('.drawer-response').prepend(outputType);
outputSelect.onchange=()=>{kind=outputSelect.value;clearTimeout(reactionTimer);nodeRuleArmed=false;stop();syncNodeConsole();showHardwareTab(drawerTab)};
chooseScene.onclick=()=>showHardwareTab('scenes');
function showHardwareTab(tab){
 drawerTab=tab;
 for(const b of drawerTabs.children){b.hidden=drawer.dataset.type==='timing'||b.dataset.hardwareTab==='scenes'&&drawer.dataset.type!=='response';b.setAttribute('aria-pressed',String(b.dataset.hardwareTab===tab))}
 for(const part of ['receive','timing','response'])nodeConsole.querySelector('.drawer-'+part).hidden=tab!=='settings'||drawer.dataset.type!==part;
 hardwareScenes.hidden=tab!=='scenes';hardwareStatus.hidden=tab!=='status';
 if(tab==='scenes'){
  const soundMode=kind==='sound'||kind==='combo'&&comboPage==='sound';
  comboTabs.hidden=kind!=='combo';library.hidden=soundMode;sound.hidden=!soundMode;
  if(soundMode)soundScenePanel();
  else renderScenes();
 }else{library.hidden=true;sound.hidden=true}
 device.hidden=tab!=='status';
}
document.addEventListener('pointerdown',event=>{
 if(!drawer.hidden&&!drawer.contains(event.target))drawer.hidden=true;
});
const originalOpenHardware=openHardware;
openHardware=function(type){originalOpenHardware(type);showHardwareTab('settings')};
by('assetStatus').onclick=()=>{enterEditor(true);pane=1;paintBench();openHardware('receive');showHardwareTab('status')};
const nodeLamp=node('div',undefined,'output-node-lamp');nodeLamp.setAttribute('aria-hidden','true');
nodeLamp.append(document.querySelector('#demoStage .demo-lamp-art').cloneNode(true));
by('responseNode').querySelector('.hardware-symbol').replaceWith(nodeLamp);
function syncNodeLamp(){
 nodeLamp.style.setProperty('--demo-color',palette[by('demoColor').value]||'#7fbbdd');
 nodeLamp.dataset.mode=by('demoStage').dataset.mode;nodeLamp.dataset.paused=by('demoStage').dataset.paused;
 nodeLamp.hidden=kind==='sound';
 const icon=by('responseNode').querySelector('.output-sound-icon');if(icon)icon.hidden=kind!=='sound';
}
const speaker=node('span','♫','output-sound-icon');speaker.setAttribute('aria-hidden','true');by('responseNodeName').before(speaker);
new MutationObserver(syncNodeLamp).observe(by('demoStage'),{attributes:true,childList:true,subtree:true,characterData:true});
function drawPatch(){
 const w=patchCanvas.clientWidth,h=patchCanvas.clientHeight;if(!w||!h)return;
 const ports=[];
 const layoutNodes=kind==='combo'?[...patchNodes,soundResponseNode]:patchNodes;
 const positions=kind==='combo'?[{x:.13,y:.5},{x:.41,y:.5},{x:.77,y:.25},{x:.77,y:.75}]:nodePositions;
 patchCanvas.classList.toggle('combo-node-layout',kind==='combo');
 layoutNodes.forEach((el,i)=>{
  const ew=el.offsetWidth,eh=el.offsetHeight;
  const x=Math.max(ew/2+6,Math.min(w-ew/2-6,positions[i].x*w)),y=Math.max(eh/2+8,Math.min(h-eh/2-8,positions[i].y*h));
  el.style.left=x+'px';el.style.top=y+'px';
  ports.push({left:x-ew/2,right:x+ew/2,y})
 });
 soundWire.style.display=kind==='combo'?'':'none';
 if(kind==='combo'){
  const a=ports[1],b=ports[3],bend=Math.max(40,(b.left-a.right)*.55);
  soundWire.setAttribute('d','M '+a.right+' '+a.y+' C '+(a.right+bend)+' '+a.y+' '+(b.left-bend)+' '+b.y+' '+b.left+' '+b.y);
 }
 wireSvg.setAttribute('viewBox','0 0 '+w+' '+h);
 const paths=wireSvg.querySelectorAll('path');
 for(let i=0;i<2;i++){const a=ports[i],b=ports[i+1],bend=Math.max(50,Math.abs(b.left-a.right)*.55);paths[i].setAttribute('d','M '+a.right+' '+a.y+' C '+(a.right+bend)+' '+a.y+' '+(b.left-bend)+' '+b.y+' '+b.left+' '+b.y)}
}
new ResizeObserver(drawPatch).observe(patchCanvas);
const previousSyncNodeConsole=syncNodeConsole;
syncNodeConsole=function(){
 pane=1;previousSyncNodeConsole();
 fixedPreview.hidden=true;comboTabs.hidden=true;
 board.classList.remove('scene-mode');nodeConsole.hidden=false;
 outputSelect.value=kind;syncNodeLamp();
 if(!drawer.hidden)showHardwareTab(drawerTab);else{library.hidden=true;sound.hidden=true;device.hidden=true}
 requestAnimationFrame(drawPatch)
};
const originalShowStudio=showStudio;
showStudio=function(on){originalShowStudio(on,true);if(on){pane=1;paintBench();requestAnimationFrame(drawPatch)}};
changeMode.hidden=true;chooser.hidden=true;
board.querySelector('.subnav').hidden=true;
const feedbackStrip=board.querySelector('.feedback');if(feedbackStrip)feedbackStrip.hidden=true;
let lastFeedback='';
new MutationObserver(()=>{const message=by('feedbackTitle').textContent+' · '+by('feedbackText').textContent;if(message!==lastFeedback){lastFeedback=message;addChat('assistant',message)}}).observe(by('feedbackTitle').parentElement,{childList:true,subtree:true,characterData:true});

let receiveHardware='auto',timingHardware='delay',microphoneThreshold=25;
const micGlyph='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/></svg>';
const switchMenu=node('div',undefined,'node-switch-menu');switchMenu.hidden=true;switchMenu.setAttribute('role','menu');document.body.append(switchMenu);
let switchTarget=null;
function closeSwitchMenu(){switchMenu.hidden=true;document.querySelectorAll('.node-switch-control').forEach(b=>b.setAttribute('aria-expanded','false'))}
const switchChoices={
 receive:[['ultrasonic','超声波传感器'],['microphone','麦克风'],['start','作品启动']],
 timing:[['delay','等待 / 即刻反应'],['microphone','麦克风']],
 response:[['light','灯光'],['sound','声音'],['combo','声光组合']]
};
function openSwitchMenu(type,anchor){
 const wasOpen=!switchMenu.hidden&&switchTarget===anchor;closeSwitchMenu();if(wasOpen)return;
 switchTarget=anchor;switchMenu.replaceChildren();
 for(const [choiceType,value,label] of (type==='all'?Object.entries(switchChoices).flatMap(([key,choices])=>choices.map(([value,label])=>[key,value,label])):switchChoices[type].map(([value,label])=>[type,value,label]))){
  const item=button((type==='all'?{receive:'感应 · ',timing:'规则 · ',response:'反应 · '}[choiceType]:'')+label,()=>{
   nodeRuleArmed=false;clearTimeout(reactionTimer);stopMicrophone();
   if(choiceType==='receive'){receiveHardware=value;by('trigger').value=value==='ultrasonic'?'sensor':'always';updateBuilder()}
   else if(choiceType==='timing')timingHardware=value;
   else{kind=value;stop()}
   closeSwitchMenu();syncNodeConsole();by('nodeRuleStatus').textContent='硬件已切换，请重新应用规则';
  });
  item.setAttribute('role','menuitemradio');item.setAttribute('aria-checked',String(value===(choiceType==='receive'?(receiveHardware==='auto'?(by('trigger').value==='sensor'?'ultrasonic':'start'):receiveHardware):choiceType==='timing'?timingHardware:kind)));switchMenu.append(item);
 }
 switchMenu.hidden=false;anchor.setAttribute('aria-expanded','true');
 const r=anchor.getBoundingClientRect();
 switchMenu.style.left=Math.max(8,Math.min(innerWidth-switchMenu.offsetWidth-8,r.right-switchMenu.offsetWidth))+'px';
 switchMenu.style.top=Math.min(innerHeight-switchMenu.offsetHeight-8,r.bottom+7)+'px';
 switchMenu.firstElementChild.focus();
}
const reactionControls=node('div',undefined,'reaction-controls');
by('reactionDelayValue').before(reactionControls);reactionControls.append(by('reactionDelayValue'));
const control=button('切换模式',()=>openSwitchMenu('all',control));control.id='switchHardwareMode';control.className='node-switch-control';control.setAttribute('aria-label','切换硬件模式');control.setAttribute('aria-haspopup','menu');control.setAttribute('aria-expanded','false');reactionControls.append(control);
document.addEventListener('pointerdown',e=>{if(!switchMenu.contains(e.target)&&!e.target.closest('.node-switch-control'))closeSwitchMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!switchMenu.hidden){closeSwitchMenu();switchTarget?.focus()}});
window.addEventListener('resize',closeSwitchMenu);window.addEventListener('scroll',closeSwitchMenu,true);
const microphoneDetails=node('div',undefined,'microphone-details');microphoneDetails.hidden=true;
microphoneDetails.innerHTML='<h3>麦克风</h3><p>使用当前设备的麦克风接收声音。点击应用规则后启动。</p><label>感应灵敏度<input id="microphoneThreshold" type="range" min="5" max="90" value="25"><output id="microphoneThresholdLabel">25%</output></label><label>实时音量<meter id="microphoneLevel" min="0" max="100" value="0"></meter></label><p id="microphoneStatus" role="status">未启动麦克风</p>';
drawer.append(microphoneDetails);
by('microphoneThreshold').oninput=e=>{microphoneThreshold=+e.target.value;by('microphoneThresholdLabel').textContent=microphoneThreshold+'%';syncHardwareLabels()};
function syncHardwareLabels(){
 if(receiveHardware==='microphone'){by('receiveNodeName').textContent='麦克风';by('receiveNodeValue').textContent='音量 ≥ '+microphoneThreshold+'%';by('receiveNode').querySelector('.hardware-symbol').innerHTML=micGlyph}
 else by('receiveNode').querySelector('.hardware-symbol').textContent='◉';
 const timingMic=timingHardware==='microphone';by('timingNode').querySelector('small').textContent=timingMic?'接收':'反应规则';by('timingNodeName').textContent=timingMic?'麦克风':reactionDelay?'等待 '+reactionDelay+' 秒':'即刻反应';
 by('reactionDelay').hidden=by('reactionDelayValue').hidden=timingMic;
 let glyph=by('timingNode').querySelector('.timing-mic-glyph');
 if(!glyph){glyph=node('span',undefined,'timing-mic-glyph');glyph.innerHTML=micGlyph;by('timingNode').append(glyph)}glyph.hidden=!timingMic;
}
const syncBeforeHardwareSwitch=syncNodeConsole;
syncNodeConsole=function(){syncBeforeHardwareSwitch();syncHardwareLabels()};
const tabsBeforeHardwareSwitch=showHardwareTab;
showHardwareTab=function(tab){
 tabsBeforeHardwareSwitch(tab);
 const isMic=drawer.dataset.type==='receive'&&receiveHardware==='microphone'||drawer.dataset.type==='timing'&&timingHardware==='microphone';
 microphoneDetails.hidden=tab!=='settings'||!isMic;
 if(isMic&&tab==='settings'){nodeConsole.querySelector('.drawer-'+drawer.dataset.type).hidden=true;by('hardwareDrawerTitle').textContent='硬件详情 · 麦克风'}
};
let microphoneStream=null,microphoneContext=null,microphoneFrame=0,microphoneGeneration=0;
function stopMicrophone(){
 microphoneGeneration++;cancelAnimationFrame(microphoneFrame);microphoneFrame=0;
 microphoneStream?.getTracks().forEach(t=>t.stop());microphoneStream=null;
 if(microphoneContext){void microphoneContext.close();microphoneContext=null}
 by('microphoneLevel').value=0;by('microphoneStatus').textContent='未启动麦克风'
}
async function applyMicrophoneRule(){
 stopMicrophone();const generation=microphoneGeneration;
 if(!navigator.mediaDevices?.getUserMedia){by('nodeRuleStatus').textContent='当前浏览器不支持麦克风输入';return}
 try{
  by('nodeRuleStatus').textContent='正在请求麦克风权限';
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(generation!==microphoneGeneration){stream.getTracks().forEach(t=>t.stop());return}
  microphoneStream=stream;microphoneContext=new AudioContext();await microphoneContext.resume();
  const source=microphoneContext.createMediaStreamSource(stream),analyser=microphoneContext.createAnalyser();analyser.fftSize=1024;source.connect(analyser);const data=new Uint8Array(analyser.fftSize);let wasLoud=false,lastFire=0;
  nodeRuleArmed=true;by('microphoneStatus').textContent='麦克风接收中';by('nodeRuleStatus').textContent='等待麦克风感应';
  function sample(){
   if(generation!==microphoneGeneration||!microphoneContext)return;
   analyser.getByteTimeDomainData(data);let sum=0;for(const v of data)sum+=((v-128)/128)**2;
   const level=Math.min(100,Math.round(Math.sqrt(sum/data.length)*300));by('microphoneLevel').value=level;
   const loud=level>=microphoneThreshold,near=by('trigger').value!=='sensor'||parseFloat(by('distance').textContent)<=+by('cm').value;
   if(nodeRuleArmed&&loud&&!wasLoud&&near&&performance.now()-lastFire>1000){lastFire=performance.now();scheduleNodeResponse()}
   wasLoud=loud;microphoneFrame=requestAnimationFrame(sample)
  }sample()
 }catch{stopMicrophone();by('nodeRuleStatus').textContent='麦克风未启用，请检查权限后重试'}
}
const applyBeforeHardwareSwitch=applyNodeRule;
applyNodeRule=function(){
 if(receiveHardware==='microphone'||timingHardware==='microphone'){clearTimeout(reactionTimer);armed=false;void applyMicrophoneRule()}
 else{stopMicrophone();applyBeforeHardwareSwitch()}
};
by('applyNodeRule').onclick=()=>applyNodeRule();
by('stopNodeRule').addEventListener('click',stopMicrophone);
window.addEventListener('workshop-route',()=>{stopMicrophone();closeSwitchMenu()});
window.addEventListener('pagehide',stopMicrophone);
outputSelect.addEventListener('change',stopMicrophone);

by('activeWork').before(control);
const modeIcon=node('span','🔄','mode-switch-icon');
modeIcon.setAttribute('aria-hidden','true');
const modeLabel=node('span');
control.replaceChildren(modeIcon,modeLabel);
control.onclick=()=>openSwitchMenu('response',control);
control.setAttribute('aria-label','切换光、声、声光模式');
for(const el of [by('receiveNode'),by('timingNode'),by('responseNode')]){
 el.onclick=null;el.tabIndex=-1;el.classList.add('static-hardware-node');
}
const hardwareActions=node('div',undefined,'hardware-toolbar');
hardwareActions.append(button('情景控制',()=>{openHardware('response');showHardwareTab('scenes')}),button('设备状态',()=>{openHardware('receive');showHardwareTab('status')}));
nodeConsole.querySelector('.patch-actions').append(hardwareActions);
const distanceReading=node('span',undefined,'node-distance-reading');by('receiveNode').append(distanceReading);
function syncDirectControls(){
 modeLabel.textContent='切换模式 · '+kinds[kind];
 if(receiveHardware!=='microphone'){
  by('receiveNodeName').textContent='超声波传感器';
  by('receiveNodeValue').textContent='感应距离 ≤ '+by('cm').value+' cm';
  distanceReading.hidden=false;
  const measured=by('distance').textContent.trim();
  distanceReading.textContent=measured==='—'?'实时距离 · 等待设备回传':'实时距离 · '+measured+(/^\d+(\.\d+)?$/.test(measured)?' cm':'');
 }else distanceReading.hidden=true;
}
const syncBeforeDirectControls=syncNodeConsole;
syncNodeConsole=function(){syncBeforeDirectControls();syncDirectControls()};
new MutationObserver(syncDirectControls).observe(by('distance'),{childList:true,subtree:true,characterData:true});

const syncBeforeEmptyCanvas=syncNodeConsole;
syncNodeConsole=function(){
 syncBeforeEmptyCanvas();
 soundResponseNode.hidden=!hasGeneratedRule||kind!=='combo';
 soundResponseNode.querySelector('.sound-response-value').textContent=tone==='消防警笛'?'警报声音 · 消防警笛':tone;
 if(kind==='combo'){by('responseNodeName').textContent='灯光';by('responseNodeValue').textContent=by('pickColor').value+by('pickAction').value;}
 for(const el of patchNodes)el.hidden=!hasGeneratedRule;
 wireSvg.hidden=!hasGeneratedRule;
 wireSvg.style.display=hasGeneratedRule?'':'none';
 for(const id of ['previewNodeRule','applyNodeRule','stopNodeRule'])by(id).disabled=!hasGeneratedRule;
 if(!hasGeneratedRule)by('nodeRuleStatus').textContent='请先生成规则';
};
const voiceComposer=node('section',undefined,'voice-composer');
voiceComposer.innerHTML=`<div class="input-mode-tabs" role="group" aria-label="输入方式"><button type="button" data-input-mode="voice" aria-pressed="true">语音输入</button><button type="button" data-input-mode="text" aria-pressed="false">文字输入</button></div><div class="voice-pad"><button type="button" id="holdToTalk" aria-label="按住说话，松开发送，上滑取消"><span class="hold-microphone">${micGlyph}</span><span><strong>按住说话</strong><small>松开发送 · 上滑取消</small></span></button><p id="voiceInputStatus" role="status">把你的创意说给我听</p></div>`;
nodeConsole.querySelector('.chat-composer').prepend(voiceComposer);
const voiceOverlay=node('div',undefined,'voice-recording-overlay');voiceOverlay.hidden=true;
voiceOverlay.innerHTML=`<div class="recording-card"><div class="recording-mic">${micGlyph}</div><div class="voice-wave" aria-hidden="true">${'<span></span>'.repeat(9)}</div><strong id="voiceRecordingTime">0:00</strong><p id="voiceRecordingHint">正在准备麦克风…</p><small id="voiceRecordingTranscript"></small></div>`;
nodeConsole.querySelector('.conversation').append(voiceOverlay);
let voiceSession=null,voiceStartY=0,voiceMode='voice',voiceMessage=null,playingVoice=null;
const voiceUrls=new Set(),holdToTalk=by('holdToTalk');
function setInputMode(mode){
 if(voiceSession)finishVoice(true);voiceMode=mode;
 voiceComposer.querySelector('.voice-pad').hidden=mode!=='voice';
 by('form').hidden=mode==='voice';
 voiceComposer.querySelectorAll('[data-input-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.inputMode===mode)));
 if(mode==='text')by('rule').focus();
}
voiceComposer.querySelectorAll('[data-input-mode]').forEach(b=>b.onclick=()=>setInputMode(b.dataset.inputMode));
function voiceStatus(text){by('voiceInputStatus').textContent=text}
function updateVoiceHint(s){
 voiceOverlay.classList.toggle('cancel',s.cancel);
 by('voiceRecordingHint').textContent=s.cancel?'松开取消发送':s.ready?'松开发送 · 上滑取消':'正在准备麦克风…';
 holdToTalk.classList.toggle('is-cancelling',s.cancel)
}
function cleanVoiceCapture(s){
 cancelAnimationFrame(s.frame);clearInterval(s.clock);
 s.stream?.getTracks().forEach(t=>t.stop());
 if(s.context){void s.context.close();s.context=null}
}
function makeVoiceBubble(message,data){
 const play=button('',()=>{if(!data.audio)return;if(data.audio.paused){if(playingVoice&&playingVoice!==data.audio)playingVoice.pause();playingVoice=data.audio;void data.audio.play().catch(()=>{message.classList.remove('playing')})}else data.audio.pause()});
 play.className='voice-bubble-play';play.setAttribute('aria-label','播放语音');
 play.innerHTML='<span class="voice-signal" aria-hidden="true"><i></i><i></i><i></i></span><span>'+data.seconds+'″</span>';
 message.replaceChildren(play);
 if(data.text)message.append(node('span',data.text,'voice-bubble-transcript'));
 if(data.audio){data.audio.onplay=()=>{message.classList.add('playing');play.setAttribute('aria-label','暂停语音')};data.audio.onpause=data.audio.onended=()=>{message.classList.remove('playing');play.setAttribute('aria-label','播放语音')}}
}
const addChatBeforeVoice=addChat;
addChat=function(role,text,metadata){
 addChatBeforeVoice(role,text);
 if(role==='user'&&voiceMessage){
  const entry=chatHistory.at(-1);entry.audioKey=voiceMessage.audioKey;entry.voiceSeconds=voiceMessage.seconds;
  makeVoiceBubble(chatLog.lastElementChild,voiceMessage);voiceMessage=null
 }else if(role==='user'&&metadata?.audioKey){
  const entry=chatHistory.at(-1);entry.audioKey=metadata.audioKey;entry.voiceSeconds=metadata.voiceSeconds;
  const bubble=chatLog.lastElementChild;
  void fileIO(metadata.audioKey).then(blob=>{if(!blob||!bubble.isConnected)return;const url=URL.createObjectURL(blob);voiceUrls.add(url);makeVoiceBubble(bubble,{audio:new Audio(url),seconds:metadata.voiceSeconds||1,text})}).catch(()=>{})
 }
};
async function finalizeVoice(s){
 if(s.finalized||!s.released)return;
 if(!s.cancel&&(!s.captureDone||!s.speechDone)&&!s.timedOut)return;
 s.finalized=true;clearTimeout(s.finalizeTimer);cleanVoiceCapture(s);
 if(voiceSession===s)voiceSession=null;
 voiceOverlay.hidden=true;holdToTalk.classList.remove('is-recording','is-cancelling');holdToTalk.setAttribute('aria-pressed','false');
 if(s.cancel){voiceStatus('已取消，按住可以重新说');return}
 if(!s.ready){voiceStatus(s.error||'未录到声音，请按住重试');return}
 const voiceWorkId=workId;
 const text=s.transcript.trim(),duration=Math.max(1,Math.round((s.ended-s.started)/1000));
 let audio=null,audioKey=null;
 if(s.chunks.length){const blob=new Blob(s.chunks,{type:s.recorder?.mimeType||'audio/webm'});if(blob.size){const url=URL.createObjectURL(blob);voiceUrls.add(url);audio=new Audio(url);try{audioKey='voice-'+crypto.randomUUID();await fileIO(audioKey,blob)}catch{audioKey=null}}}
 if(workId!==voiceWorkId||page!=='home'){if(audio)audio.pause();return}
 voiceMessage={audio,audioKey,seconds:duration,text};
 if(text){by('rule').value=text;by('rule').dispatchEvent(new Event('input'));translateChildRequest();voiceStatus('已发送，可以继续说')}
 else{addChat('user','语音消息');addChat('assistant','语音已录下，暂时未能转成文字。可以切换文字输入补充你的想法。');voiceStatus('语音已录下，文字识别暂不可用')}
}
function finishVoice(cancel=false){
 const s=voiceSession;if(!s||s.released)return;
 s.released=true;s.cancel=cancel||s.cancel;s.ended=Date.now();
 if(s.recorder?.state==='recording')s.recorder.stop();else s.captureDone=true;
 try{s.recognizer?.stop()}catch{s.speechDone=true}
 if(!s.recognizer)s.speechDone=true;
 if(s.cancel){try{s.recognizer?.abort()}catch{}s.captureDone=true;s.speechDone=true}
 cleanVoiceCapture(s);
 s.finalizeTimer=setTimeout(()=>{s.timedOut=true;finalizeVoice(s)},1500);
 if(!s.cancel&&s.ready){by('voiceRecordingHint').textContent='正在转成文字…';voiceOverlay.classList.add('transcribing')}
 finalizeVoice(s)
}
async function startVoice(){
 if(voiceSession)return;
 const s={chunks:[],transcript:'',ready:false,released:false,cancel:false,started:Date.now(),speechDone:!recognition,captureDone:false};
 voiceSession=s;voiceOverlay.hidden=false;voiceOverlay.classList.remove('cancel','transcribing');by('voiceRecordingTime').textContent='0:00';by('voiceRecordingTranscript').textContent='';updateVoiceHint(s);
 holdToTalk.setAttribute('aria-pressed','true');holdToTalk.classList.add('is-recording');
 if(!navigator.mediaDevices?.getUserMedia){s.error='当前浏览器无法使用麦克风，请切换文字输入';finishVoice(true);voiceStatus(s.error);return}
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(s.released||voiceSession!==s){stream.getTracks().forEach(t=>t.stop());return}
  s.stream=stream;s.ready=true;s.started=Date.now();updateVoiceHint(s);
  s.context=new AudioContext();await s.context.resume();
  if(s.released)return;
  const source=s.context.createMediaStreamSource(stream),analyser=s.context.createAnalyser();analyser.fftSize=256;source.connect(analyser);const samples=new Uint8Array(analyser.frequencyBinCount),bars=[...voiceOverlay.querySelectorAll('.voice-wave span')];
  function animate(){
   if(s.released)return;analyser.getByteFrequencyData(samples);
   bars.forEach((bar,i)=>{let sum=0;for(let j=i*5;j<i*5+5;j++)sum+=samples[j]||0;bar.style.height=(5+sum/5/255*40)+'px'});s.frame=requestAnimationFrame(animate)
  }animate();
  if(window.MediaRecorder){
   s.recorder=new MediaRecorder(stream);s.recorder.ondataavailable=e=>{if(e.data.size)s.chunks.push(e.data)};s.recorder.onstop=()=>{s.captureDone=true;finalizeVoice(s)};s.recorder.onerror=()=>{s.captureDone=true;finalizeVoice(s)};s.recorder.start()
  }else s.captureDone=true;
  if(recognition){
   s.recognizer=new recognition();s.recognizer.lang=document.documentElement.lang==='en'?'en-US':'zh-CN';s.recognizer.interimResults=true;s.recognizer.continuous=true;
   s.recognizer.onresult=e=>{s.transcript=Array.from(e.results).map(r=>r[0].transcript).join('');by('voiceRecordingTranscript').textContent=s.transcript};
   s.recognizer.onend=()=>{s.speechDone=true;finalizeVoice(s)};
   s.recognizer.onerror=()=>{s.speechDone=true;finalizeVoice(s)};
   try{s.recognizer.start()}catch{s.speechDone=true}
  }
  s.clock=setInterval(()=>{const sec=Math.floor((Date.now()-s.started)/1000);by('voiceRecordingTime').textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');if(sec>=60)finishVoice()},200)
 }catch{
  s.error='麦克风未启用，请检查权限或切换文字输入';finishVoice(true);voiceStatus(s.error)
 }
}
holdToTalk.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();voiceStartY=e.clientY;holdToTalk.setPointerCapture(e.pointerId);void startVoice()};
holdToTalk.onpointermove=e=>{const s=voiceSession;if(!s||s.released)return;s.cancel=voiceStartY-e.clientY>65;updateVoiceHint(s)};
holdToTalk.onpointerup=()=>finishVoice();
holdToTalk.onpointercancel=()=>finishVoice(true);
holdToTalk.oncontextmenu=e=>e.preventDefault();
holdToTalk.onkeydown=e=>{if([' ','Enter'].includes(e.key)&&!e.repeat){e.preventDefault();void startVoice()}};
holdToTalk.onkeyup=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();finishVoice()}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&voiceSession)finishVoice(true)});
function cancelVoiceInput(){if(voiceSession)finishVoice(true);if(playingVoice)playingVoice.pause()}
window.addEventListener('workshop-route',cancelVoiceInput);window.addEventListener('pagehide',()=>{cancelVoiceInput();voiceUrls.forEach(url=>URL.revokeObjectURL(url))});
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelVoiceInput()});
setInputMode('voice');

paintBench();renderMine();showStudio(location.hash==='#lab');if(restricted())switchTab('parent');
})();
