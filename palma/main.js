'use strict';
const $=id=>document.getElementById(id);
const STORE='chika.palm.v1', defaults=()=>({count:9,frequency:'1',seconds:5,reps:5,voice:true,effects:true,timer:true,labels:true,skip:true,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,order:'sequence',exerciseIds:EXERCISES.map(x=>x.id),instructions:{}});
let cfg=defaults(),draftInstructions={},lastSpeech='',audioCtx=null;
try{cfg={...cfg,...JSON.parse(localStorage.getItem(STORE)||'{}')}}catch{}
function save(){document.body.classList.toggle('reduced',cfg.reduced);$('sound').setAttribute('aria-pressed',String(cfg.voice));try{localStorage.setItem(STORE,JSON.stringify(cfg))}catch{}}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function makeSprite(p,extra=''){const el=document.createElement('span');el.className='sprite '+extra;el.style.setProperty('--x',p.col*20+'%');el.style.setProperty('--y',p.row*50+'%');el.setAttribute('aria-hidden','true');return el;}
function say(text,force=false){lastSpeech=text;if(!('speechSynthesis'in window)||(!cfg.voice&&!force))return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ru-RU';u.rate=.88;u.pitch=1.06;const voices=speechSynthesis.getVoices();const ru=voices.find(v=>/^ru[-_]/i.test(v.lang))||voices.find(v=>v.lang==='ru');if(ru)u.voice=ru;speechSynthesis.speak(u);}catch{}}
function stopSpeech(){try{window.speechSynthesis?.cancel();}catch{}}
const portraits=new Set(['fence','smile','spatula','hippo','needle','tube','clock','swing','football','jam','cup','mushroom','horse','painter']);
const portraitPath=(ex,still)=>'art/poses/'+ex.id+(still && ex.type==='dynamic'?'-still':'')+'.webp';
function preview(ex) {
 const pic=document.createElement('span');
 pic.className='mini';
 pic.setAttribute('aria-hidden','true');
 function sketch(){
  const cv=document.createElement('canvas');
  cv.width=cv.height=150;
  drawPose(cv.getContext('2d'),ex.id,1,true);
  pic.replaceChildren(cv);
 }
 if(portraits.has(ex.id)){
  const img=new Image();
  img.alt='';
  img.onload=()=>{pic.style.background='none'};
  img.onerror=sketch;
  img.src=portraitPath(ex,true);
  pic.append(img);
 }else sketch();
 return pic;
}
function renderSettings(values=cfg){draftInstructions={...(values.instructions||{})};const editor=$('edit-exercise');editor.replaceChildren(...EXERCISES.map(ex=>{const o=document.createElement('option');o.value=ex.id;o.textContent=ex.name;return o;}));showEditedInstruction();$('set-count').value=String(values.count);$('set-frequency').value=values.frequency;$('set-order').value=values.order;$('set-seconds').value=values.seconds;$('set-reps').value=values.reps;for(const key of ['voice','effects','timer','labels','skip','reduced'])$('set-'+key).checked=!!values[key];const list=$('exercise-list');list.replaceChildren();for(const ex of EXERCISES){const label=document.createElement('label');label.className='exercise-option';const cb=document.createElement('input');cb.type='checkbox';cb.value=ex.id;cb.checked=values.exerciseIds.includes(ex.id);const pic=preview(ex);const tx=document.createElement('span');tx.textContent=ex.name;const small=document.createElement('small');small.textContent=ex.type==='static'?'Удержание':'Движение';tx.append(small);label.append(cb,pic,tx);list.append(label);}}
function showEditedInstruction(){const ex=EXERCISES.find(e=>e.id===$('edit-exercise').value);if(ex)$('edit-instruction').value=draftInstructions[ex.id]||ex.instruction;}
$('edit-exercise').onchange=showEditedInstruction;$('edit-instruction').oninput=()=>{const id=$('edit-exercise').value;const value=$('edit-instruction').value.trim();if(value)draftInstructions[id]=value;else delete draftInstructions[id];};$('reset-instruction').onclick=()=>{delete draftInstructions[$('edit-exercise').value];showEditedInstruction();};
for(const b of document.querySelectorAll('[data-filter]'))b.onclick=()=>{const type=b.dataset.filter;for(const cb of $('exercise-list').querySelectorAll('input'))cb.checked=type==='all'||(type!=='none'&&EXERCISES.find(ex=>ex.id===cb.value).type===type);};
function sound(kind){if(!cfg.effects)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audioCtx ||=new AC();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});let o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';let t=audioCtx.currentTime;let f=kind==='select'?520:kind==='timer'?880:kind==='finish'?980:660;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*(kind==='select'?1.04:1.2),t+.11);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.045,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+.24);}catch{}}
const island=$('island'), item=$('harvest'), perch=$('perch'), buttons=[];
const layer=document.querySelector('.vista'),hud=document.querySelector('.hud');
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let mode='init',products=[],n=0,performed=0,queue=[],since=0,visit=0,counts={},lesson=null,frame,passed,repeatCount,interval;
function state(s){
 mode=island.dataset.mode=s;
 layer.inert=s==='lesson'||s==='finish';hud.inert=s==='lesson'||s==='fly';
 buttons.forEach(b=>b.setAttribute('aria-disabled',String(s!=='ready')));
}
for(const [i,c] of PRODUCT_CATEGORIES.entries()){
 const b=document.createElement('button');
 b.className='catcher';b.style.setProperty('--slot',[18.4,50,81.6][i]+'%');b.style.setProperty('--offset',(-1.15*i)+'s');
 b.setAttribute('aria-label',c.name);
 b.innerHTML='<span class="player"><img alt="" src="art/'+c.id+'.webp"><span class="tub"><span class="sign '+c.id+'">'+c.name+'</span></span></span>';
 b.querySelector('.sign').prepend(makeSprite(PRODUCTS.find(p=>p.id===c.icon)));
 $('monkeys').append(b);buttons.push(b);b.onclick=()=>attempt(b,c);
}
function pose(index){[...perch.children].forEach((el,i)=>el.hidden=index!==i)}
function position(x,y,scale=1,rotation=0){
 item.style.transform='translate(-50%,-50%) rotate('+rotation+'deg) scale('+scale+')';
 item.style.left=x+'px';item.style.top=y+'px'
}
function hand(t=1){
 const r=perch.getBoundingClientRect(),w=item.offsetWidth;
 return [r.x+r.width*(.82+.11*t)+w*.17*t,r.y+r.height*(.81-.40*t)-w*.39*t]
}
function animate(ms,draw){
 if(cfg.reduced){draw(1);return Promise.resolve()}
 return new Promise(resolve=>{const start=performance.now();function tick(now){const p=Math.min(1,Math.max(0,(now-start)/ms));draw(p);if(p<1)requestAnimationFrame(tick);else resolve()}requestAnimationFrame(tick)})
}
function particles(x,y,finish=false){
 if(cfg.reduced)return;
 for(let i=0;i<(finish?55:13);i++){
  const el=document.createElement('i'),a=i*2.4;el.style.left=(finish?Math.random()*innerWidth:x)+'px';el.style.top=(finish?-20:y)+'px';
  el.style.background=['#ffee66','#fff','#ffd437','#ff9179'][i%4];$('burst').append(el);
  let dx=finish?Math.random()*160-80:Math.cos(a)*(35+Math.random()*68),dy=finish?innerHeight+60:Math.sin(a)*92;
  const fx=el.animate([{transform:'scale(.4)'},{transform:'translate('+dx*.65+'px,'+(dy*.43-30)+'px) scale(1.3) rotate(76deg)',offset:.45},{transform:'translate('+dx+'px,'+dy+'px) rotate(163deg)',opacity:0}],{duration:finish?2100:600,delay:finish?i*20:0});
  fx.onfinish=()=>el.remove()
 }
}
function start(){
 stopSpeech();queue=[];n=performed=since=0;counts={};$('celebrate').hidden=true;
 products=shuffle(PRODUCT_CATEGORIES.flatMap(c=>shuffle(PRODUCTS.filter(p=>p.category===c.id)).slice(0,cfg.count/3)));
 score();present()
}
function score(){$('points').textContent=n+' / '+products.length}
function promptProduct(){
 const p=products[n];if(!p)return;
 $('name').textContent=cfg.labels?p.name:'';
 $('hint').textContent='';
 $('hear').setAttribute('aria-label',p.name+'. Повторить подсказку');
 say(p.name+'. Выбери корзину.')
}
async function present(){
 const token=++visit;state('pick');pose(0);item.hidden=false;item.replaceChildren(makeSprite(products[n]));$('name').textContent='';$('hint').textContent='';
 await animate(470,t=>{if(visit!==token)return;pose(t<.48?0:1);position(...hand(t),.24+.76*t,-24*(1-t))});
 if(token!==visit)return;
 state('ready');promptProduct();prepareLesson()
}
window.addEventListener('resize',()=>{if(mode==='ready')position(...hand())});
async function attempt(b,c){
 if(mode!=='ready')return;
 const p=products[n];
 if(c.id!==p.category){
  $('hint').textContent='Попробуй другую корзину';
  say('Попробуй другую корзину.');
  if(!cfg.reduced)b.animate([{rotate:'0deg'},{rotate:'-4deg'},{rotate:'3deg'},{rotate:'0deg'}],{duration:400});
  return
 }
 stopSpeech();state('fly');sound('select');b.classList.add('leap');b.style.zIndex=4;
 const target=b.querySelector('.tub').getBoundingClientRect(),[x,y]=hand();
 const dx=(innerWidth*.5-target.left-target.width*.5)*.40;
 const height=Math.min(innerHeight*.11,target.top*.19);
 const endX=target.left+target.width/2+dx,endY=target.top+.38*target.height-height;
 const move=(u,v)=>b.style.transform='translate('+u+'px,'+v+'px)';
 await animate(1020,t=>{
  pose(t<.21?1:2);
  let u=Math.max(0,(t-.13)/.87);
  let s=u*u*(3-2*u);
  move(dx*s,-height*s+Math.sin(u*2*Math.PI)*height*.24);
  position(x+(endX-x)*u,y+(endY-y)*u-4*u*(1-u)*Math.min(innerHeight*.175,y*.77),1-.25*u-.75*Math.max(0,(u-.82)/.18),u*210);
 });
 item.hidden=true;sound('good');particles(endX,endY);n++;score();since++;counts[c.id]=(counts[c.id]||0)+1;
 await animate(380,t=>{move(dx*(1-t),-height*(1-t)+Math.sin(t*Math.PI)*height*.45)});
 b.style.transform='';b.classList.remove('leap');b.style.zIndex='';pose(0);
 let due=cfg.frequency==='basket'?counts[c.id]===products.length/3:since>=Number(cfg.frequency)||n===products.length;
 if(due&&cfg.exerciseIds.length){since=0;openLesson(c)}else advance()
}
function advance(){
 if(n<products.length){present();return}
 state('finish');$('celebrate').hidden=false;$('total').textContent='Поймано '+n+' из '+n+'  •  Упражнений '+performed;
 $('again').focus({preventScroll:true});particles(0,0,true);sound('finish');say('Ура! Весь урожай собран! Спасибо за помощь.')
}
const ctx=$('face').getContext('2d');
function prepareLesson(){
 if(!cfg.exerciseIds.length)return;
 if(!queue.length){
  const available=EXERCISES.filter(e=>cfg.exerciseIds.includes(e.id));
  const order=['fence','clock','smile','tube','swing','spatula','hippo','cup','football','horse','needle','jam','mushroom','painter','teeth'];
  queue=cfg.order==='random'?shuffle(available):available.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id))
 }
 const next=queue[0];
 if(next&&portraits.has(next.id))loadPortrait(portraitPath(next,cfg.reduced));
}
function openLesson(c){
 prepareLesson();
 lesson=queue.shift();state('lesson');$('practice').hidden=false;
 $('medal').className=c.id;$('title').textContent=lesson.name;$('directions').textContent=cfg.instructions[lesson.id]||lesson.instruction;
 $('counter').hidden=!cfg.timer;$('omit').hidden=!cfg.skip;
 replay();$('done').focus({preventScroll:true})
}
// A separate object URL starts each four-second loop from its first frame.
const poseCache=new Map();
let sequence=0,poseURL;
function loadPortrait(path){
 if(location.protocol==='file:')return Promise.resolve(null);
 if(!poseCache.has(path)){
  const pending=fetch(path).then(r=>{
   if(!r.ok)throw Error(path);
   return r.blob();
  }).catch(()=>{poseCache.delete(path);return null});
  poseCache.set(path,pending);
 }
 return poseCache.get(path);
}
const coach=$('replay').querySelector('img');
const demo=$('demo');
function stopPortrait(){
 ++sequence;
 cancelAnimationFrame(frame);
 demo.hidden=true;
 demo.removeAttribute('src');
 if(poseURL)URL.revokeObjectURL(poseURL);
 poseURL=null;
}
async function showPortrait(ex,token){
 const path=portraitPath(ex,cfg.reduced);
 const blob=await loadPortrait(path);
 if(token!==sequence)return;
 const url=blob?(poseURL=URL.createObjectURL(blob)):path;
 demo.src=url;
 try{await demo.decode()}catch{
  if(token===sequence)drawOriginal();
  return;
 }
 if(token!==sequence)return;
 coach.hidden=true;
 demo.hidden=false;
}
function replay(){
 stopPortrait();clearInterval(interval);interval=null;passed=0;repeatCount=0;updateCounter();
 coach.hidden=false;
 $('face').hidden=true;
 if(portraits.has(lesson.id))showPortrait(lesson,sequence);
 else drawOriginal();
 say(lesson.name+'. '+$('directions').textContent)
}
function drawOriginal(){
 $('face').hidden=false;
 const begin=performance.now();
 const draw=now=>{
   if(mode!=='lesson')return;
   let t=(now-begin)/1000;drawPose(ctx,lesson.id,t,cfg.reduced);
   if(!cfg.reduced&&(lesson.type==='dynamic'||t<1))frame=requestAnimationFrame(draw)
 };
 draw(begin)
}
function updateCounter(){
 $('counter').textContent=lesson.type==='static'?(passed>=cfg.seconds?'Ещё раз':(interval?'Пауза · ':'Старт · ')+(cfg.seconds-passed)+' с'):(repeatCount===cfg.reps?'Ещё раз':'+ Повтор · '+repeatCount+' / '+cfg.reps)
}
$('counter').onclick=()=>{
 if(lesson.type==='static'){
  if(interval){clearInterval(interval);interval=null}
  else{if(passed>=cfg.seconds)passed=0;
   interval=setInterval(()=>{passed++;if(passed===cfg.seconds){clearInterval(interval);interval=null;sound('timer')}updateCounter()},1000)}
 }else{repeatCount=repeatCount===cfg.reps?0:repeatCount+1;if(repeatCount===cfg.reps)sound('timer')}
 updateCounter()
};
function closeLesson(done){
 if(mode!=='lesson')return;
 clearInterval(interval);stopPortrait();stopSpeech();if(done)performed++;
 $('practice').hidden=true;advance()
}
$('done').onclick=()=>closeLesson(true);$('omit').onclick=()=>closeLesson(false);
$('replay').onclick=$('show-again').onclick=replay;
$('directions').onclick=()=>say($('directions').textContent,true);
$('hear').onclick=()=>{if(mode==='ready')say(products[n].name+'. '+$('hint').textContent,true)};
$('again').onclick=start;
$('new').onclick=()=>{if(mode==='fly')return;if(n&&mode!=='finish')$('confirm-dialog').showModal();else start()};
$('confirm-no').onclick=()=>$('confirm-dialog').close();$('confirm-yes').onclick=()=>{$('confirm-dialog').close();start()};
$('settings').onclick=()=>{stopSpeech();renderSettings();$('settings-dialog').showModal()};
$('settings-close').onclick=()=>$('settings-dialog').close();
$('defaults').onclick=()=>renderSettings(defaults());
$('save-settings').onclick=()=>{
 let v={instructions:{...draftInstructions},exerciseIds:[...$('exercise-list').querySelectorAll(':checked')].map(c=>c.value)};
 for(const k of ['count','seconds','reps'])v[k]=Number($('set-'+k).value);
 for(const k of ['frequency','order'])v[k]=$('set-'+k).value;
 for(const k of ['voice','effects','timer','labels','skip','reduced'])v[k]=$('set-'+k).checked;
 if(v.exerciseIds.join()!==cfg.exerciseIds.join()||v.order!==cfg.order)queue=[];
 cfg=v;save();$('settings-dialog').close();
 if(!n&&products.length!==cfg.count)start();else if(mode==='ready')promptProduct()
};
$('sound').onclick=()=>{cfg.voice=!cfg.voice;save();if(cfg.voice&&mode==='ready')promptProduct();else stopSpeech()};
$('fullscreen').hidden=!document.fullscreenEnabled;
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('hint').textContent='Полный экран недоступен'}};
save();
$('play').onclick=()=>{
 $('cover').hidden=true;
 island.hidden=false;
 start();
 buttons[0].focus({preventScroll:true,focusVisible:false});
};
