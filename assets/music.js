'use strict';
/* LUMIA — Motor de trilha por estados (slots do mapa do Bruno).
   Público: temas originais sintetizados na função/vibe de cada slot.
   Pessoal: arquivos do Bruno guardados no aparelho (IndexedDB),
   substituindo o tema original daquele slot. Nenhum áudio comercial
   é hospedado no deploy público. */
(function(){
const MIN=[0,2,3,5,7,8,10],MAJ=[0,2,4,5,7,9,11],DOR=[0,2,3,5,7,9,10],PHR=[0,1,3,5,7,8,10],LYD=[0,2,4,6,7,9,11];
function T(label,ref,group,o){return Object.assign({label,ref,group,bpm:64,root:45,scale:MIN,chords:[0,-4,3,-2],
 wave:'sine',arp:.5,bass:.6,pad:.5,bright:900,gain:.9,perc:0,lead:.25},o||{})}
const SLOTS={
 entrada:T('Entrada — tema principal','Resonance (Slowed + Reverb)','Entrada e menu',{bpm:58,root:43,scale:DOR,chords:[0,-2,-4,3],arp:.55,pad:.7,bright:1100,gain:1}),
 menu:T('Menu parado / configurações','Aphex Twin — XTAL (slowed)','Entrada e menu',{bpm:52,root:41,arp:.35,pad:.8,bright:700,gain:.8}),
 transicao:T('Transição entrada → primeiro mundo','Illusionary Daytime x Melancholy','Entrada e menu',{bpm:56,root:45,scale:LYD,chords:[0,5,-2,3],arp:.6,pad:.6,bright:1300}),
 mundosAurora:T('Tela de mundos / Aurora','t e l e p a t h — 星間性交','Entrada e menu',{bpm:60,root:46,scale:DOR,arp:.65,pad:.55,bright:1200}),
 catChegada:T('Catedral — chegada','Geometric Vision — Luna','Mundo I · Catedral',{bpm:62,root:40,scale:PHR,chords:[0,1,-2,0],arp:.45,pad:.6,bright:800}),
 catFios:T('Catedral — Rua dos Fios','Phantogram — Black Out Days (remix)','Mundo I · Catedral',{bpm:72,root:41,arp:.6,bass:.85,perc:.35,bright:1000}),
 catGaleria:T('Catedral — Galeria / Cripta','mr.kitty — habits (slowed)','Mundo I · Catedral',{bpm:66,root:39,arp:.55,bass:.8,perc:.3,bright:750}),
 catTorre:T('Catedral — Torre / Rosácea','Cosmos X (Slowed + Reverb)','Mundo I · Catedral',{bpm:54,root:43,scale:DOR,arp:.5,pad:.85,bright:1400,lead:.4}),
 catCrise:T('Catedral — crise / apagão','Sidewalks and Skeletons — THE VOID','Mundo I · Catedral',{bpm:48,root:36,scale:PHR,chords:[0,1,0,-1],arp:.18,bass:1,pad:.9,bright:420,perc:.5,gain:1}),
 sangEscolha:T('Lua de Sangue — escolha Elias/Vera','Kate Bush — Running Up That Hill (slowed)','Mundo II · Lua de Sangue',{bpm:63,root:44,scale:DOR,chords:[0,-4,5,-2],arp:.6,pad:.65,bright:1250,lead:.55,gain:1}),
 sangCruzes:T('Lua de Sangue — Campo das Cruzes','min awel dekika — slowed reverb','Mundo II · Lua de Sangue',{bpm:55,root:42,arp:.45,pad:.75,bright:850}),
 sangMemoria:T('Lua de Sangue — memória / sinos','Her\u2019s — What Once Was (slowed)','Mundo II · Lua de Sangue',{bpm:58,root:45,scale:MAJ,chords:[0,-3,5,-5],arp:.55,pad:.6,bright:1150,lead:.4}),
 sangBosque:T('Lua de Sangue — bosque / sombra','Ark Patrol — Sinner','Mundo II · Lua de Sangue',{bpm:74,root:40,arp:.6,bass:.9,perc:.45,bright:900}),
 sangCoracao:T('Lua de Sangue — Coração da Árvore','Весёлые Ребята — В последний раз (slowed)','Mundo II · Lua de Sangue',{bpm:57,root:43,scale:DOR,arp:.5,pad:.8,bright:1050,lead:.45}),
 sangVolta:T('Lua de Sangue — volta transformada','Kate Bush — retorno curto','Mundo II · Lua de Sangue',{bpm:63,root:44,scale:DOR,chords:[0,-4,5,-2],arp:.5,pad:.7,bright:1200,lead:.4}),
 luaTema:T('Campo Violeta — tema de Lila e Brilho','Yu Yu Hakusho Romantic (super slowed)','Mundo III · Campo Violeta',{bpm:60,root:47,scale:MAJ,chords:[0,-3,5,7],arp:.65,pad:.6,bright:1500,lead:.45}),
 luaLago:T('Campo Violeta — Lago / Mar Roxo livre','scizzie — aquatic ambience','Mundo III · Campo Violeta',{bpm:50,root:46,scale:LYD,arp:.4,pad:.85,bright:1000,gain:.8}),
 luaFlores:T('Campo Violeta — Flores e memórias','Daniel.mp3 — Childhood (slowed)','Mundo III · Campo Violeta',{bpm:56,root:48,scale:MAJ,chords:[0,5,-3,7],arp:.6,pad:.55,bright:1400,lead:.4}),
 luaColina:T('Campo Violeta — Colina da Árvore','Deja Blu — Lake Song','Mundo III · Campo Violeta',{bpm:59,root:45,scale:LYD,arp:.55,pad:.7,bright:1350}),
 luaPlantar:T('Campo Violeta — plantar a sétima flor','Ennja — Let Go','Mundo III · Campo Violeta',{bpm:54,root:47,scale:MAJ,chords:[0,-5,5,7],arp:.5,pad:.8,bright:1500,lead:.5,gain:1}),
 abVale:T('Aurora — chegada ao Vale','Marvel83\u2019 — Welcome To My World','Terras da Aurora',{bpm:82,root:45,scale:MAJ,chords:[0,5,7,-3],arp:.7,bass:.7,perc:.35,bright:1700,lead:.4,gain:1}),
 abEstrada:T('Aurora — estradas / descoberta','Kalax — Pixel Sunset Drive','Terras da Aurora',{bpm:88,root:43,scale:DOR,arp:.75,bass:.85,perc:.5,bright:1600}),
 abDia:T('Aurora — Vale e Claustro de dia','Summer Trip in Japan','Terras da Aurora',{bpm:78,root:47,scale:MAJ,arp:.65,perc:.3,bright:1700,lead:.4}),
 abFarois:T('Aurora — faróis / ponto alto','Asadov — Flying','Terras da Aurora',{bpm:92,root:46,scale:LYD,arp:.8,bass:.8,perc:.55,bright:1900,lead:.5}),
 abTarde:T('Aurora — Ponte/Distrito ao entardecer','late autumn nights — house mix','Terras da Aurora',{bpm:96,root:41,arp:.55,bass:1,perc:.8,bright:1200}),
 abMercado:T('Aurora — mercado / encontro','Naomi Sharon — Another Life (Afro House)','Terras da Aurora',{bpm:100,root:43,scale:DOR,arp:.6,bass:1,perc:.9,bright:1400}),
 abFesta:T('Aurora — festa do distrito','Prospa, Cloonee & Sybil — Free Your Mind','Terras da Aurora',{bpm:112,root:44,arp:.65,bass:1,perc:1,bright:1600,gain:1}),
 abNoiteDistrito:T('Aurora — noite quente no Distrito','Amr Diab — Tamally Maak (edit)','Terras da Aurora',{bpm:94,root:42,scale:PHR,arp:.6,bass:.9,perc:.75,bright:1300,lead:.45}),
 abSwing:T('Aurora — tarde social do Distrito','Swing Lynn','Terras da Aurora',{bpm:104,root:47,scale:MAJ,chords:[0,5,7,5],arp:.7,bass:.75,perc:.55,bright:1800,lead:.55}),
 abCastelo:T('Aurora — Castelo da Névoa','Tonebox & Rogue VHS — Iron Sky','Terras da Aurora',{bpm:70,root:38,scale:PHR,arp:.5,bass:.95,perc:.5,bright:700}),
 abChefe:T('Aurora — chefe / perseguição','Ark Patrol — Sinner','Terras da Aurora',{bpm:96,root:39,arp:.65,bass:1,perc:.85,bright:950,gain:1}),
 abMadrugada:T('Aurora — madrugada segura / casa','Stive Morgan — Sea of Tranquility','Terras da Aurora',{bpm:50,root:44,scale:LYD,arp:.35,pad:.9,bright:950,gain:.75}),
 finalAurora:T('Final — Aurora dos Três Mundos','Enigma — The Rivers Of Belief','Finais e créditos',{bpm:62,root:45,scale:MAJ,chords:[0,-3,5,7],arp:.6,pad:.85,bright:1700,lead:.6,gain:1.05}),
 finalTerras:T('Final — Terras abertas (Temporada 1)','Marvel83\u2019 — Welcome To My World','Finais e créditos',{bpm:84,root:45,scale:MAJ,chords:[0,5,7,-3],arp:.75,bass:.75,perc:.4,bright:1800,lead:.5,gain:1.05}),
 casa:T('Retorno à casa / encerrar sessão','wiv — home (slowed + reverb)','Finais e créditos',{bpm:54,root:46,scale:MAJ,arp:.45,pad:.8,bright:1150,gain:.85}),
 creditos:T('Créditos','THANKS FOR PLAYING','Finais e créditos',{bpm:66,root:47,scale:MAJ,chords:[0,5,-3,7],arp:.6,pad:.7,bright:1600,lead:.5,gain:1})
};
const mf=m=>440*Math.pow(2,(m-69)/12);
let AC=null,musicMaster=null,sfxMaster=null,echoIn=null,unlocked=false,muted=false;
let musicVol=.8,sfxVol=.9,duckF=1,duckTimer=0;
let desired='entrada',current=null,deck=null,fading=[];
const personal={},personalPos={},synthStep={};
let onPersonalChange=null;
function idb(){return new Promise((res,rej)=>{const r=indexedDB.open('lumia-trilha',1);
 r.onupgradeneeded=()=>r.result.createObjectStore('slots');
 r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function loadPersonal(){try{const db=await idb();
 await new Promise(res=>{const tx=db.transaction('slots').objectStore('slots').openCursor();
  tx.onsuccess=e=>{const c=e.target.result;if(c){personal[c.key]={blob:c.value.blob,name:c.value.name,
   url:URL.createObjectURL(c.value.blob)};c.continue()}else res()};
  tx.onerror=()=>res()});
 if(onPersonalChange)onPersonalChange()}catch(e){}}
async function setPersonal(slot,file){const db=await idb();
 await new Promise((res,rej)=>{const tx=db.transaction('slots','readwrite');
  tx.objectStore('slots').put({blob:file,name:file.name},slot);
  tx.oncomplete=res;tx.onerror=()=>rej(tx.error)});
 if(personal[slot])URL.revokeObjectURL(personal[slot].url);
 personal[slot]={blob:file,name:file.name,url:URL.createObjectURL(file)};
 if(current===slot){const d=deck;current=null;play(slot,{fade:1.2});if(d)fadeOut(d,1.2)}
 if(onPersonalChange)onPersonalChange()}
async function removePersonal(slot){const db=await idb();
 await new Promise(res=>{const tx=db.transaction('slots','readwrite');
  tx.objectStore('slots').delete(slot);tx.oncomplete=res;tx.onerror=res});
 if(personal[slot])URL.revokeObjectURL(personal[slot].url);
 delete personal[slot];delete personalPos[slot];
 if(current===slot){const d=deck;current=null;play(slot,{fade:1.2});if(d)fadeOut(d,1.2)}
 if(onPersonalChange)onPersonalChange()}
function init(){if(AC)return true;
 try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return false}
 musicMaster=AC.createGain();musicMaster.connect(AC.destination);
 sfxMaster=AC.createGain();sfxMaster.connect(AC.destination);
 // eco + reverberação gerada: sensação slowed/reverb sem arquivo
 echoIn=AC.createGain();
 const delay=AC.createDelay(1);delay.delayTime.value=.34;
 const fb=AC.createGain();fb.gain.value=.32;
 const wet=AC.createGain();wet.gain.value=.16;
 echoIn.connect(delay);delay.connect(fb);fb.connect(delay);delay.connect(wet);wet.connect(musicMaster);
 const len=AC.sampleRate*2.2,imp=AC.createBuffer(2,len,AC.sampleRate);
 for(let ch=0;ch<2;ch++){const d=imp.getChannelData(ch);
  for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}
 const conv=AC.createConvolver();conv.buffer=imp;
 const cwet=AC.createGain();cwet.gain.value=.22;
 echoIn.connect(conv);conv.connect(cwet);cwet.connect(musicMaster);
 applyLevels();return true}
function applyLevels(){const mv=muted?0:musicVol*duckF;
 if(musicMaster)musicMaster.gain.setTargetAtTime(mv*.9,AC.currentTime,.08);
 if(sfxMaster)sfxMaster.gain.setTargetAtTime(muted?0:sfxVol,AC.currentTime,.05);
 [deck,...fading].forEach(d=>{if(d&&d.type==='file')d.audio.volume=Math.max(0,Math.min(1,mv*d.level*d.base))})}
function note(dest,freq,t,dur,type,vol,bright){const o=AC.createOscillator(),g=AC.createGain(),f=AC.createBiquadFilter();
 o.type=type;o.frequency.value=freq;f.type='lowpass';f.frequency.value=bright||1000;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.03);
 g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(f);f.connect(g);g.connect(dest);o.start(t);o.stop(t+dur+.05)}
function noiseHit(dest,t,dur,vol,hp){const len=Math.max(1,AC.sampleRate*dur|0),buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);
 for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
 const s=AC.createBufferSource();s.buffer=buf;const f=AC.createBiquadFilter();
 f.type=hp?'highpass':'lowpass';f.frequency.value=hp?6000:300;
 const g=AC.createGain();g.gain.value=vol;s.connect(f);f.connect(g);g.connect(dest);s.start(t)}
function makeSynthDeck(slot){const th=SLOTS[slot];
 const g=AC.createGain();g.gain.value=0;g.connect(musicMaster);g.connect(echoIn);
 const d={type:'synth',slot,level:0,base:th.gain*.16,gain:g,step:synthStep[slot]||0,
  next:AC.currentTime+.06,timer:null,
  setLevel(v){this.level=v;g.gain.setTargetAtTime(v*this.base,AC.currentTime,.12)}};
 const stepDur=60/th.bpm/2;
 d.timer=setInterval(()=>{if(!AC)return;
  while(d.next<AC.currentTime+.32){schedule(d,th,d.step,d.next,stepDur);d.step++;d.next+=stepDur}},90);
 d.stop=()=>{clearInterval(d.timer);synthStep[slot]=d.step;
  setTimeout(()=>{try{g.disconnect()}catch(e){}},400)};
 return d}
function schedule(d,th,step,t,stepDur){const bar=Math.floor(step/8),s8=step%8;
 const chord=th.chords[bar%th.chords.length],root=th.root+chord;
 const rnd=((step*2654435761)>>>0)/4294967296;
 if(s8===0)[0,th.scale[2],th.scale[4]].forEach(iv=>
  note(d.gain,mf(root+12+iv),t,stepDur*8.5,'triangle',.16*th.pad,th.bright));
 if(s8%4===0&&th.bass>0)note(d.gain,mf(root-12),t,stepDur*3.4,'sine',.5*th.bass,420);
 if(rnd<th.arp){const iv=th.scale[(step*3+bar)%th.scale.length]+(rnd<.25?24:12);
  note(d.gain,mf(root+iv),t,stepDur*2.6,th.wave,.20,th.bright)}
 if(s8===6&&rnd<th.lead)note(d.gain,mf(root+12+th.scale[4]),t,stepDur*5,'sine',.16,th.bright*1.3);
 if(th.perc>0){if(s8%2===0){const o=AC.createOscillator(),g=AC.createGain();
   o.type='sine';o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(42,t+.16);
   g.gain.setValueAtTime(.5*th.perc,t);g.gain.exponentialRampToValueAtTime(.0001,t+.2);
   o.connect(g);g.connect(d.gain);o.start(t);o.stop(t+.22)}
  if(s8%2===1)noiseHit(d.gain,t,.05,.10*th.perc,true);
  if(s8===4)noiseHit(d.gain,t,.14,.16*th.perc,false)}}
function makeFileDeck(slot){const audio=new Audio(personal[slot].url);
 audio.loop=true;audio.preload='auto';audio.volume=0;
 const d={type:'file',slot,level:0,base:.92,audio,
  setLevel(v){this.level=v;applyLevels()},
  stop(){personalPos[slot]=audio.currentTime;audio.pause();audio.removeAttribute('src')}};
 audio.addEventListener('loadedmetadata',()=>{const p=personalPos[slot]||0;
  if(p>0&&audio.duration&&p<audio.duration-1)audio.currentTime=p});
 audio.play().catch(()=>{});
 return d}
function fadeOut(d,sec){if(!d)return;fading.push(d);const from=d.level,t0=performance.now();
 const iv=setInterval(()=>{const f=Math.max(0,1-(performance.now()-t0)/(sec*1000));
  d.setLevel(from*f);if(f<=0){clearInterval(iv);d.stop();
   fading=fading.filter(x=>x!==d)}},50)}
function fadeIn(d,sec){const t0=performance.now();
 const iv=setInterval(()=>{const f=Math.min(1,(performance.now()-t0)/(sec*1000));
  d.setLevel(f);if(f>=1)clearInterval(iv)},50)}
function play(slot,opts){opts=opts||{};if(!SLOTS[slot])return;
 desired=slot;
 if(!unlocked||muted&&false)return;
 if(current===slot&&deck)return;
 if(!init())return;
 if(AC.state==='suspended')AC.resume();
 const fade=opts.fade!=null?opts.fade:2.8;
 const old=deck;
 deck=personal[slot]?makeFileDeck(slot):makeSynthDeck(slot);
 current=slot;fadeIn(deck,Math.max(.4,fade));
 if(old)fadeOut(old,Math.max(.3,fade*.92));
 applyLevels()}
function unlock(){if(!init())return;unlocked=true;
 if(AC.state==='suspended')AC.resume();
 if(!deck||current!==desired)play(desired,{fade:2.2})}
function stopAll(fade){if(deck)fadeOut(deck,fade||1.2);deck=null;current=null}
function duck(amount,sec){duckF=amount==null?.42:amount;applyLevels();
 clearTimeout(duckTimer);duckTimer=setTimeout(()=>{duckF=1;applyLevels()},(sec||1.4)*1000)}
function sting(){if(!unlocked||!init())return;duck(.4,1.5);
 [659.25,987.77,1318.5].forEach((f,i)=>note(sfxMaster,f,AC.currentTime+i*.1,1.1,'sine',.14,2600))}
function setVolumes(m,s){if(m!=null)musicVol=m;if(s!=null)sfxVol=s;applyLevels()}
function setMuted(m){muted=!!m;applyLevels();
 if(!muted&&unlocked&&!deck)play(desired,{fade:1.6})}
loadPersonal();
window.LUMIA_MUSIC={SLOTS,play,unlock,duck,sting,stopAll,setVolumes,setMuted,
 setPersonal,removePersonal,
 set onPersonalChange(fn){onPersonalChange=fn},
 get onPersonalChange(){return onPersonalChange},
 personal:()=>Object.fromEntries(Object.entries(personal).map(([k,v])=>[k,v.name])),
 sfxDest:()=>{init();return sfxMaster},ctx:()=>{init();return AC},
 state:()=>({current,desired,unlocked,muted,musicVol,sfxVol,
  deckType:deck?deck.type:null,level:deck?deck.level:0,
  personal:Object.keys(personal)})};
})();
