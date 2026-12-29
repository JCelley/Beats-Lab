// One function around everything. A plain { } block here makes Safari on iPadOS 15 lose variables and stop.
(()=>{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// iPads before iPadOS 15.4 have no pop-up windows, so make simple ones
for(const e of document.querySelectorAll('dialog'))if(!e.showModal){e.classList.add('old');e.showModal=()=>{e.setAttribute('open','');e.scrollTop=0};e.close=()=>{e.removeAttribute('open');if(e.onclose)e.onclose()};addEventListener('keydown',k=>{if(k.key==='Escape'&&e.hasAttribute('open'))e.close()})}
// ---------- pattern helpers ----------
// One-bar parts follow the chord of the bar: r = semitones above its root, c = the whole chord, a = a step of its arpeggio.
// M parts are two bars long and stay on the key's five safe notes.
const B=s=>s.split(' ').map(e=>[...e.split(':').map(Number),'r']);
const M=s=>s.split(' ').map(e=>e.split(':').map(Number));
const C=s=>s.split(' ').map(e=>{const[a,l]=e.split(':').map(Number);return[a,0,l,'c']});
const A=s=>[...s].flatMap((c,i)=>c==='.'?[]:[[i,+c,1,'a']]);
// ---------- chords, one per bar. [semitones from the minor key note, minor?, seventh] ----------
const DG={i:[0,1,10],III:[3,0,11],iv:[5,1,10],v:[-5,1,10],VI:[-4,0,11],VII:[-2,0,10]};
const PROG={pop:['Pop hit','III VII i VI'],happy:['Campfire','III VI VII VI'],fifties:['Doo-wop','III i VI VII'],road:['Road trip','i VI III VII'],epic:['Epic quest','i VII VI VII'],dream:['Dreamy','i VI'],canon:['Wedding march','III VII i v VI III VI VII'],jazz:['Smooth','iv VII III i'],sad:['Rainy day','i iv VI v'],spooky:['Spooky','i i VI v'],one:['Stay on one chord','i'],own:['Make your own','']};
const degs=()=>S.prog==='own'?S.own:PROG[S.prog][1].split(' ');
const cname=g=>KEYS[(DG[g][0]+S.key+24)%12]+(DG[g][1]?'m':'');
function mkChord(g){const[r,m,v]=DG[g],T=m?[0,3,7]:[0,4,7];return{r,t:T.map(x=>r+x),
 v:S.rich?[...T,v].map(x=>r+x):T.map(x=>(r+x+16)%12-4).sort((a,b)=>a-b),a:[...T,12,12+T[1]].map(x=>r+x),seven:r+v}}
const chordAt=k=>{const p=degs();return mkChord(p[Math.floor(k/16)%p.length])};
let chord;
const snap=m=>{for(const x of[0,-1,1,-2,2,-3,3])if(chord.t.some(c=>(m+x-c)%12===0))return m+x;return m};
// ---------- arpeggios ----------
const APAT={up:'Up',down:'Down',updown:'Up and down',bounce:'Bounce',inout:'Outside in',hop:'Octave hop',rand:'Random',strum:'Strum',all:'All together'};
const ARH={q:['Slow',[0,4,8,12]],e:['Steady',[0,2,4,6,8,10,12,14]],s:['Fast',[...Array(16).keys()]],g:['Gallop',[0,2,3,4,6,7,8,10,11,12,14,15]],b:['Bouncy',[0,3,6,8,11,14]],o:['Off beat',[2,6,10,14]],r:['Radio',[0,3,6,10,12]]};
const rnd=x=>{const y=Math.sin(x*127.1+11.7)*43758.5;return y-Math.floor(y)};
function arpNotes(p,k,N){const hit=ARH[p.s][1],i=hit.indexOf(k);if(i<0)return null;
 const base=S.rich?[...chord.t,chord.seven]:chord.t,T=[];for(let o=0;o<p.o;o++)for(const x of base)T.push(x+12*o);T.push(chord.r+12*p.o);
 const L=T.length,u=i%(2*L-2),len=((hit[i+1]??16)-k)*p.g,w=x=>[x];let x;
 switch(p.p){case'down':x=w(T[L-1-i%L]);break;case'updown':x=w(T[u<L?u:2*L-2-u]);break;case'bounce':x=w(T[[0,Math.min(L-1,base.length*p.o-1),1,2][i%4]]);break;
  case'inout':x=w(T[i%2?L-1-(i>>1)%L:(i>>1)%L]);break;case'hop':x=w(chord.t[(i>>1)%3]+(i%2?12*p.o:0));break;case'rand':x=w(T[Math.floor(rnd(N+i)*L)]);break;case'strum':case'all':x=T;break;default:x=w(T[i%L])}
 return{x,len,strum:p.p==='strum'}}
const arp=(p,s,o,g)=>({p,s,o,g});
// ---------- built-in figures: four variations each ----------
const FIGS=[
{id:'boomer',name:'Boomer',role:'Kick and snare',col:'#ff3b5c',head:0,hat:0,drum:[{k:'x...x...x...x...',s:'....x.......x...'},{k:'x..x..x...x.....',s:'....x.......x..o'},{k:'x.....x.x.......',c:'....x.......x...'},{k:'x.x...xx..x.....',s:'....x..o.o..x...'}]},
{id:'tick',name:'Tick',role:'Hats and shakers',col:'#17c3b2',head:3,hat:1,drum:[{h:'x.x.x.x.x.x.x.x.'},{h:'xoxoxoxoxoxoxoxo'},{o:'..x...x...x...x.',a:'xoxoxoxoxoxoxoxo'},{b:'x..x..x...x.x...',h:'..x...x...x...x.'}]},
{id:'grumble',name:'Grumble',role:'Deep bass',col:'#7a4bff',head:2,hat:2,inst:'sub',oct:-24,notes:[B('0:0:6 8:0:6'),B('0:0:2 3:0:2 6:0:2 10:0:2 12:0:3'),B('2:0:2 6:0:2 10:0:2 14:0:2'),B('0:0:3 4:12:1 6:0:2 8:0:3 11:7:1 14:12:2')]},
{id:'rubber',name:'Rubber',role:'Bouncy bass',col:'#ff8a1f',head:1,hat:3,inst:'rub',oct:-12,notes:[B('0:0:1 2:0:1 6:7:1 8:0:1 12:7:1'),B('0:0:1 3:0:1 6:12:1 9:0:1 12:7:1 14:12:1'),B('0:0:4 10:7:1 12:12:2'),B('0:0:1 4:7:1 7:12:1 10:7:1 14:0:1')]},
{id:'velvet',name:'Velvet',role:'Warm keys',col:'#ff7fb2',head:4,hat:4,inst:'keys',notes:[C('0:12'),C('0:4 6:6'),C('4:3 12:3'),C('0:3 3:3 8:3 11:4')]},
{id:'stabby',name:'Stabby',role:'Chord stabs',col:'#2f7bff',head:0,hat:2,inst:'stab',notes:[C('2:1 6:1 10:1 14:1'),C('0:1 3:1 6:1'),C('4:1 7:1 12:1 15:1'),C('0:1 1:1 6:1 8:1 11:1')]},
{id:'zip',name:'Zip',role:'Lead tune',col:'#a8d82b',head:3,hat:3,inst:'lead',oct:12,notes:[M('0:0:3 4:3:2 6:5:2 8:7:6 20:5:2 22:3:2 24:0:6'),M('0:7:1 2:7:1 4:10:2 8:12:4 16:10:1 18:7:1 20:5:2 24:3:4'),M('6:12:1 8:10:1 10:7:2 22:7:1 24:5:1 26:3:2 30:0:2'),M('0:12:1 1:10:1 2:7:1 3:5:1 8:12:1 9:10:1 10:7:1 11:5:1 16:3:1 18:5:1 20:7:4 28:10:3')]},
{id:'skip',name:'Skip',role:'Plucks',col:'#ffb300',head:1,hat:1,inst:'pluck',oct:12,notes:[A('0.1.2.3.2.1.2.3.'),A('0123432101234321'),A('3..2..1.3..2..1.'),A('..4...3...4.2.0.')]},
{id:'fog',name:'Fog',role:'Soft pad',col:'#9fb4ff',head:4,hat:5,inst:'pad',notes:[C('0:15'),C('0:7 8:7'),M('0:7:15 0:12:15 16:7:15 16:12:15'),C('0:3 4:3 8:3 12:3')]},
{id:'ting',name:'Ting',role:'Bells',col:'#ffe28a',head:2,hat:0,inst:'bell',oct:24,notes:[M('0:0:2 6:7:2 12:3:2 22:7:2 28:10:2'),A('4...3...2...3...'),M('14:12:1 15:15:1 30:12:1 31:10:1'),A('..2..3..2..3..4.')]},
{id:'ripple',name:'Ripple',role:'Arpeggios',col:'#3ad0ff',head:1,hat:0,kind:'arp',inst:'pluck',pats:[arp('updown','s',2,1.4),arp('up','e',2,1.4),arp('bounce','s',1,.7),arp('rand','g',2,.7)]},
{id:'orbit',name:'Orbit',role:'Big synth arps',col:'#ff9ce0',head:4,hat:1,kind:'arp',inst:'sup',pats:[arp('up','b',2,1.4),arp('hop','s',1,.7),arp('down','g',2,.7),arp('all','r',1,1.4)]}];
const DR=[['k','Kick'],['s','Snare'],['c','Clap'],['h','Hat'],['o','Open hat'],['a','Shaker'],['b','Block'],['t','Tom']];
const TU=[15,12,10,7,5,3,0,-5],KEYS=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const INST={pluck:'Pluck',lead:'Lead',bell:'Bell',keys:'Warm keys',mar:'Marimba',org:'Organ',str:'Strings',chip:'Video game',sup:'Big synth',rub:'Bouncy bass',sub:'Deep bass'},OCT={pluck:12,lead:12,bell:24,keys:0,mar:12,org:0,str:12,chip:12,sup:0,rub:-12,sub:-24};
const PRE={'House':{k:'x...x...x...x...',c:'....x.......x...',o:'..x...x...x...x.',a:'x.x.x.x.x.x.x.x.'},'Techno':{k:'x...x...x...x...',h:'..x...x...x...x.',b:'...x..x....x..x.',s:'............x...'},'Drum and bass':{k:'x.........x.....',s:'....x.......x...',h:'x.x.x.x.x.x.x.xx'},'Lazy hip hop':{k:'x......x..x.....',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.',b:'...............x'},'Bounce hip hop':{k:'x..x....x..x..x.',c:'....x.......x...',h:'xxx.x.x.xxx.x.x.',o:'......x.........'},'Four on the floor':{k:'x...x...x...x...',c:'....x.......x...',o:'..x...x...x...x.'},'Boom bap':{k:'x..x...x..x.....',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.'},'Trap':{k:'x......x..x.....',c:'........x.......',h:'x.x.xxx.x.x.xxxx'},'Breakbeat':{k:'x.x.......xx....',s:'....x..x.x..x..x',h:'x.x.x.x.x.x.x.x.'},'Reggaeton':{k:'x...x...x...x...',s:'...x..x....x..x.',a:'x.x.x.x.x.x.x.x.'}};
// melodies to start from: one grid row number per step, 0 at the top
const MEL={'Climb up':'6.5.4.3.2.1.0...','Tumble down':'0.1.2.3.4.5.6...','Skip along':'6..4..6.3..4..5.','Call and answer':'4.3.2...3.4.6...','Lullaby':'2...3.4.3...5...','Hero':'6.66..4.2...3.4.','Sparkle':'0.2.0.1.2.4.2.1.','Heartbeat':'66..4...66..3...'};
const FX0={echo:0,room:0,crunch:0,wobble:0,tone:100,pan:0};
const FXN={echo:'Echo',room:'Room',crunch:'Crunch',wobble:'Wobble',tone:'Brightness',pan:'Left or right'};
const FXP={'Clean':{},'Big room':{room:70},'Space echo':{echo:75,room:30},'Dreamy':{echo:40,room:65,tone:72},'Crunchy':{crunch:55},'Wobble':{wobble:75,tone:75},'Underwater':{tone:35,room:35},'Old tape':{crunch:25,tone:58,room:12},'Monster':{crunch:75,wobble:45,tone:65}};
const DEF={velvet:{room:25},stabby:{room:20,echo:15},zip:{room:20,echo:15},skip:{room:20,echo:15,pan:-20},fog:{room:55},ting:{room:45,pan:25},ripple:{room:30,echo:25,pan:20},orbit:{room:25,echo:15,pan:-15}};
const COLS=['#ff3b5c','#e85ad6','#ff8a1f','#2f7bff','#a8d82b','#ff7fb2'];
const blank=()=>[{},{},{},{}];
// ---------- state ----------
let S={bpm:100,key:9,swing:0,vol:80,q:'bar',stage:[{id:'boomer',v:0},{id:'grumble',v:1},{id:'velvet',v:1},null,null,{id:'tick',v:0},{id:'ripple',v:0},null],
 beats:[{id:'b1',name:'My beat',kind:'drum',look:1,pats:[{...PRE['Boom bap']},{...PRE.Trap},{},{}]}],cur:'b1',mv:0,samples:[],prog:'pop',own:['III','VI','VII','III'],rich:1,pump:25,cap:0,fx:{},found:[],inks:[],names:{},song:'My song'};
const getFx=id=>({...FX0,...(S.fx[id]||DEF[id])});
const KEY='beatslab1';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const fig=id=>FIGS.find(f=>f.id===id)||S.beats.find(f=>f.id===id);
const cur=()=>S.beats.find(b=>b.id===S.cur);
// ---------- sound files, kept in this browser ----------
const bufs={};
const idb=()=>new Promise((r,j)=>{const q=indexedDB.open(KEY,1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
const store=async(mode,f)=>{const d=await idb();return new Promise((r,j)=>{const q=f(d.transaction('s',mode).objectStore('s'));q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)})};
// Older iPads only answer through callbacks
const unpackSound=(c,data)=>new Promise((r,j)=>{const p=c.decodeAudioData(data,r,j);if(p&&p.catch)p.catch(j)});
async function decode(id,data){const b=await unpackSound(ac,data);const r=ac.createBuffer(b.numberOfChannels,b.length,b.sampleRate);for(let c=0;c<b.numberOfChannels;c++)r.copyToChannel(b.getChannelData(c).slice().reverse(),c);bufs[id]={b,r};return b}
const smpl=id=>S.samples.find(m=>m.id===id);
async function loadSounds(){for(const f of[...S.beats.filter(b=>b.kind==='audio'),...S.samples])if(!bufs[f.id])try{const d=await store('readonly',s=>s.get(f.id));if(d)await decode(f.id,d)}catch{}}
// ---------- audio engine ----------
let ac,master,hp,lpM,gate,boomG,dry,thr,dl,stageB,soloB,noise,ir,stut=false,timer=null,n=0,next=0,vis=[],shown=-1;
const SOLO=64,voices=Array(65).fill(null),pend=Array(65).fill(null);let solo=false,recOn=false;
const d=()=>15/S.bpm;
function audio(){
 if(!ac){try{navigator.audioSession.type='playback'}catch{}
  ac=new (self.AudioContext||self.webkitAudioContext)();
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;
  const lim=ac.createDynamicsCompressor();lim.threshold.value=-6;lim.ratio.value=20;lim.attack.value=.002;lim.release.value=.1;
  hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=20;lpM=ac.createBiquadFilter();lpM.type='lowpass';lpM.frequency.value=20000;
  dry=ac.createGain();thr=ac.createGain();thr.gain.value=0;dl=ac.createDelay(2);dl.delayTime.value=d()*3;const fb=ac.createGain();fb.gain.value=.6;
  master=ac.createGain();master.gain.value=S.vol/100;hp.connect(lpM);gate=ac.createGain();boomG=ac.createGain();boomG.connect(comp);lpM.connect(gate);gate.connect(dry);dry.connect(comp);gate.connect(thr);thr.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(comp);comp.connect(lim);
  // Last stop: rounds off peaks so a huge moment, like the drop, never distorts
  const pre=ac.createGain(),soft=ac.createWaveShaper(),sc=new Float32Array(4097);pre.gain.value=1/3;for(let i=0;i<4097;i++){const x=(i/2048-1)*3,y=Math.abs(x);sc[i]=Math.sign(x)*(y<.7?y:.7+.27*Math.tanh((y-.7)/.27))}soft.curve=sc;lim.connect(pre);pre.connect(soft);soft.connect(master);master.connect(ac.destination);
  const R=ac.sampleRate,T=Math.floor(R*2);ir=ac.createBuffer(2,T,R);for(let c=0;c<2;c++){const x=ir.getChannelData(c);let y=0;for(let i=0;i<T;i++){const z=i/T;y+=((Math.random()*2-1)-y)*(.75-.6*z);x[i]=y*(1-z)**3.2}}
  stageB=bus();soloB=bus();
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const x=noise.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;
  loadSounds()}
 if(ac.state!=='running')ac.resume();
}
// Each bus has its own echo and room, so soloing silences the other one's tails too
function bus(){const out=ac.createGain(),duck=ac.createGain(),echo=ac.createDelay(2),fb=ac.createGain(),lp=ac.createBiquadFilter(),room=ac.createConvolver();
 out.connect(hp);duck.connect(out);echo.delayTime.value=d()*3;fb.gain.value=.42;lp.type='lowpass';lp.frequency.value=3200;echo.connect(lp);lp.connect(fb);fb.connect(echo);lp.connect(duck);room.buffer=ir;room.connect(duck);return{out,duck,echo,room}}
// One effects chain per figure and bus: crunch, then tone and wobble, then left or right, then sends
const chains={},isDrum=id=>{const f=fig(id);return!!f&&(!!f.drum||f.kind==='drum')};
function chain(id,solo){const key=id+(solo?'*':'');if(chains[key])return chains[key];const b=solo?soloB:stageB,c=chains[key]={id,b,solo,vg:ac.createGain(),near:ac.createGain(),in:ac.createGain(),sh:ac.createWaveShaper(),lp:ac.createBiquadFilter(),pan:ac.createStereoPanner?ac.createStereoPanner():ac.createGain(),e:ac.createGain(),r:ac.createGain()};
 c.lp.type='lowpass';c.in.connect(c.sh);c.sh.connect(c.lp);c.lp.connect(c.pan);c.pan.connect(c.vg);c.vg.connect(c.near);c.near.connect(isDrum(id)?b.out:b.duck);c.vg.connect(c.e);c.vg.connect(c.r);c.e.connect(b.echo);c.r.connect(b.room);setFx(c,true);return c}
// Where a figure stands and how far he is twisted. p = left or right, z = 0 at the front to 1 at the back, g = volume.
const VOL0=.8,VMIN=.15;
const heavy=id=>{const f=fig(id);return id==='boomer'||f?.kind==='drum'||f?.inst==='sub'||f?.inst==='rub'};
const depth=i=>{const r=Math.ceil(S.stage.length/4);return r>1?1-Math.floor(i/4)/(r-1):0};
function spotOf(id){const i=S.stage.findIndex(s=>s?.id===id);if(i<0)return null;const w=heavy(id)?.3:1;return{p:(i%4-1.5)/1.5*.7*w,z:depth(i)*(heavy(id)?.4:1),g:S.stage[i].g??VOL0}}
function curve(a){const x=new Float32Array(1025),k=1+a*24;for(let i=0;i<1025;i++){const v=i/512-1;x[i]=Math.tanh(v*k)*(1-.62*a)}return x}
function setFx(c,now){const f=getFx(c.id),t=ac.currentTime,to=(p,v)=>now?p.value=v:p.setTargetAtTime(v,t,.03),w=f.wobble/100;
 const o=c.pl=!c.solo&&spotOf(c.id)||c.pl||{p:0,z:0,g:VOL0};to(c.vg.gain,(o.g/VOL0)**1.6*(!c.solo&&spot&&spot!==c.id?.12:1));to(c.near.gain,1-.35*o.z);
 if(c.cr!==f.crunch){c.cr=f.crunch;c.sh.curve=f.crunch?curve(f.crunch/100):null}
 to(c.lp.frequency,Math.min(180*100**(f.tone/100),w?1700:18000)*(1-.5*o.z));c.lp.Q.value=w?5:1;to(c.e.gain,f.echo/100*.7);to(c.r.gain,f.room/100*1.3+.5*o.z);if(c.pan.pan)to(c.pan.pan,Math.max(-1,Math.min(1,f.pan/100+o.p)));
 if(w&&!c.lfo){c.lfo=ac.createOscillator();c.dep=ac.createGain();c.dep.gain.value=0;c.lfo.frequency.value=S.bpm/30;c.lfo.connect(c.dep);c.dep.connect(c.lp.detune);c.lfo.start()}
 if(c.lfo)to(c.dep.gain,w*2600)}
function env(t,a,g,len,out){const e=ac.createGain();e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(g,t+a);e.gain.exponentialRampToValueAtTime(.0001,t+a+len);e.connect(out);return e}
function nz(t,type,f,g,len,out){const s=ac.createBufferSource(),q=ac.createBiquadFilter();s.buffer=noise;q.type=type;q.frequency.value=f;s.connect(q);q.connect(env(t,.001,g,len,out));s.start(t,Math.random()*.5);s.stop(t+len+.05)}
function tone(t,type,f0,f1,sweep,g,len,out){const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+sweep);o.connect(env(t,.002,g,len,out));o.start(t);o.stop(t+len+.05)}
const HIT={k:(t,v,o)=>{tone(t,'sine',160,46,.11,v,.32,o);tone(t,'triangle',420,90,.03,v*.35,.05,o)},
 s:(t,v,o)=>{nz(t,'highpass',1400,v*.5,.17,o);tone(t,'triangle',230,160,.06,v*.45,.11,o)},
 c:(t,v,o)=>{for(const x of[0,.012,.025])nz(t+x,'bandpass',1500,v*.6,x===.025?.16:.02,o)},
 h:(t,v,o)=>nz(t,'highpass',8000,v*.25,.045,o),o:(t,v,o)=>nz(t,'highpass',7000,v*.24,.24,o),
 a:(t,v,o)=>nz(t,'bandpass',6000,v*.22,.06,o),b:(t,v,o)=>tone(t,'square',900,820,.03,v*.16,.06,o),t:(t,v,o)=>tone(t,'sine',220,95,.16,v*.7,.26,o)};
const SY={sub:['sawtooth','square',.5,420,900,.32,1,0],rub:['square','triangle',1,500,2200,.26,.8,0],keys:['triangle','sine',2,1600,900,.13,2,.06],stab:['sawtooth','sawtooth',1.007,1200,2200,.075,1.4,.12],lead:['square','sawtooth',1.006,1500,1800,.1,1.1,.22],pluck:['triangle','square',1,900,3200,.13,1.6,.2],pad:['sawtooth','sawtooth',1.008,650,300,.05,1.25,.1],bell:['sine','sine',3.01,9000,0,.1,5,.25],mar:['sine','sine',3.93,7000,0,.2,1.7,0],org:['sine','triangle',2,5000,0,.11,1.2,0],str:['sawtooth','sawtooth',1.006,1700,300,.055,1.5,0],chip:['square','square',2,5000,0,.055,1,0],sup:['sawtooth','sawtooth',1.012,2000,2400,.075,1.3,0]};
function syn(i,t,semi,len,oct,v,amp=1){const[w1,w2,r,cut,sw,g,rel,ec]=SY[i],f=440*2**((48+S.key+semi+oct-69)/12),L=Math.max(.1,len*d()*rel),q=ac.createBiquadFilter(),a=i==='pad'||i==='str'?Math.min(i==='pad'?.35:.12,L*.4):.006;
 q.type='lowpass';q.Q.value=i==='rub'?7:2;q.frequency.setValueAtTime(cut+sw,t);q.frequency.exponentialRampToValueAtTime(cut,t+Math.min(L,.25));
 const e=env(t,a,g*amp,L,v.g);q.connect(e);
 [[w1,1,1],[w2,r,i==='bell'||i==='mar'?.3:.6]].forEach(([w,m,l])=>{const o=ac.createOscillator(),k=ac.createGain();o.type=w;o.frequency.value=f*m;k.gain.value=l;o.connect(k);k.connect(q);o.start(t);o.stop(t+a+L+.05)});
 if(ec){if(!v.send){v.send=ac.createGain();v.send.gain.value=ec;v.g.connect(v.send);v.send.connect(v.bus.echo)}}}
// Play a trimmed sample. Each new hit cuts the last one of the same sample.
function samp(id,t,vol,semi,v){const m=smpl(id),x=bufs[id];if(!m||!x)return;const b=m.rev?x.r:x.b,o=ac.createBufferSource(),g=ac.createGain(),rate=2**((m.p+semi)/12),len=Math.max(.01,(m.b-m.a)*b.duration),L=len/rate,G=vol*m.g;
 o.buffer=b;o.playbackRate.value=rate;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(G,t+.002);g.gain.setValueAtTime(G,t+Math.max(.003,L-.008));g.gain.linearRampToValueAtTime(0,t+Math.max(.005,L));o.connect(g);g.connect(v.g);
 v.ch=v.ch||{};const q=v.ch[id];if(q&&q.t<t){q.g.gain.cancelScheduledValues(t);q.g.gain.setTargetAtTime(0,t,.004);try{q.o.stop(t+.03)}catch{}}
 v.ch[id]={o,g,t};o.start(t,(m.rev?1-m.b:m.a)*b.duration,len)}
function mk(slot,id,v,base,frac){const g=ac.createGain(),c=chain(id,slot===SOLO);g.connect(c.in);return{id,v,g,bus:c.b,base,frac,first:true}}
function end(v,t){if(!v)return;v.g.gain.setTargetAtTime(0,t,.012);if(v.src)try{v.src.stop(t+.1)}catch{}setTimeout(()=>{v.g.disconnect();v.send?.disconnect()},(t-ac.currentTime)*1000+1500)}
function voiceStep(v,k,t){const f=fig(v.id);if(!f)return;
 if(f.kind==='audio'){const s=bufs[f.id];if(!s)return;const all=f.bars*16,L=v.v===2?4:all;
  if(v.first||k%L===0){const b=v.v===3?s.r:s.b,o=ac.createBufferSource();o.buffer=b;o.playbackRate.value=b.duration/(all*d());let x=o;if(v.v===1){x=ac.createBiquadFilter();x.type='lowpass';x.frequency.value=500;o.connect(x)}x.connect(v.g);if(v.src)try{v.src.stop(t)}catch{}o.start(t,(k%L)/all*b.duration);v.src=o}
  if(k%4===0)bop(v.id,t);
  v.first=false;return}
 if(k%2)t+=S.swing/100*d();
 if(f.kind==='arp'){const p=f.pats[v.v],q=arpNotes(p,k%16,n);if(q){bop(v.id,t);const O=OCT[f.inst]??0,many=q.x.length>1?.6:1;q.x.forEach((m,i)=>{const T=t+(q.strum?i*.028:0);SY[f.inst]?syn(f.inst,T,m,q.len,O,v,many):samp(f.inst,T,.7*many,m,v)})}return}
 if(f.drum||f.kind==='drum'){const p=(f.drum||f.pats)[v.v];for(const r in p){const c=p[r][k%16];if(c&&c!=='.'){const x=c==='x'?.9:.4;bop(v.id,t);HIT[r]?HIT[r](t,x,v.g):samp(r,t,x,0,v)}}}
 else if(f.notes){for(const[a,m,l,w]of f.notes[v.v])if(a===k%(w?16:32)&&bop(v.id,t))for(const x of w==='c'?chord.v:[w==='r'?chord.r+m:w==='a'?chord.a[m]:m])syn(f.inst,t,x,l,f.oct||0,v)}
 else{const p=f.pats[v.v];for(const r in p)if(p[r][k%16]==='x'){bop(v.id,t);const m=f.fol?snap(TU[+r]):TU[+r];SY[f.inst]?syn(f.inst,t,m,1.5,OCT[f.inst],v):samp(f.inst,t,.8,m,v)}}}
function apply(i,p,t){end(voices[i],t);voices[i]=p.item?mk(i,p.item.id,p.item.v,p.base??0,p.frac??0):null;pend[i]=null;setTimeout(drawStage,Math.max(0,(t-ac.currentTime)*1000))}
function tick(){while(next<ac.currentTime+.12){
 if(n%16===0||!chord)chord=chordAt(n);
 if(S.pump&&n%4===0)for(const b of[stageB,soloB]){b.duck.gain.setTargetAtTime(1-S.pump/115,next,.006);b.duck.gain.setTargetAtTime(1,next+.07,.09)}
 if(stut){dry.gain.setValueAtTime(1,next);dry.gain.setValueAtTime(0,next+d()*.5)}
 if(dz)dropStep();if(n===sparkAt)sparkle();
 for(let i=0;i<=SOLO;i++)if(pend[i]&&pend[i].at<=n)apply(i,pend[i],next);
 for(const v of voices)if(v)voiceStep(v,n-v.base,next+v.frac*d());
 vis.push([n,next]);next+=d();n++}}
function start(){audio();if(timer)return;n=0;chord=null;next=ac.currentTime+.08;
 for(let i=0;i<SOLO;i++){pend[i]=null;voices[i]=S.stage[i]?mk(i,S.stage[i].id,S.stage[i].v,0,0):null}
 if(solo)voices[SOLO]=mk(SOLO,S.cur,S.mv,0,0);
 setTimeout(()=>{if(timer&&ac.state!=='running')talk('Tap anywhere to turn the sound on.')},900);
 timer=setInterval(tick,25);tick();drawPlay();drawStage();requestAnimationFrame(frame)}
function stop(){if(!timer)return;dropOff();setSpot(null);sparkAt=-1;bops=[];for(const x of['under','stut','throw'])punch(x,false);clearInterval(timer);timer=null;for(let i=0;i<=SOLO;i++){end(voices[i],ac.currentTime);voices[i]=null;pend[i]=null}vis=[];shown=-1;drawPlay();drawStage();mark(-1)}
// Send a change to a slot, on the chosen boundary
function change(i,item,q=S.q){if(!timer)return;
 if(q==='now'){const c=ac.currentTime+.01,p=n-(next-c)/d(),fl=Math.floor(p),fr=p-fl;pend[i]=null;end(voices[i],c);voices[i]=null;
  if(item){const v=voices[i]=mk(i,item.id,item.v,fl,fr);for(let m=fl;m<n;m++)voiceStep(v,m-fl,next-(n-m)*d()+fr*d())}return}
 const g=q==='bar'?16:4;pend[i]={at:Math.ceil(n/g)*g,from:n,item}}
// ---------- figure art ----------
const HEADS=['M22 30q0-12 12-12h32q12 0 12 12v24q0 12-12 12H34q-12 0-12-12z','M50 14c18 0 29 12 29 27S68 68 50 68 21 56 21 41s11-27 29-27z','M31 24q0-16 19-16t19 16v34q0 10-19 10T31 58z','M50 8q6 0 9 7l20 43q4 10-8 10H29q-12 0-8-10l20-43q3-7 9-7z','M30 66c-14 0-18-20-6-25-2-14 14-20 21-13 8-12 27-6 25 8 15 1 14 30-2 30z'];
const HATS=['<path d="M24 24q26-20 52 0z" fill="#b493ea"/><path d="M70 23h20" stroke="#b493ea" stroke-width="5" stroke-linecap="round"/>','<path d="M50 16V4" stroke="#b493ea" stroke-width="3"/><circle cx="50" cy="5" r="5" fill="#b493ea"/>','<path d="M34 20 28 4l16 11zM66 20l6-16-16 11z" fill="#b493ea"/>','<path d="M38 20q0-14 12-18 12 4 12 18z" fill="#b493ea"/>','<path d="M20 44a30 32 0 0 1 60 0" fill="none" stroke="#b493ea" stroke-width="5"/><rect x="14" y="38" width="11" height="19" rx="5" fill="#b493ea"/><rect x="75" y="38" width="11" height="19" rx="5" fill="#b493ea"/>',''];
const look=f=>f.col?f:{col:COLS[f.look%6],head:(f.look*2+1)%5,hat:f.look%5};
const BASE='<ellipse cx="50" cy="107" rx="38" ry="11" fill="#12051f"/><ellipse cx="50" cy="103" rx="38" ry="11" fill="#fff3d1"/>',BOX='viewBox="0 0 100 120" aria-hidden="true"';
const faceY=l=>l.head===3?48:44;
const bodyArt=l=>`<path d="M31 101l4-32q15-8 30 0l4 32q-19 8-38 0z" fill="${l.col}"/><path d="M52 66q9 0 13 3l4 32q-8 4-17 4z" fill="#2a1245" opacity=".18"/><path d="M35 76q-13 6-10 18M65 76q13 6 10 18" stroke="${l.col}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="${HEADS[l.head]}" fill="${l.col}"/><ellipse cx="37" cy="31" rx="5" ry="8" fill="#fff" opacity=".35" transform="rotate(25 37 31)"/>${HATS[l.hat]}`;
const faceArt=(y,turn)=>`<circle cx="41" cy="${y}" r="6" fill="#fff"/><circle cx="60" cy="${y}" r="6" fill="#fff"/><circle cx="42" cy="${y+1}" r="3" fill="#2a1245"/><circle cx="61" cy="${y+1}" r="3" fill="#2a1245"/>${['<path d="M43 56q8 7 15 0" stroke="#2a1245" stroke-width="3" fill="none" stroke-linecap="round"/>','<ellipse cx="50.500" cy="58" rx="5" ry="5" fill="#2a1245"/>','<path d="M42 57h17" stroke="#2a1245" stroke-width="3" stroke-linecap="round"/>','<path d="M41 54h19q-1 9-9.500 9T41 54z" fill="#2a1245"/>'][turn]}`;
// looks holds hand-drawn figures: cv is the drawing, face says where the moving eyes and mouth go
const looks={};
const faceAt=(q,turn)=>q.on?'<g transform="translate('+(q.x-50.5)+' '+(q.y-48)+')">'+faceArt(44,turn)+'</g>':'';
const art=(f,turn=0)=>{const q=looks[f.id],l=look(f);if(q)return'<span class="fig" aria-hidden="true"><svg '+BOX+'>'+BASE+'</svg><canvas data-art="'+f.id+'" width="200" height="240"></canvas><svg '+BOX+'>'+faceAt(q.face,turn)+'</svg></span>';
 return`<svg class="fig" ${BOX}>${BASE}${bodyArt(l)}${faceArt(faceY(l),turn)}</svg>`};
const ink=root=>{for(const c of root.querySelectorAll('canvas[data-art]')){const q=looks[c.dataset.art];if(q)c.getContext('2d').drawImage(q.cv,0,0,200,240)}};
// ---------- stage ----------
let target=null;
// With no limit the stage always keeps an empty spot, a row at a time
function fit(){const a=S.stage;if(S.cap){while(a.length<S.cap)a.push(null);return}
 let k=a.length;while(k&&!a[k-1])k--;a.length=Math.max(8,Math.ceil(k/4)*4);for(let i=0;i<a.length;i++)a[i]=a[i]||null;if(!a.includes(null)&&a.length<SOLO)a.push(null,null,null,null)}
function setCap(c){S.cap=c;if(c){const on=S.stage.map((x,i)=>i).filter(i=>S.stage[i]),old=[...S.stage],V=[...voices],P=[...pend];
  if(S.stage.length>c){for(let i=0;i<SOLO;i++)voices[i]=pend[i]=null;S.stage=Array(c).fill(null);on.forEach((i,j)=>{if(j<c){S.stage[j]=old[i];voices[j]=V[i];pend[j]=P[i];V[i]=null}});for(let i=0;i<SOLO;i++)if(V[i])end(V[i],ac.currentTime)}}
 checkCrew();target=null;$('say').textContent=c?`Up to ${c} figures at once.`:'No limit. The stage grows as you add figures.';drawStage();drawFxStage();drawGrid();save()}
const ARC0=-2.4,ARCN=4.8,quiet=matchMedia('(prefers-reduced-motion:reduce)');
const pt=(a,r=45)=>(50+r*Math.sin(a)).toFixed(1)+' '+(50-r*Math.cos(a)).toFixed(1);
const arc=g=>{const b=ARC0+ARCN*g;return'M'+pt(ARC0)+'A45 45 0 '+(b-ARC0>Math.PI?1:0)+' 1 '+pt(b)};
const tilt=g=>((g-.5)*50).toFixed(1);
let figEls={},dirty=false;
function drawStage(){if(hold){dirty=true;return}dirty=false;fit();const foc=document.activeElement?.dataset?.p,crew=crewOn();
 $('board').innerHTML=S.stage.map((s,i)=>{const f=s&&fig(s.id),w=pend[i],g=s?s.g??VOL0:0,k=pt(ARC0+ARCN*g).split(' ');
  const ring=s?'<path class="trk" d="'+arc(1)+'"/><path class="lvl" d="'+arc(g)+'"/><circle class="knob" cx="'+k[0]+'" cy="'+k[1]+'" r="6"/>':'';
  return'<div class="spot'+(w?' wait':'')+'"><button class="pad'+(s?' full':'')+(target===i?' target':'')+(s&&spot===s.id?' lit':'')+'" data-p="'+i+'" aria-label="'+(s?esc(f.name)+', sound '+(s.v+1)+' of 4, volume '+Math.round(g*100)+' percent. Press for the next sound, arrow up and down for volume, left and right to move, delete to take off':'Empty circle '+(i+1))+'"><svg class="ring" viewBox="0 0 100 100" aria-hidden="true">'+ring+'</svg>'+(s?'<span class="tw" style="--t:'+tilt(g)+'deg;--z:'+(1-.14*depth(i)).toFixed(2)+'">'+art(f,s.v).replace('"fig"',voices[i]&&!w?'"fig live"':'"fig"')+'</span>':'<span class="plus">+</span>')+'</button><span class="dots" aria-hidden="true">'+(s?[0,1,2,3].map(v=>'<i'+(v===s.v?' class="on"':'')+'></i>').join(''):'')+'</span><span class="nm" aria-hidden="true">'+(w?'Next…':s?esc(f.name):'')+'</span></div>'}).join('');
 $('board').style.setProperty('--glow',crew?crew.col:'transparent');$('board').classList.toggle('crew',!!crew);
 ink($('board'));figEls={};S.stage.forEach((s,i)=>{if(s)figEls[s.id]=$('board').querySelector('[data-p="'+i+'"] .fig')});
 if(foc!=null)$('board').querySelector('[data-p="'+foc+'"]')?.focus();
 if(ac)for(const s of S.stage)if(s)sync(s.id);
 hearing();
 $('shelf').innerHTML='<button class="toy new" data-draw="1"><b>Draw or name a guy</b></button>'+[...S.beats,...FIGS].map(f=>toy(f,S.stage.some(s=>s?.id===f.id))).join('');ink($('shelf'))}
// Each figure bounces when his own sound plays
let bops=[];
const bop=(id,t)=>{const l=bops[bops.length-1];if(!solo&&!(l&&l[0]===id&&l[1]===t))bops.push([id,t]);return true};
function bounce(id){const e=figEls[id];if(!e||quiet.matches||document.body.classList.contains('hush'))return;const y=document.body.classList.contains('dropped')?-26:-9;
 e.animate([{transform:'none'},{transform:'translateY('+y+'%) scale(.96,1.06)',offset:.3},{transform:'scale(1.05,.95)',offset:.8},{transform:'none'}],{duration:y<-9?300:190,easing:'ease-out'})}
const toy=(f,on)=>`<button class="toy${on?' on':''}" data-f="${f.id}" aria-pressed="${on}">${art(f)}<b>${esc(f.name)}</b><small>${f.role||{drum:'Your beat',tune:'Your tune',audio:'Your sound',arp:'Your arpeggio'}[f.kind]}</small></button>`;
const when=()=>!timer?'':{bar:' It comes in on the next bar.',beat:' It comes in on the next beat.',now:' It started right away, on the beat or not.'}[S.q];
const talk=t=>{$('say').textContent=t};
function putOn(id,i){target=null;S.stage[i]={id,v:0,g:VOL0};talk(fig(id).name+' is on.'+when());fxId=id;if(timer)change(i,S.stage[i]);else start();afterStage()}
function afterStage(){save();checkCrew();drawStage();drawFxStage()}
function place(id){const at=S.stage.findIndex(s=>s?.id===id);if(at>=0)return lift(at);
 const i=target!=null&&!S.stage[target]?target:[...S.stage.keys()].filter(k=>!S.stage[k]).sort((a,b)=>depth(a)-depth(b)||a-b)[0]??-1;if(i<0){$('tip').textContent='The stage is full at '+S.stage.length+'. Drag one off or raise the limit.';talk($('tip').textContent);return}
 putOn(id,i)}
function lift(i){const s=S.stage[i];if(!s)return;S.stage[i]=null;talk((fig(s.id)?.name||'Figure')+' is off.');change(i,null);afterStage()}
function turn(i){const s=S.stage[i];if(!s){target=target===i?null:i;talk(target==null?'':'Now pick a figure for this circle.');return drawStage()}
 S.stage[i]={...s,v:(s.v+1)%4};talk(fig(s.id).name+', sound '+(S.stage[i].v+1)+' of 4.'+when());change(i,S.stage[i]);save();drawStage();fxPick(s.id)}
// Moving to another circle swaps the two and keeps both playing without a break
function move(i,j){if(i===j||!S.stage[i]||j<0||j>=S.stage.length)return;for(const a of[S.stage,voices,pend])[a[i],a[j]]=[a[j],a[i]];target=null;
 const z=depth(j);talk(fig(S.stage[j].id).name+(z>.6?' moved to the back. He sounds far away.':z>.2?' moved to the middle.':' moved to the front. He sounds close.'));save();drawStage()}
function setVol(i,g,el){const s=S.stage[i];if(!s)return;s.g=Math.round(Math.max(VMIN,Math.min(1,g))*100)/100;sync(s.id);talk(fig(s.id).name+', volume '+Math.round(s.g*100)+'%.');
 if(el){el.querySelector('.lvl').setAttribute('d',arc(s.g));const k=el.querySelector('.knob'),[x,y]=pt(ARC0+ARCN*s.g).split(' ');k.setAttribute('cx',x);k.setAttribute('cy',y);el.querySelector('.tw').style.setProperty('--t',tilt(s.g)+'deg')}}
// Spotlight: hold a figure and everyone else gets quiet
let spot=null;
function setSpot(id){if(spot===id)return;if(!id)talk('Everyone is back.');spot=id;if(ac)for(const s of S.stage)if(s)sync(s.id);
 for(const e of $('board').querySelectorAll('.pad'))e.classList.toggle('lit',!!id&&S.stage[+e.dataset.p]?.id===id);$('board').classList.toggle('spotting',!!id);if(id)talk(fig(id).name+' has the spotlight. Let go to bring everyone back.')}
// ---------- fingers. Middle of a figure drags, the ring twists, two fingers twist, a still hold is the spotlight ----------
let hold=null,holdEnd=-1e9;
const xy=e=>({x:e.clientX,y:e.clientY}),gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const wrap=a=>a>Math.PI?a-2*Math.PI:a<-Math.PI?a+2*Math.PI:a;
function padAt(p){const r=$('board').getBoundingClientRect();if(p.x<r.left||p.x>r.right||p.y<r.top||p.y>r.bottom)return null;
 let best=null,bd=1e9;for(const e of $('board').querySelectorAll('.pad')){const q=e.getBoundingClientRect(),D=gap(p,{x:q.left+q.width/2,y:q.top+q.height/2});if(D<bd){bd=D;best=+e.dataset.p}}return best}
function grabFig(e,id,i,el){if(e.button||hold)return;const q=el.getBoundingClientRect(),p=xy(e),c={x:q.left+q.width/2,y:q.top+q.height/2};
 hold={pid:e.pointerId,id,i,el,c,p0:p,p,mode:'wait',rim:i!=null&&gap(p,c)>q.width*.31};
 if(i!=null&&!hold.rim)hold.tm=setTimeout(()=>{if(hold?.mode==='wait'&&timer){hold.mode='spot';setSpot(id)}},380)}
function dragOn(){const g=hold;g.mode='drag';setSpot(null);const v=g.i!=null?S.stage[g.i].v:0;g.ghost=document.createElement('div');g.ghost.className='ghost';g.ghost.innerHTML=art(fig(g.id),v);ink(g.ghost);document.body.append(g.ghost);g.el.classList.add('gone')}
function dragTo(p){const g=hold;g.ghost.style.transform='translate('+p.x+'px,'+p.y+'px)';const j=padAt(p);if(j!==g.over){g.over=j;for(const e of $('board').querySelectorAll('.pad'))e.classList.toggle('target',+e.dataset.p===j)}g.ghost.classList.toggle('off',j==null&&g.i!=null)}
addEventListener('pointermove',e=>{const g=hold;if(!g)return;const p=xy(e);
 if(g.p2!=null){if(e.pointerId===g.pid)g.p=p;else if(e.pointerId===g.p2)g.q=p;else return;const a=Math.atan2(g.q.y-g.p.y,g.q.x-g.p.x);setVol(g.i,g.raw+=wrap(a-g.a)/ARCN,g.el);g.raw=Math.max(VMIN,Math.min(1,g.raw));g.a=a;return}
 if(e.pointerId!==g.pid)return;g.p=p;
 if((g.mode==='wait'||g.mode==='spot')&&gap(p,g.p0)>(g.rim?4:9)){clearTimeout(g.tm);if(g.rim){g.mode='twist';g.a=Math.atan2(g.p0.y-g.c.y,g.p0.x-g.c.x);g.raw=S.stage[g.i].g??VOL0}else dragOn()}
 if(g.mode==='twist'){const a=Math.atan2(p.y-g.c.y,p.x-g.c.x);g.raw=Math.max(VMIN,Math.min(1,g.raw+wrap(a-g.a)/ARCN));g.a=a;setVol(g.i,g.raw,g.el)}
 else if(g.mode==='drag')dragTo(p)});
function letGo(e,ok){const g=hold;if(!g||(e&&e.pointerId!==g.pid&&e.pointerId!==g.p2))return;clearTimeout(g.tm);g.ghost?.remove();g.el.classList.remove('gone');hold=null;holdEnd=performance.now();setSpot(null);
 if(ok&&g.mode==='wait'){if(g.i!=null)turn(g.i);else place(g.id)}
 else if(ok&&g.mode==='drag'){const j=padAt(g.p),at=S.stage.findIndex(s=>s?.id===g.id);if(at>=0){if(j==null){if(g.i!=null)lift(at)}else move(at,j)}else if(j!=null)putOn(g.id,j)}
 else if(g.mode==='twist')save();
 if(dirty||g.mode!=='wait')drawStage();if(g.i!=null)fxPick(g.id)}
addEventListener('pointerup',e=>letGo(e,true));addEventListener('pointercancel',e=>letGo(e,false));addEventListener('blur',()=>letGo(null,false));
$('board').addEventListener('pointerdown',e=>{const el=e.target.closest('[data-p]'),i=el&&+el.dataset.p;
 if(hold){const g=hold;if(g.i!=null&&g.p2==null&&e.pointerType==='touch'&&gap(xy(e),g.c)<g.el.offsetWidth*1.2){clearTimeout(g.tm);setSpot(null);g.ghost?.remove();g.ghost=null;g.el.classList.remove('gone');for(const x of $('board').querySelectorAll('.pad.target'))x.classList.remove('target');g.mode='twist';g.p2=e.pointerId;g.q=xy(e);g.a=Math.atan2(g.q.y-g.p.y,g.q.x-g.p.x);g.raw=S.stage[g.i].g??VOL0}return}
 if(el&&S.stage[i])grabFig(e,S.stage[i].id,i,el)});
$('shelf').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-f]');if(b)grabFig(e,b.dataset.f,null,b)});
// Clicks are for keyboards, screen readers and empty circles. A finger that just let go was already handled above.
const fresh=()=>performance.now()-holdEnd<350;
$('board').onclick=e=>{const p=e.target.closest('[data-p]');if(p&&!(e.detail&&fresh()))turn(+p.dataset.p)};
$('shelf').onclick=e=>{if(e.target.closest('[data-draw]'))return openDraw();const b=e.target.closest('[data-f]');if(b&&!(e.detail&&fresh()))place(b.dataset.f)};
$('board').onkeydown=e=>{const el=e.target.closest('[data-p]');if(!el)return;const i=+el.dataset.p,s=S.stage[i],D={ArrowUp:.05,ArrowDown:-.05}[e.key],M={ArrowLeft:-1,ArrowRight:1}[e.key];if(s&&(e.key==='Delete'||e.key==='Backspace')){e.preventDefault();return lift(i)}if(!s||!(D||M))return;e.preventDefault();
 if(D){setVol(i,(s.g??VOL0)+D,el);save()}else{move(i,i+M);$('board').querySelector('[data-p="'+(i+M)+'"]')?.focus()}};
for(const z of['board','shelf','bar'])$(z).addEventListener('contextmenu',e=>e.preventDefault());
$('clearStage').onclick=()=>{S.stage.forEach((s,i)=>{if(s){S.stage[i]=null;change(i,null)}});talk('Stage cleared.');afterStage()};
// ---------- surprise band: always one beat, one bass, some chords and a tune or two. Your own beats stay on. ----------
$('band').onclick=()=>{const one=a=>a[Math.floor(Math.random()*a.length)],mine=S.stage.filter(s=>s&&!FIGS.some(f=>f.id===s.id));
 const room=(S.cap||99)-mine.length,ids=[...(mine.some(s=>fig(s.id).kind==='drum')?[]:['boomer']),one(['grumble','rubber']),one(['velvet','stabby','fog']),'tick',one(['zip','skip','ting']),...(Math.random()<.5?[one(['ripple','orbit'])]:[])].slice(0,Math.max(0,room));
 S.stage.forEach((s,i)=>{if(s&&!mine.includes(s)&&!ids.includes(s.id)){S.stage[i]=null;change(i,null)}});
 for(const id of ids){const v=Math.floor(Math.random()*4);let i=S.stage.findIndex(s=>s?.id===id);if(i<0){fit();const free=[...S.stage.keys()].filter(k=>!S.stage[k]);if(!free.length)continue;const back=['velvet','stabby','fog','ting','ripple','orbit'].includes(id);free.sort((a,b)=>(back?-1:1)*(depth(a)-depth(b))||Math.random()-.5);i=free[0]}
  S.stage[i]={id,v,g:VOL0};change(i,S.stage[i])}
 target=null;if(!timer)start();talk('A brand new band!'+when());afterStage()};
// ---------- secret bands: the right three figures together set off a surprise ----------
const CREWS=[{id:'robo',name:'Robo Party',col:'#2f7bff',who:['boomer','stabby','orbit']},{id:'owls',name:'Night Owls',col:'#7a4bff',who:['velvet','fog','ting']},{id:'jungle',name:'Jungle Jam',col:'#17c3b2',who:['tick','rubber','skip']},{id:'space',name:'Space Crew',col:'#3ad0ff',who:['grumble','fog','ripple']},{id:'street',name:'Street Crew',col:'#ff3b5c',who:['boomer','grumble','zip']},{id:'rainbow',name:'Rainbow Band',col:'#ff9ce0',who:['zip','skip','ripple']}];
let crewNow=[],sparkAt=-1;
const crewsOn=()=>CREWS.filter(c=>c.who.every(id=>S.stage.some(s=>s?.id===id))),crewOn=()=>{const a=crewsOn();return a.find(c=>c.id===crewNow[crewNow.length-1])||a[0]};
function drawFound(){$('found').textContent='Secret bands found: '+S.found.length+' of '+CREWS.length+(S.found.length?' ('+CREWS.filter(c=>S.found.includes(c.id)).map(c=>c.name).join(', ')+')':'')}
function checkCrew(){const on=crewsOn().map(c=>c.id),add=on.filter(x=>!crewNow.includes(x));crewNow=[...crewNow.filter(x=>on.includes(x)),...add];if(!add.length)return;
 const c=CREWS.find(c=>c.id===add[add.length-1]);for(const x of add)if(!S.found.includes(x))S.found.push(x);save();drawFound();if(timer)sparkAt=Math.ceil(n/16)*16;
 talk('Secret band! '+c.name+'. You found '+S.found.length+' of '+CREWS.length+'.');const b=$('banner');b.textContent=c.name+'!';b.style.setProperty('--glow',c.col);b.classList.remove('go');void b.offsetWidth;b.classList.add('go')}
function sparkle(){const v={g:ac.createGain(),bus:stageB};v.g.connect(stageB.out);[0,1,2,0,1,2,0].forEach((a,i)=>syn('bell',next+i*d()*.5,chord.t[a]+12*Math.floor(i/3),2,24,v,1.3));setTimeout(()=>{v.g.disconnect();v.send?.disconnect()},6000)}
const QS={bar:'On the next bar',beat:'On the next beat',now:'Right away'};
function drawQ(){$('quant').innerHTML=Object.entries(QS).map(([k,t])=>`<button class="b${S.q===k?' on':''}" data-q="${k}" aria-pressed="${S.q===k}">${t}</button>`).join('')}
$('quant').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;S.q=b.dataset.q;save();drawQ()};
$('key').innerHTML=KEYS.map((k,i)=>`<option value="${i}">${KEYS[(i+3)%12]} major, ${k} minor</option>`).join('');
$('key').onchange=e=>{S.key=+e.target.value;save();drawGrid();drawChords()};
$('rich').onchange=e=>{S.rich=+e.target.value;save();drawGrid()};
$('cap').onchange=e=>setCap(+e.target.value);
$('pump').oninput=e=>{S.pump=+e.target.value;save()};
for(const e of document.querySelectorAll('.prog')){e.innerHTML=Object.entries(PROG).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');e.onchange=()=>{S.prog=e.value;save();drawChords();$('say').textContent='New chords start on the next bar.'}}
function drawChords(){for(const e of document.querySelectorAll('.prog'))e.value=S.prog;
 for(const z of['strip','strip2'])$(z).innerHTML=degs().map((g,i)=>S.prog==='own'?`<select id="${z}o${i}" data-o="${i}" aria-label="Chord ${i+1}">${Object.keys(DG).map(x=>`<option value="${x}"${x===g?' selected':''}>${cname(x)}</option>`).join('')}</select>`:`<span>${cname(g)}</span>`).join('')}
for(const z of['strip','strip2'])$(z).onchange=e=>{S.own[+e.target.dataset.o]=e.target.value;save();drawChords()};
// ---------- effects panel, used on the stage and in the beat maker ----------
let fxId=null;
const fxName=id=>{const f=getFx(id);return Object.keys(FXP).find(k=>Object.keys(FX0).every(x=>({...FX0,...FXP[k]})[x]===f[x]))||''};
const sync=id=>{if(ac)for(const k in chains)if(chains[k].id===id)setFx(chains[k])};
function drawFx(box,id){box.dataset.id=id;const f=getFx(id),p=box.id;box.innerHTML=`<div class="two"><label>Effect<select id="${p}P"><option value="">My own mix</option>${Object.keys(FXP).map(k=>`<option>${k}</option>`).join('')}</select></label></div><div class="two" style="margin-top:12px">${Object.entries(FXN).map(([k,t])=>`<label>${t}<input type="range" id="${p}${k}" data-k="${k}" min="${k==='pan'?-100:0}" max="100" value="${f[k]}"></label>`).join('')}</div>`;$(p+'P').value=fxName(id)}
for(const z of['fxStage','fxBeat']){$(z).oninput=e=>{const k=e.target.dataset.k,id=$(z).dataset.id;if(!k)return;S.fx[id]={...getFx(id),[k]:+e.target.value};sync(id);$(z+'P').value=fxName(id)};
 $(z).onchange=e=>{const id=$(z).dataset.id;if(e.target.id===z+'P'&&e.target.value){S.fx[id]={...FX0,...FXP[e.target.value]};sync(id);for(const k in FX0)$(z+k).value=S.fx[id][k]}save()}}
function drawFxStage(){const on=S.stage.filter(Boolean).map(s=>s.id);if(!on.includes(fxId))fxId=on[0]||null;if(!fxId){$('fxStage').innerHTML='<p>Put a figure on the stage to give it an effect.</p>';return}
 const z=$('fxStage'),x=$('fxWho')?.scrollLeft||0;drawFx(z,fxId);
 z.insertAdjacentHTML('afterbegin','<div id="fxWho" role="group" aria-label="Whose effects">'+on.map(i=>'<button class="toy'+(i===fxId?' on':'')+'" data-fxw="'+i+'" aria-pressed="'+(i===fxId)+'">'+art(fig(i))+'<b>'+esc(fig(i).name)+'</b></button>').join('')+'</div><p id="fxOnly">Only <b>'+esc(fig(fxId).name)+'</b> changes. Everyone keeps their own effects.</p>');ink(z);$('fxWho').scrollLeft=x}
// The panel follows whichever figure was touched last
const fxPick=id=>{if(id&&id!==fxId&&S.stage.some(s=>s?.id===id)){fxId=id;drawFxStage()}};
$('fxStage').onclick=e=>{const b=e.target.closest('[data-fxw]');if(b)fxPick(b.dataset.fxw)};
// ---------- hold effects ----------
function punch(x,on){if(!ac)return;const t=ac.currentTime;document.querySelector(`[data-x="${x}"]`).classList.toggle('on',on);
 if(x==='under')lpM.frequency.setTargetAtTime(on?380:20000,t,on?.09:.05);
 else if(x==='throw'){thr.gain.setTargetAtTime(on?.8:0,t,.01);dry.gain.setTargetAtTime(on?0:1,t+(on?d()*2:0),.03)}
 else if(stut!==on){stut=on;if(!on){dry.gain.cancelScheduledValues(t);dry.gain.setTargetAtTime(1,t,.004)}}}
for(const b of document.querySelectorAll('.punch')){const x=b.dataset.x,off=()=>{if(b.classList.contains('on'))punch(x,false)};b.onpointerdown=e=>{e.preventDefault();audio();punch(x,true)};b.onpointerup=b.onpointercancel=b.onpointerleave=b.onblur=off;
 b.onkeydown=e=>{if(!e.repeat&&(e.key===' '||e.key==='Enter')){e.preventDefault();audio();punch(x,true)}};b.onkeyup=off}
$('swing').oninput=e=>{S.swing=+e.target.value;save()};
$('vol').oninput=e=>{S.vol=+e.target.value;if(master)master.gain.setTargetAtTime(S.vol/100,ac.currentTime,.02);save()};
// ---------- transport ----------
function drawPlay(){hearing();if(cur()?.pats)drawSteps(cur());$('play').innerHTML=timer?'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M5 4h14v16H5z"/></svg>':'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 3l15 9-15 9z"/></svg>';$('play').setAttribute('aria-label',timer?'Stop':'Play')}
$('play').onclick=()=>timer?stop():start();
function tempo(x){S.bpm=Math.min(180,Math.max(60,S.bpm+x));$('bpm').textContent=S.bpm;if(ac){for(const x of[stageB.echo,soloB.echo,dl])x.delayTime.setTargetAtTime(d()*3,ac.currentTime,.05);for(const k in chains)chains[k].lfo?.frequency.setValueAtTime(S.bpm/30,ac.currentTime);for(const v of voices)if(v?.src){const f=fig(v.id);if(f)v.src.playbackRate.value=v.src.buffer.duration/(f.bars*16*d())}}save()}
for(const[i,x]of[['slow',-1],['fast',1]]){let a,b;const end=()=>{clearTimeout(a);clearInterval(b)};$(i).onclick=()=>tempo(x);$(i).onpointerdown=()=>{end();a=setTimeout(()=>b=setInterval(()=>tempo(x),70),400)};$(i).onpointerup=$(i).onpointerleave=$(i).onpointercancel=end}
// The drop: hold to build, let go, and it cuts for one beat and lands on the next bar
let dz=null;const mood=(c,on)=>document.body.classList.toggle(c,on);
const later=(t,f)=>{const z=dz;setTimeout(()=>{if(timer&&dz===z)f()},Math.max(0,(t-ac.currentTime)*1000))};
function buildUp(){if(dz)return;if(!timer)start();else audio();const t=ac.currentTime,o=ac.createGain(),g=ac.createGain(),s=ac.createBufferSource(),q=ac.createBiquadFilter(),w=ac.createOscillator(),wg=ac.createGain();
 s.buffer=noise;s.loop=true;q.type='bandpass';q.Q.value=2;q.frequency.setValueAtTime(400,t);q.frequency.exponentialRampToValueAtTime(7000,t+6);w.type='sawtooth';w.frequency.setValueAtTime(110,t);w.frequency.exponentialRampToValueAtTime(880,t+6);wg.gain.value=.12;
 g.gain.setValueAtTime(.02,t);g.gain.linearRampToValueAtTime(.4,t+6);s.connect(q);q.connect(g);w.connect(wg);wg.connect(g);g.connect(o);o.connect(boomG);s.start(t);w.start(t);
 hp.frequency.cancelScheduledValues(t);hp.frequency.setValueAtTime(Math.max(20,hp.frequency.value),t);hp.frequency.exponentialRampToValueAtTime(900,t+4);
 dz={from:n,cut:null,land:null,o,src:[s,w]};mood('dropped',false);mood('build',true);$('drop').textContent='Let go!';talk('Building up. Let go for the drop!')}
function letDrop(){if(!dz||dz.land!=null)return;dz.land=Math.ceil((n+4)/16)*16;dz.cut=dz.land-4;$('drop').textContent='Here it comes'}
function dropStep(){const z=dz,t=next;if(z.done)return;
 if(z.cut===null||n<z.cut){const k=n-z.from,e=k<16?4:k<32?2:1;if(n%e===0)HIT.s(t,.18+Math.min(k/48,1)*.3,z.o)}
 if(n===z.cut){z.o.gain.setValueAtTime(1,t);z.o.gain.linearRampToValueAtTime(0,t+.015);gate.gain.setValueAtTime(1,t);gate.gain.linearRampToValueAtTime(0,t+.015);for(const x of z.src)x.stop(t+.1);later(t,()=>mood('hush',true))}
 if(n===z.land){z.done=true;hp.frequency.cancelScheduledValues(ac.currentTime);hp.frequency.setValueAtTime(20,ac.currentTime);gate.gain.setValueAtTime(1,t);
  tone(t,'sine',130,34,.5,1,1.3,boomG);tone(t,'triangle',420,60,.05,.4,.12,boomG);nz(t,'highpass',3500,.3,1.6,boomG);
  later(t,()=>{mood('build',false);mood('hush',false);mood('dropped',true);$('drop').textContent='Hold for the drop';talk('Boom!');dz=null;const m=dropN=n;setTimeout(()=>{if(dropN===m)mood('dropped',false)},32*d()*1000)})}}
let dropN=0;
function dropOff(){for(const c of['build','hush','dropped'])mood(c,false);$('drop').textContent='Hold for the drop';if(!ac)return;const t=ac.currentTime;hp.frequency.cancelScheduledValues(t);hp.frequency.setValueAtTime(20,t);gate.gain.cancelScheduledValues(t);gate.gain.setValueAtTime(1,t);
 if(dz){dz.o.gain.cancelScheduledValues(t);dz.o.gain.setValueAtTime(0,t);for(const x of dz.src)try{x.stop()}catch{}dz=null}}
$('drop').onpointerdown=e=>{e.preventDefault();$('drop').setPointerCapture(e.pointerId);buildUp()};for(const x of['onpointerup','onpointercancel','onlostpointercapture','onblur'])$('drop')[x]=letDrop;
$('drop').onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)buildUp()}};$('drop').onkeyup=e=>{if(e.key===' '||e.key==='Enter')letDrop()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){keepDraw();stop()}});
addEventListener('keydown',e=>{if(/INPUT|SELECT|BUTTON/.test(e.target.tagName))return;if(e.key===' '){e.preventDefault();timer?stop():start()}else if(e.key>='1'&&e.key<='9'&&!$('stageView').hidden&&+e.key<=S.stage.length)turn(+e.key-1)});
function mark(k){[...$('lights').children].forEach((l,i)=>l.classList.toggle('on',k>=0&&i===(k>>2)%4));
 document.body.classList.toggle('beat',k>=0&&k%4<2);
 const cn=k<0?-1:(k>>4)%degs().length;for(const z of['strip','strip2'])[...$(z).children].forEach((e,i)=>e.classList.toggle('now',i===cn));
 if(!$('beatsView').hidden){for(const c of $('grid').querySelectorAll('.now'))c.classList.remove('now');if(k>=0)for(const c of $('grid').querySelectorAll(`[data-s="${k%16}"]`))c.classList.add('now')}}
function frame(){if(!timer)return;let k=-1;while(vis.length&&vis[0][1]<=ac.currentTime)k=vis.shift()[0];while(bops.length&&bops[0][1]<=ac.currentTime)bounce(bops.shift()[0]);if(k>=0&&k!==shown){shown=k;mark(k)}requestAnimationFrame(frame)}
// ---------- beat maker ----------
let undo=[],half=0,paint=null;
const rows=b=>b.kind==='drum'?[...DR,...(b.smp||[]).map(i=>[i,smpl(i)?.name||'Sample'])]:TU.map((s,i)=>[String(i),KEYS[(S.key+s+24)%12]]);
const push=()=>{undo.push(JSON.stringify([S.cur,cur().pats,cur().smp]));if(undo.length>60)undo.shift();$('undo').disabled=false};
const setCell=(r,s,on)=>{const p=cur().pats[S.mv],a=(p[r]||'................').split('');a[s]=on?'x':'.';p[r]=a.join('')};
function drawMine(){$('mine').innerHTML=S.beats.map(b=>toy(b,b.id===S.cur)).join('')+['New beat','New tune','New arpeggio','Add a full loop'].map((t,i)=>`<button class="toy new" data-new="${i}"><b style="white-space:normal">${t}</b></button>`).join('');ink($('mine'))}
// Says whether what you're editing can be heard, and why not
function hearing(){const b=cur(),e=$('hearing');if(!b)return;const i=S.stage.findIndex(s=>s?.id===b.id),v=voices[i],N=S.mv+1,live=!!timer&&(solo||!!v&&!pend[i]&&v.v===S.mv);
 e.textContent=solo&&timer?"Solo is on. You're hearing only this, sound "+N+'.':i<0?'Not on stage. Press Solo to hear it, or put it on stage.':!timer?(S.stage[i].v===S.mv?'On stage. Press play to hear it.':"You're on sound "+N+'. The stage will play sound '+(S.stage[i].v+1)+'.'):pend[i]?'Coming in on the next '+(S.q==='beat'?'beat':'bar')+'.':v&&v.v!==S.mv?"You're on sound "+N+'. The stage is playing sound '+(v.v+1)+'.':"You're hearing this with the band.";e.classList.toggle('live',live)}
function drawGrid(){const b=cur();$('editor').hidden=!b;if(!b)return;hearing();const au=b.kind==='audio',ar=b.kind==='arp',tu=b.kind==='tune',p=au?{}:b.pats[S.mv];
 for(const[i,on]of[['instL',tu||ar],['barsL',au],['preL',!au&&!ar],['anote',au],['chordL',tu||ar],['folL',tu],['arpL',ar],['rec',!au&&!ar],['undo',!au],['clr',!au&&!ar],['copy',!au],['smp',!au],['sedBox',!au],['grid',!au]])$(i).hidden=!on;$('half').style.display=au||ar?'none':'';if(ar)for(const[i,k]of[['ap','p'],['as','s'],['ao','o'],['ag','g']])$(i).value=p[k];$('fol').value=b.fol?1:0;
 if($('fxBeat').dataset.id!==b.id||!$('fxBeat').contains(document.activeElement))drawFx($('fxBeat'),b.id);
 if($('preset').dataset.k!==b.kind){$('preset').dataset.k=b.kind;$('preset').innerHTML='<option value="">'+(tu?'Pick a melody':'Pick a beat')+'</option>'+Object.keys(tu?MEL:PRE).map(k=>`<option>${k}</option>`).join('')+'<option>Surprise me</option>'}
 $('grid').className='h'+half;
 $('grid').innerHTML=au?'':ar?dots(p):rows(b).map(([r,name])=>`<div class="line${smpl(r)?' smp':''}"><button class="lab" data-r="${r}">${esc(name)}</button>${Array.from({length:16},(_,s)=>{const x=p[r]?.[s]==='x';return`<button class="c ${s<8?'l':'r'}${s%4?'':' q'}${x?' x':''}" data-c="${r}" data-s="${s}" aria-pressed="${x}" aria-label="${esc(name)} step ${s+1}"></button>`}).join('')}</div>`).join('');
 $('vars').innerHTML=[0,1,2,3].map(v=>`<button class="b${S.mv===v?' on':''}" data-v="${v}" aria-pressed="${S.mv===v}">${v+1}</button>`).join('');
 $('half').innerHTML=['Beats 1 and 2','Beats 3 and 4'].map((t,i)=>`<button class="b${half===i?' on':''}" data-h="${i}">${t}</button>`).join('');
 if(document.activeElement!==$('bname'))$('bname').value=b.name;if(b.inst){drawInst();$('inst').value=b.inst}drawSmp();if(b.bars)$('bars').value=b.bars;
 $('put').textContent=S.stage.some(s=>s?.id===b.id)?'Take off stage':'Put on stage';$('listen').classList.toggle('on',solo);$('rec').classList.toggle('on',recOn);$('undo').disabled=!undo.length}
// Picture of one bar of the arpeggio on the first chord
function dots(p){const keep=chord;chord=chordAt(0);const out=[];for(let k=0;k<16;k++){const q=arpNotes(p,k,k);if(q)for(const m of q.x)out.push([k,m,q.len])}chord=keep;const v=out.map(x=>x[1]),lo=Math.min(...v),hi=Math.max(...v,lo+1);
 return`<div id="dots" role="img" aria-label="Notes of this arpeggio over one bar">${out.map(([k,m,l])=>`<i data-s="${k}" style="left:${1+k*6.125}%;width:${Math.min(l,16-k)*5.6}%;bottom:${10+(m-lo)/(hi-lo)*78}%"></i>`).join('')}</div>`}
const all=()=>{save();drawMine();drawGrid();drawStage()};
function setSolo(on){solo=on;if(on)start();if(ac)stageB.out.gain.setTargetAtTime(on?0:1,ac.currentTime,.015);if(timer){if(on&&!voices[SOLO])voices[SOLO]=mk(SOLO,S.cur,S.mv,0,0);if(!on){end(voices[SOLO],ac.currentTime);voices[SOLO]=null;pend[SOLO]=null}}drawGrid()}
const resolo=()=>{if(solo&&timer)change(SOLO,{id:S.cur,v:S.mv},'beat')};
function pick(id){S.cur=id;S.mv=0;resolo();$('preset').value='';all()}
function add(b){b.id='b'+Date.now().toString(36);b.look=S.beats.length+1;S.beats.push(b);pick(b.id);return b}
$('mine').onclick=e=>{const f=e.target.closest('[data-f]'),w=e.target.closest('[data-new]');if(f)pick(f.dataset.f);else if(w){const k=+w.dataset.new,c=S.beats.length+1;if(k===0)add({name:'Beat '+c,kind:'drum',pats:blank()});else if(k===1)add({name:'Tune '+c,kind:'tune',inst:'pluck',pats:blank()});else if(k===2)add({name:'Arpeggio '+c,kind:'arp',inst:'pluck',pats:[arp('updown','s',2,1.4),arp('up','e',2,1.4),arp('bounce','s',1,.7),arp('strum','q',1,3)]});else{audio();$('file').click()}}};
$('file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>2e7){$('tip').textContent='That file is over 20 MB. Trim it to a short loop first.';return}
 $('tip').textContent='Loading '+f.name+'…';try{const data=await f.arrayBuffer(),id='s'+Date.now(),keep=data.slice(0),b=await decode(id,data),r=b.duration/(16*d()),bars=[1,2,4,8].reduce((a,x)=>Math.abs(Math.log(x/r))<Math.abs(Math.log(a/r))?x:a);
  const o=add({name:f.name.replace(/\.[^.]+$/,'').slice(0,18)||'Sound',kind:'audio',bars});bufs[o.id]=bufs[id];delete bufs[id];
  try{await store('readwrite',s=>s.put(keep,o.id));$('tip').textContent='Added. It is saved in this browser only.'}catch{$('tip').textContent='Added, but this browser would not save it, so it will be gone after a reload.'}
 }catch{$('tip').textContent='This browser could not read that file. Try an MP3 or WAV.'}};
const hvs={},hv=()=>{const c=chain(S.cur,true);return hvs[S.cur]=hvs[S.cur]||{g:c.in,bus:c.b}};
const hear=r=>{audio();const b=cur(),t=ac.currentTime+.005;if(b.kind==='drum')HIT[r]?HIT[r](t,.9,hv().g):hearS(r,0);else if(SY[b.inst])syn(b.inst,t,TU[+r],1.5,OCT[b.inst],hv());else hearS(b.inst,TU[+r])};
async function hearS(id,semi){audio();if(!bufs[id])await loadSounds();if(!bufs[id]){$('tip').textContent='That sample is not saved in this browser. Load the file again.';return}samp(id,ac.currentTime+.005,.9,semi,hv())}
const cellSet=(c,on)=>{setCell(c.dataset.c,+c.dataset.s,on);c.classList.toggle('x',on);c.setAttribute('aria-pressed',on)};
$('grid').addEventListener('pointerdown',e=>{const c=e.target.closest('.c'),l=e.target.closest('.lab');
 if(l){const r=l.dataset.r;hear(r);if(recOn&&timer){push();const k=Math.round(n-(next-ac.currentTime)/d());setCell(r,((k%16)+16)%16,true);const el=$('grid').querySelector(`[data-c="${r}"][data-s="${((k%16)+16)%16}"]`);el?.classList.add('x');save()}return}
 if(!c||!c.dataset.c)return;push();paint=!c.classList.contains('x');c.releasePointerCapture?.(e.pointerId);cellSet(c,paint);if(paint&&!timer)hear(c.dataset.c)});
$('grid').addEventListener('pointermove',e=>{if(paint===null)return;const c=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.c');if(c&&c.classList.contains('x')!==paint)cellSet(c,paint)});
for(const x of['pointerup','pointercancel'])addEventListener(x,()=>{if(paint!==null){paint=null;save();drawSteps(cur())}});
$('grid').addEventListener('click',e=>{if(e.detail)return;const c=e.target.closest('.c'),l=e.target.closest('.lab');if(c){push();cellSet(c,!c.classList.contains('x'));save()}else if(l)hear(l.dataset.r)});
$('vars').onclick=e=>{const b=e.target.closest('[data-v]');if(b){S.mv=+b.dataset.v;resolo();save();drawGrid()}};
$('half').onclick=e=>{const b=e.target.closest('[data-h]');if(b){half=+b.dataset.h;drawGrid()}};
$('bname').oninput=e=>{cur().name=e.target.value||'Untitled';save();drawMine();drawStage()};
function drawInst(){$('inst').innerHTML=[...Object.entries(INST),...S.samples.map(m=>[m.id,'Sample: '+m.name])].map(([k,t])=>`<option value="${k}">${esc(t)}</option>`).join('')}
$('inst').onchange=e=>{cur().inst=e.target.value;save();drawSmp()};
$('bars').onchange=e=>{cur().bars=+e.target.value;for(const v of voices)if(v?.id===S.cur)v.first=true;save()};
for(const[i,k]of[['ap','p'],['as','s'],['ao','o'],['ag','g']])$(i).onchange=e=>{push();cur().pats[S.mv][k]=i==='ao'||i==='ag'?+e.target.value:e.target.value;all()};
$('ap').innerHTML=Object.entries(APAT).map(([k,t])=>`<option value="${k}">${t}</option>`).join('');$('as').innerHTML=Object.entries(ARH).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');
$('fol').onchange=e=>{cur().fol=+e.target.value;save()};
const flip=(p)=>Math.random()<p?'x':'.';
function surprise(kind){if(kind==='tune'){let y=3+Math.floor(Math.random()*4);const o=[];for(let k=0;k<16;k++){if(Math.random()<(k%4===0?.9:k%2===0?.6:.15)){o.push(y);y=Math.max(0,Math.min(7,y+[-2,-1,-1,1,1,2][Math.floor(Math.random()*6)]))}else o.push('.')}return mel(o.join(''))}
 const m=f=>Array.from({length:16},(_,k)=>f(k)).join('');return{k:m(k=>k===0?'x':flip(k%4===0?.45:k%2===0?.25:.08)),[Math.random()<.5?'s':'c']:m(k=>k%8===4?'x':flip(k===15?.3:.04)),h:m(k=>flip(k%2===0?.9:.25)),[['o','b','t','a'][Math.floor(Math.random()*4)]]:m(k=>flip(k%4===2?.4:.08))}}
const mel=s=>{const p={};[...s].forEach((c,k)=>{if(c==='.')return;const a=(p[c]||'................').split('');a[k]='x';p[c]=a.join('')});return p};
$('preset').onchange=e=>{const x=e.target.value,tu=cur().kind==='tune',p=x==='Surprise me'?surprise(cur().kind):tu?MEL[x]&&mel(MEL[x]):PRE[x];if(p){push();const b=cur(),o=b.pats[S.mv];b.pats[S.mv]={...p};for(const k of b.smp||[])if(o[k])b.pats[S.mv][k]=o[k];all()}e.target.value=''};
$('put').onclick=()=>{place(S.cur);const on=S.stage.some(s=>s?.id===S.cur);$('tip').textContent=on?'On stage.'+when():$('say').textContent;drawGrid()};
$('listen').onclick=()=>setSolo(!solo);
$('rec').onclick=()=>{recOn=!recOn;if(recOn&&!solo)setSolo(true);$('tip').textContent=recOn?'Recording. Tap the names on the left in time and each hit snaps to the grid.':'Recording is off.';drawGrid()};
$('undo').onclick=()=>{const u=undo.pop();if(!u)return;const[id,p,sm]=JSON.parse(u),b=S.beats.find(x=>x.id===id);if(b){b.pats=p;if(sm)b.smp=sm.filter(smpl);else delete b.smp;S.cur=id}all()};
$('clr').onclick=()=>{push();cur().pats[S.mv]={};all()};
$('copy').onclick=()=>{push();const m=(S.mv+1)%4;cur().pats[m]={...cur().pats[S.mv]};S.mv=m;resolo();$('tip').textContent=`Copied to sound ${m+1}. Change something so tapping the figure does something new.`;all()};
let sure=0;$('del').onclick=()=>{if(Date.now()-sure>3000){sure=Date.now();$('del').textContent='Tap again to delete';setTimeout(()=>$('del').textContent='Delete',3000);return}
 sure=0;const id=S.cur;S.stage.forEach((s,i)=>{if(s?.id===id){S.stage[i]=null;change(i,null,'now')}});if(solo)setSolo(false);S.beats=S.beats.filter(b=>b.id!==id);undo=[];delete S.fx[id];delete looks[id];store('readwrite',s=>s.delete('art:'+id)).catch(()=>{});delete chains[id];delete chains[id+'*'];store('readwrite',s=>s.delete(id)).catch(()=>{});S.cur=S.beats[0]?.id||null;S.mv=0;all()};
// ---------- sampler ----------
let ed=null,recd=null;
const mic=!!navigator.mediaDevices?.getUserMedia&&!!self.MediaRecorder; // needs HTTPS or localhost
const using=(b,id)=>b.kind!=='drum'?b.inst===id:!!b.smp?.includes(id);
// Three steps from a silly sound to hearing it in the beat. The next thing to do is lit up.
function drawSteps(b){const dr=b.kind==='drum',p=b.pats[S.mv],mine=dr?(b.smp||[]).filter(smpl):smpl(b.inst)?[b.inst]:[],any=r=>p[r]?.includes('x'),in1=mine.length>0,in2=in1&&(b.kind==='arp'||(dr?mine.some(any):Object.keys(p).some(any))),on=solo&&!!timer,
  T=[recd?'Recording! Make your sound, then press Stop.':in1||!S.samples.length?'Record a sound, or load one.':'Tap a sample below, then '+(dr?'Add to beat':'Play notes with it')+'. Or record a new one.',
   dr?(in1?'Tap squares in the '+mine.map(i=>smpl(i).name).join(' or ')+' row. Each lit square plays it.':'It gets its own row. Tap squares to choose when it plays.'):b.kind==='arp'?'It plays the arpeggio for you.':'Tap squares to write the tune it plays.',''],now=!in1||recd?0:in2?2:1;
 $('steps').innerHTML=T.map((t,i)=>'<li class="'+(i===now?'now':i<now?'done':'')+'"'+(i===now?' aria-current="step"':'')+'>'+(i<2?'<span>'+esc(t)+'</span>':'<button class="b'+(in2?' hot':'')+'" id="shear">'+(on?'Stop':'Hear it in the beat')+'</button>')+'</li>').join('')}
$('steps').onclick=e=>{if(!e.target.closest('#shear'))return;if(solo&&timer){setSolo(false);stop()}else setSolo(true);drawGrid();$('shear')?.focus()};
function drawSmp(){const b=cur();if(!b||b.kind==='audio')return;if(ed&&!smpl(ed))ed=null;drawSteps(b);
 $('chips').innerHTML=S.samples.map(m=>`<button class="b${ed===m.id?' on':''}" data-m="${m.id}" aria-pressed="${ed===m.id}">${esc(m.name)}${using(b,m.id)?' ✓':''}</button>`).join('')+(mic?`<button class="b hot rec" data-mic="1">${recd?'Stop recording':'Record a sample'}</button>`:'')+'<button class="b" data-load="1">Load a sample</button>';
 $('sed').hidden=!ed;if(!ed)return;const m=smpl(ed);
 for(const[i,k]of[['sa','a'],['sb','b'],['sp','p'],['sg','g']])$(i).value=m[k];if(document.activeElement!==$('sname'))$('sname').value=m.name;
 $('srev').classList.toggle('on',!!m.rev);$('spL').textContent='Pitch '+(m.p>0?'+':'')+m.p;
 $('suse').textContent=b.kind!=='drum'?(using(b,ed)?'Playing these notes':'Play notes with it'):using(b,ed)?'Take out of beat':'Add to beat';wave()}
function wave(){const c=$('wave'),m=smpl(ed),w=c.clientWidth,H=110,k=devicePixelRatio||1;if(!m||!w)return;c.width=w*k;c.height=H*k;const g=c.getContext('2d');g.scale(k,k);const x=bufs[ed];
 if(!x){audioReady();return}const D=x.b.getChannelData(0),st=D.length/w;let pk=.01;for(let i=0;i<D.length;i+=7)pk=Math.max(pk,Math.abs(D[i]));
 for(let i=0;i<w;i+=3){let v=0;const e=(i+3)*st,q=Math.max(1,Math.floor(st/60));for(let j=Math.floor(i*st);j<e;j+=q)v=Math.max(v,Math.abs(D[j]||0));const h=Math.max(2,v/pk*(H-24));g.fillStyle=i/w>=m.a&&i/w<=m.b?'#ffc629':'#7a55a8';g.fillRect(i,(H-h)/2,2,h)}
 if(pk<=.01&&loudest(x.b)<HUSH){g.fillStyle='#fff3d1';g.font='500 16px Rubik,sans-serif';g.textAlign='center';g.fillText('This one is silent. Delete it and try again.',w/2,28)}
 g.fillStyle='#ff3b5c';for(const p of[m.a,m.b]){const X=Math.min(w-4,Math.max(0,p*w-2));g.fillRect(X,0,4,H);g.beginPath();g.arc(X+2,H/2,9,0,7);g.fill()}}
let asked=null;const audioReady=()=>{if(asked===ed||!ac)return;asked=ed;const id=ed;loadSounds().then(()=>{if(bufs[id]&&ed===id)wave()})};
function setTrim(k,v){const m=smpl(ed);if(!m)return;m[k]=k==='a'?Math.max(0,Math.min(v,m.b-.01)):Math.min(1,Math.max(v,m.a+.01));$('s'+k).value=m[k];wave()}
for(const k of['a','b'])$('s'+k).oninput=e=>setTrim(k,+e.target.value);
for(const i of['sa','sb','sp','sg'])$(i).onchange=()=>{save();hearS(ed,0)};
$('sp').oninput=e=>{smpl(ed).p=+e.target.value;$('spL').textContent='Pitch '+(e.target.value>0?'+':'')+e.target.value};$('sg').oninput=e=>{smpl(ed).g=+e.target.value};
let grab=null;const wx=e=>{const q=$('wave').getBoundingClientRect();return(e.clientX-q.left)/q.width};
$('wave').onpointerdown=e=>{const m=smpl(ed),x=wx(e);grab=Math.abs(x-m.a)<Math.abs(x-m.b)?'a':'b';$('wave').setPointerCapture(e.pointerId);setTrim(grab,x)};
$('wave').onpointermove=e=>{if(grab)setTrim(grab,wx(e))};
$('wave').onpointerup=()=>{if(grab){grab=null;save();hearS(ed,0)}};$('wave').onpointercancel=()=>{grab=null;save()};
const rw=new ResizeObserver(()=>{if(ed)wave()});rw.observe($('sed'));
function use(id){const b=cur();if(b.kind!=='drum'){b.inst=id;return}b.smp=b.smp||[];if(!b.smp.includes(id))b.smp.push(id)}
async function addSample(data,name){audio();const id='m'+Date.now().toString(36),keep=data.slice(0),b=await decode(id,data),D=b.getChannelData(0);
 let pk=0;for(const x of D)pk=Math.max(pk,Math.abs(x));let i=0,j=D.length-1;const th=pk*.04;while(i<j&&Math.abs(D[i])<th)i++;while(j>i&&Math.abs(D[j])<th)j--;
 const a=Math.max(0,i/b.sampleRate-.005),z=Math.min(b.duration,j/b.sampleRate+.03,a+2);
 S.samples.push({id,name:(name||'Sample').slice(0,14),a:a/b.duration,b:Math.max(z/b.duration,Math.min(1,a/b.duration+.01)),p:0,g:pk>.01?Math.min(4,Math.round(16/pk)/20):1});
 const c=cur();if(c&&c.kind!=='audio'){push();use(id);if(c.kind==='drum')setCell(id,0,true)}ed=id;let kept=true;stay();try{await store('readwrite',s=>s.put(keep,id))}catch{kept=false}
 all();hearS(id,0);$('tip').textContent=(cur()?.kind!=='drum'?'Your sample now plays these notes.':'Your sample is the teal row at the bottom. It plays on the first square. Tap more squares to play it more.')+(kept?'':' This browser would not save it, so it will be gone after a reload.')}
$('sfile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>2e7){$('tip').textContent='That file is over 20 MB. Trim it down first.';return}
 $('tip').textContent='Loading '+f.name+'…';try{await addSample(await f.arrayBuffer(),f.name.replace(/\.[^.]+$/,''))}catch{$('tip').textContent='This browser could not read that file. Try an MP3 or WAV.'}};
const HUSH=.004,MICKEY=KEY+'mic';let micId='';try{micId=localStorage.getItem(MICKEY)||''}catch{}
const MUTE='No sound is coming in. Check that the mic is on and not muted'+', or pick another one.';
// The wave bounces with your voice, so you can see the microphone hears you
function listenIn(st,R){const src=ac.createMediaStreamSource(st),an=ac.createAnalyser(),x=new Float32Array(1024),h=Array(48).fill(0),c=$('mwave'),g=c.getContext('2d'),t0=performance.now();an.fftSize=1024;src.connect(an);let top=0,last=0;R.top=()=>top;
 const step=now=>{if(recd!==R){src.disconnect();return}requestAnimationFrame(step);an.getFloatTimeDomainData(x);let p=0;for(const v of x)p=Math.max(p,Math.abs(v));top=Math.max(top,p);
  if(now-last>40){last=now;h.push(p);h.shift()}else h[47]=Math.max(h[47],p);
  const w=c.clientWidth,H=c.clientHeight,k=devicePixelRatio||1;if(!w)return;if(c.width!==Math.round(w*k)){c.width=Math.round(w*k);c.height=Math.round(H*k)}g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,w,H);const s=w/48;
  h.forEach((v,i)=>{const L=Math.max(5,Math.min(1,Math.sqrt(v)*1.25)*(H-14));g.fillStyle=v<HUSH?'#7a55a8':i>43?'#ff3b5c':'#ffc629';g.beginPath();g.roundRect?g.roundRect(i*s+s*.18,(H-L)/2,s*.64,L,s*.32):g.rect(i*s+s*.18,(H-L)/2,s*.64,L);g.fill()});
  const sec=(now-t0)/1000;if(top<4e-4&&sec>(R.locked?2.5:1.5)&&!R.again&&!R.kept&&R.state==='recording'){R.kept=true;tryNext(R)}
  const say=R.again?'Nothing from that one. Trying another way…':top>=HUSH?'I can hear you! '+Math.max(0,Math.ceil(10-sec))+' seconds left.':sec>(R.locked?2.5:1.5)?R.track?.muted?'Your computer says '+R.label+' is muted. Check the switch on the mic or headset.':'No sound from '+R.label+'. Check that it is on and not muted, or pick another one.':'Listening… make a sound!';if($('msay').textContent!==say)$('msay').textContent=say};requestAnimationFrame(step)}
// Phone-as-webcam and virtual cable mics are usually silent, so a real microphone goes first unless he picked one
const FAKE=/iriun|droidcam|epoccam|\bcamo\b|virtual|vb-audio|voicemeeter|\bobs\b|\bndi\b|stereo mix|steam streaming/i;
async function realMic(st){const t=st.getAudioTracks()[0];if(!t||!FAKE.test(t.label))return'';try{return(await navigator.mediaDevices.enumerateDevices()).find(m=>m.kind==='audioinput'&&m.label&&!FAKE.test(m.label)&&!['default','communications'].includes(m.deviceId))?.deviceId||''}catch{return''}}
// A mic with almost nothing coming in is dead, not just quiet. Try it another way, then try the other mics.
let tries=[];
async function tryNext(R){if(!R.tries){R.tries=[{id:R.mic,echo:!R.echo,locked:R.locked}];if(!R.locked)try{for(const m of await navigator.mediaDevices.enumerateDevices())if(m.kind==='audioinput'&&m.deviceId&&!['default','communications',R.mic].includes(m.deviceId)&&m.groupId!==R.group&&!FAKE.test(m.label))R.tries.push({id:m.deviceId,echo:false})}catch{}}
 if(recd!==R||R.state!=='recording')return;const t=R.tries.shift();if(t){tries=R.tries;R.again=t;R.stop()}}
async function drawMics(){let a=[];try{a=(await navigator.mediaDevices.enumerateDevices()).filter(m=>m.kind==='audioinput'&&m.deviceId&&m.label)}catch{}$('micL').hidden=a.length<2;$('micpick').innerHTML=a.map(m=>'<option value="'+esc(m.deviceId)+'">'+esc(m.label)+'</option>').join('');$('micpick').value=a.some(m=>m.deviceId===micId)?micId:a[0]?.deviceId||''}
$('micpick').onchange=e=>{micId=e.target.value;try{localStorage.setItem(MICKEY,micId)}catch{}if(recd){recd.again={id:micId,echo:false,picked:true,locked:true};recd.stop()}};
async function record(t){if(recd){recd.stop();return}audio();micOn=true;if(hum)hum.pause();if(solo)setSolo(false);stop();const sess=x=>{try{navigator.audioSession.type=x}catch{}};
 let locked=t?!!t.locked:!!micId;
 try{sess('play-and-record');const ask=id=>navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!!t?.echo,noiseSuppression:false,autoGainControl:true,...(id?{deviceId:locked?{exact:id}:{ideal:id}}:{})}});let st;try{st=await ask(t?.id||micId)}catch(x){if(x?.name!=='OverconstrainedError'||t)throw x;micId='';locked=false;st=await ask('')}
  if(!t&&!micId){const id=await realMic(st);if(id){st.getTracks().forEach(x=>x.stop());st=await ask(id)}}
  const R=recd=new MediaRecorder(st),parts=[],inp=st.getAudioTracks()[0]?.getSettings?.()||{};R.mic=inp.deviceId;R.group=inp.groupId;R.locked=locked;R.echo=!!t?.echo;R.track=st.getAudioTracks()[0];R.label=R.track?.label||'the microphone';if(t&&!t.picked)R.tries=tries;
  R.ondataavailable=e=>parts.push(e.data);R.onstop=async()=>{recd=null;micOn=false;$('micbox').hidden=!R.again;st.getTracks().forEach(t=>t.stop());sess('playback');if(R.again)return record(R.again);
   try{const data=await new Blob(parts,{type:R.mimeType}).arrayBuffer(),b=await unpackSound(ac,data.slice(0));if(loudest(b)<HUSH){$('tip').textContent='That recording was silent, so it was not added. '+MUTE;$('micbox').hidden=$('micL').hidden;$('msay').textContent='Pick a microphone, then record again.'}else{if(R.mic&&R.mic!=='default'&&t){micId=R.mic;try{localStorage.setItem(MICKEY,micId)}catch{}}await addSample(data,'Mic '+(S.samples.length+1))}}catch{$('tip').textContent='That recording did not work. Try again.'}drawSmp()};
  R.start();setTimeout(()=>{if(recd===R)R.stop()},10000);$('micbox').hidden=false;$('msay').textContent=t&&!t.picked?'Trying another way…':'Listening… make a sound!';$('tip').textContent='Recording, up to 10 seconds.';drawSmp();listenIn(st,R);drawMics().then(()=>{if(recd===R&&[...$('micpick').options].some(o=>o.value===R.mic))$('micpick').value=R.mic})}catch(x){if(recd)try{recd.stop()}catch{}recd=null;micOn=false;sess('playback');$('micbox').hidden=true;$('tip').textContent={NotFoundError:'No microphone was found. Plug one in, or use Load a sample.',OverconstrainedError:'That microphone could not be opened. Pick another one and record again.',NotReadableError:'Another app is using the microphone. Close it, then try again.'}[x?.name]||'The microphone is blocked. Allow it for this page in your browser, or use Load a sample.';drawSmp()}}
const loudest=b=>{let p=0;for(let c=0;c<b.numberOfChannels;c++)for(const v of b.getChannelData(c))p=Math.max(p,Math.abs(v));return p};
$('chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;audio();if(b.dataset.load)$('sfile').click();else if(b.dataset.mic)record();else{ed=ed===b.dataset.m?null:b.dataset.m;asked=null;drawSmp();if(ed)hearS(ed,0).then(()=>{if(ed)wave()})}};
$('sname').oninput=e=>{smpl(ed).name=e.target.value||'Sample';save();const l=$('grid').querySelector(`.lab[data-r="${ed}"]`);if(l)l.textContent=smpl(ed).name};
$('sname').onchange=()=>drawGrid();
$('splay').onclick=()=>hearS(ed,0);$('srev').onclick=()=>{const m=smpl(ed);m.rev=!m.rev;save();drawSmp();hearS(ed,0)};
$('suse').onclick=()=>{const b=cur();push();if(b.kind==='drum'&&using(b,ed)){b.smp=b.smp.filter(x=>x!==ed);for(const p of b.pats)delete p[ed]}else use(ed);all()};
let sureS=0;$('sdel').onclick=()=>{if(Date.now()-sureS>3000){sureS=Date.now();$('sdel').textContent='Tap again to delete';setTimeout(()=>$('sdel').textContent='Delete sample',3000);return}
 sureS=0;$('sdel').textContent='Delete sample';const id=ed;S.samples=S.samples.filter(m=>m.id!==id);for(const b of S.beats){if(b.smp)b.smp=b.smp.filter(x=>x!==id);if(b.kind==='drum')for(const p of b.pats)delete p[id];if(b.inst===id)b.inst='pluck'}
 undo=[];delete bufs[id];store('readwrite',s=>s.delete(id)).catch(()=>{});ed=null;all()};
// ---------- drawing your own guys ----------
const DW=400,DH=480,INKS=[['Black','#1d1029'],['White','#ffffff'],['Red','#ff3b5c'],['Orange','#ff8a1f'],['Yellow','#ffc629'],['Lime','#a8d82b'],['Green','#1f9d57'],['Teal','#17c3b2'],['Blue','#2f7bff'],['Purple','#7a4bff'],['Pink','#ff7fb2'],['Brown','#8a5a3b']];
const TOOLS={pen:'Draw',fill:'Fill',rub:'Erase',face:'Move face'};
let dr=null,tool='pen',inkC='#1d1029',nib=14,line=null;
const ctx=()=>$('ink').getContext('2d',{willReadFrequently:true});
const picture=src=>new Promise((r,j)=>{const m=new Image();m.onload=()=>r(m);m.onerror=j;m.src=src});
const toCv=m=>{const c=document.createElement('canvas');c.width=DW;c.height=DH;c.getContext('2d').drawImage(m,0,0,DW,DH);return c};
const isPng=u=>typeof u==='string'&&/^data:image\/png;base64,[A-Za-z0-9+\/=]+$/.test(u);
async function loadLooks(){await Promise.all([...S.beats,...FIGS].map(async f=>{try{const q=await store('readonly',s=>s.get('art:'+f.id));if(q&&isPng(q.url)&&!looks[f.id])looks[f.id]={face:{on:!!q.face.on,x:+q.face.x||50,y:+q.face.y||48},cv:toCv(await picture(q.url))}}catch{}}));if(Object.keys(looks).length){drawStage();drawMine();drawFxStage()}}
async function openDraw(id=S.stage.find(Boolean)?.id||'boomer'){$('draw').showModal();await pickDraw(id)}
async function pickDraw(id){keepDraw();const f=fig(id),q=looks[id],k=dr={id,undo:[],changed:false,face:q?{...q.face}:{on:true,x:50.5,y:faceY(look(f))+4}};const g=ctx();g.globalCompositeOperation='source-over';g.clearRect(0,0,DW,DH);
 if(q)g.drawImage(q.cv,0,0);else{const m=await picture('data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+DW+'" height="'+DH+'" viewBox="0 0 100 120">'+bodyArt(look(f))+'</svg>')).catch(()=>null);if(dr!==k)return;if(m&&!k.changed)g.drawImage(m,0,0,DW,DH)}
 drawTools()}
function drawTools(){$('dwho').innerHTML=[...S.beats,...FIGS].map(f=>'<button class="toy'+(f.id===dr.id?' on':'')+'" data-who="'+f.id+'" aria-pressed="'+(f.id===dr.id)+'">'+art(f)+'<b>'+esc(f.name)+'</b></button>').join('');ink($('dwho'));
 if(document.activeElement!==$('dname'))$('dname').value=fig(dr.id).name;
 $('dtools').innerHTML=Object.entries(TOOLS).map(([k,t])=>'<button class="b'+(tool===k?' on':'')+'" data-tool="'+k+'" aria-pressed="'+(tool===k)+'">'+t+'</button>').join('');
 $('dinks').innerHTML=INKS.map(([n,c])=>'<button class="sw'+(c===inkC?' on':'')+'" data-ink="'+c+'" style="background:'+c+'" aria-label="'+n+'" aria-pressed="'+(c===inkC)+'"></button>').join('');
 const mine=(S.inks||[]).filter(isHex);$('dinks').innerHTML+='<button class="sw rain'+(wheelOn?' on':'')+'" data-wheel="1" aria-label="Color wheel" aria-expanded="'+wheelOn+'"></button>'+mine.map((c,i)=>'<button class="sw'+(c===inkC?' on':'')+'" data-ink="'+c+'" style="background:'+c+'" aria-label="My color '+(i+1)+'" aria-pressed="'+(c===inkC)+'"></button>').join('');$('dwheel').hidden=!wheelOn;if(wheelOn)drawWheel();
 $('dnibs').innerHTML=[[6,'Thin'],[14,'Medium'],[34,'Fat']].map(([z,n])=>'<button class="b'+(nib===z?' on':'')+'" data-nib="'+z+'" aria-pressed="'+(nib===z)+'">'+n+'</button>').join('');
 const o=Object.keys(looks).filter(x=>x!==dr.id&&fig(x));$('dcopyL').hidden=!o.length;$('dcopy').innerHTML='<option value="">Pick a drawing</option>'+o.map(x=>'<option value="'+x+'">'+esc(fig(x).name)+'</option>').join('');
 $('dorig').hidden=!looks[dr.id]&&!dr.changed;drawFaceUI()}
function drawFaceUI(){$('dface').innerHTML=faceAt(dr.face,0);$('dhide').textContent=dr.face.on?'Hide face':'Show face';$('dundo').disabled=!dr.undo.length}
// Color wheel: around is the color, toward the middle is paler, the slider makes it darker
let wheelOn=false,hsv=[0,1,1];const isHex=c=>/^#[0-9a-f]{6}$/.test(c);
const toHex=([h,s,v])=>'#'+[5,3,1].map(n=>{const k=(n+h/60)%6;return Math.round(255*v*(1-s*Math.max(0,Math.min(k,4-k,1)))).toString(16).padStart(2,'0')}).join('');
function toHsv(c){const[r,g,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255),M=Math.max(r,g,b),d=M-Math.min(r,g,b);return[d?((M===r?(g-b)/d:M===g?(b-r)/d+2:(r-g)/d+4)*60+360)%360:0,M?d/M:0,M]}
function drawWheel(){const c=$('wheel'),g=c.getContext('2d'),R=110;if(!c.dataset.done){c.dataset.done=1;const I=g.createImageData(220,220);for(let y=0;y<220;y++)for(let x=0;x<220;x++){const X=x-R+.5,Y=y-R+.5,r=Math.hypot(X,Y),h=toHex([(Math.atan2(Y,X)*180/Math.PI+360)%360,Math.min(1,r/(R-2)),1]),o=(y*220+x)*4;for(let i=0;i<3;i++)I.data[o+i]=parseInt(h.slice(1+i*2,3+i*2),16);I.data[o+3]=255*Math.max(0,Math.min(1,R-r))}g.putImageData(I,0,0)}
 const a=hsv[0]*Math.PI/180;$('wdot').style.left=50+48*hsv[1]*Math.cos(a)+'%';$('wdot').style.top=50+48*hsv[1]*Math.sin(a)+'%';$('wdot').style.background=$('wnow').style.background=toHex(hsv);$('wval').value=Math.round(hsv[2]*100)}
function setHsv(h){hsv=h;inkC=toHex(hsv);if(tool==='rub'||tool==='face'){tool='pen';drawTools()}else{for(const b of $('dinks').querySelectorAll('[data-ink]')){const on=b.dataset.ink===inkC;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}drawWheel()}}
let spin=false;const onWheel=e=>{const r=$('wheel').getBoundingClientRect(),X=(e.clientX-r.left)/r.width-.5,Y=(e.clientY-r.top)/r.height-.5;setHsv([(Math.atan2(Y,X)*180/Math.PI+360)%360,Math.min(1,Math.hypot(X,Y)/.48),Math.max(.15,hsv[2])])};
$('wheel').onpointerdown=e=>{e.preventDefault();$('wheel').setPointerCapture(e.pointerId);spin=true;onWheel(e)};$('wheel').onpointermove=e=>{if(spin)onWheel(e)};$('wheel').onpointerup=$('wheel').onpointercancel=()=>{spin=false};
$('wheel').onkeydown=e=>{const k={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[e.key];if(k){e.preventDefault();setHsv([(hsv[0]+k[0]+360)%360,Math.max(0,Math.min(1,hsv[1]+k[1])),hsv[2]])}};
$('wval').oninput=e=>setHsv([hsv[0],hsv[1],e.target.value/100]);
// A mixed color joins the row once it's used. The newest five stay.
function keepInk(){if(tool==='rub'||tool==='face'||INKS.some(x=>x[1]===inkC)||S.inks?.includes(inkC))return;S.inks=[inkC,...(S.inks||[])].slice(0,5);save();drawTools()}
const snapInk=()=>{dr.undo.push({px:ctx().getImageData(0,0,DW,DH),face:{...dr.face}});if(dr.undo.length>20)dr.undo.shift();dr.changed=true;$('dorig').hidden=false;$('dundo').disabled=false};
// Save whatever was drawn. Runs when switching guys and when closing, so a drawing can't be lost by leaving.
function keepDraw(){if(!dr?.changed)return;const id=dr.id,c=toCv($('ink'));looks[id]={cv:c,face:{...dr.face}};dr.changed=false;stay();
 store('readwrite',s=>s.put({url:c.toDataURL('image/png'),face:looks[id].face},'art:'+id)).catch(()=>talk('This browser would not save the drawing, so it will be gone after a reload.'));drawStage();drawMine();drawFxStage()}
// Fill an area. Edges are softened, so the color also goes in underneath the first pixels of the outline.
function flood(X,Y){const g=ctx(),I=g.getImageData(0,0,DW,DH),D=I.data,seen=new Uint8Array(DW*DH),s=Y*DW+X,o=s*4,A=[D[o],D[o+1],D[o+2],D[o+3]],C=[1,3,5].map(i=>parseInt(inkC.slice(i,i+2),16));
 const same=k=>{k*=4;const a=D[k+3];return Math.abs(a-A[3])<90&&(a<40&&A[3]<40||Math.abs(D[k]-A[0])+Math.abs(D[k+1]-A[1])+Math.abs(D[k+2]-A[2])<90)};
 const st=[s],hit=[],rim=[];seen[s]=1;while(st.length){const k=st.pop(),x=k%DW;hit.push(k);for(const m of[x?k-1:-1,x<DW-1?k+1:-1,k-DW,k+DW])if(m>=0&&m<DW*DH&&!seen[m]){seen[m]=1;same(m)?st.push(m):rim.push(m)}}
 for(const k of hit){for(let i=0;i<3;i++)D[k*4+i]=C[i];D[k*4+3]=255}
 for(const k of rim){const a=D[k*4+3]/255;for(let i=0;i<3;i++)D[k*4+i]=D[k*4+i]*a+C[i]*(1-a);D[k*4+3]=255}
 g.putImageData(I,0,0)}
const inkAt=e=>{const r=$('ink').getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*DW,y:(e.clientY-r.top)/r.height*DH}};
function stroke(a,b){const g=ctx();g.globalCompositeOperation=tool==='rub'?'destination-out':'source-over';g.strokeStyle=inkC;g.lineWidth=nib;g.lineCap='round';g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x+.01,b.y);g.stroke();g.globalCompositeOperation='source-over'}
const putFace=p=>{dr.face={on:true,x:Math.round(Math.max(15,Math.min(85,p.x/4))),y:Math.round(Math.max(12,Math.min(100,p.y/4)))};drawFaceUI()};
$('ink').onpointerdown=e=>{if(e.button||line||!dr)return;e.preventDefault();const p=inkAt(e);snapInk();keepInk();if(tool==='fill'){flood(Math.max(0,Math.min(DW-1,Math.floor(p.x))),Math.max(0,Math.min(DH-1,Math.floor(p.y))));return}
 $('ink').setPointerCapture(e.pointerId);line={id:e.pointerId,p};if(tool==='face')putFace(p);else stroke(p,p)};
$('ink').onpointermove=e=>{if(line?.id!==e.pointerId)return;const L=e.getCoalescedEvents?.()||[];for(const m of L.length?L:[e]){const p=inkAt(m);if(tool==='face')putFace(p);else stroke(line.p,p);line.p=p}};
$('ink').onpointerup=$('ink').onpointercancel=()=>{line=null};
// Your own beats keep their name on the beat. Built-in guys keep new names in S.names, and an empty box brings the old one back.
for(const f of FIGS)f.was=f.name;
const useNames=()=>{for(const f of FIGS)f.name=typeof S.names?.[f.id]==='string'&&S.names[f.id]||f.was};
function rename(id,t){const f=fig(id);t=t.trim().slice(0,18);if(f.was){S.names={...S.names};if(t&&t!==f.was)S.names[id]=t;else delete S.names[id];useNames()}else f.name=t||'Untitled';save();
 const b=$('dwho').querySelector('[data-who="'+id+'"] b');if(b)b.textContent=f.name;drawStage();drawMine();drawGrid();drawFxStage()}
$('dname').oninput=e=>{if(dr)rename(dr.id,e.target.value)};$('dname').onblur=()=>{if(dr)$('dname').value=fig(dr.id).name};$('dname').onkeydown=e=>{if(e.key==='Enter')$('dname').blur()};
$('dtools').onclick=e=>{const b=e.target.closest('[data-tool]');if(b){tool=b.dataset.tool;drawTools()}};
$('dinks').onclick=e=>{if(e.target.closest('[data-wheel]')){wheelOn=!wheelOn;if(wheelOn)hsv=toHsv(inkC);return drawTools()}const b=e.target.closest('[data-ink]');if(b){inkC=b.dataset.ink;hsv=toHsv(inkC);if(tool==='rub'||tool==='face')tool='pen';drawTools()}};
$('dnibs').onclick=e=>{const b=e.target.closest('[data-nib]');if(b){nib=+b.dataset.nib;drawTools()}};
$('dwho').onclick=e=>{const b=e.target.closest('[data-who]');if(b&&b.dataset.who!==dr.id)pickDraw(b.dataset.who)};
$('dundo').onclick=()=>{const u=dr.undo.pop();if(!u)return;ctx().putImageData(u.px,0,0);dr.face=u.face;dr.changed=true;drawFaceUI()};
$('dblank').onclick=()=>{snapInk();ctx().clearRect(0,0,DW,DH);drawFaceUI()};
$('dhide').onclick=()=>{snapInk();dr.face.on=!dr.face.on;drawFaceUI()};
$('dcopy').onchange=e=>{const q=looks[e.target.value];if(q){snapInk();const g=ctx();g.clearRect(0,0,DW,DH);g.drawImage(q.cv,0,0);dr.face={...q.face};drawFaceUI()}e.target.value=''};
let sureD=0;$('dorig').onclick=()=>{if(Date.now()-sureD>3000){sureD=Date.now();$('dorig').textContent='Tap again to erase the drawing';setTimeout(()=>$('dorig').textContent='Original look',3000);return}
 sureD=0;$('dorig').textContent='Original look';const id=dr.id;delete looks[id];dr.changed=false;store('readwrite',s=>s.delete('art:'+id)).catch(()=>{});drawStage();drawMine();drawFxStage();pickDraw(id)};
$('ddone').onclick=()=>{keepDraw();$('draw').close()};$('draw').onclose=()=>{line=null;keepDraw();dr=null};
// ---------- save files: one file with every beat, sample, drawing, name and setting ----------
const FILEV=1,own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),stay=()=>{try{navigator.storage?.persist?.().catch(()=>{})}catch{}};
function wav(b){const C=Math.min(2,b.numberOfChannels),N=b.length,o=new DataView(new ArrayBuffer(44+N*C*2)),w=(p,s)=>[...s].forEach((c,i)=>o.setUint8(p+i,c.charCodeAt(0)));
 w(0,'RIFF');o.setUint32(4,36+N*C*2,true);w(8,'WAVEfmt ');o.setUint32(16,16,true);o.setUint16(20,1,true);o.setUint16(22,C,true);o.setUint32(24,b.sampleRate,true);o.setUint32(28,b.sampleRate*C*2,true);o.setUint16(32,C*2,true);o.setUint16(34,16,true);w(36,'data');o.setUint32(40,N*C*2,true);
 for(let c=0;c<C;c++){const D=b.getChannelData(c);for(let i=0;i<N;i++)o.setInt16(44+(i*C+c)*2,Math.max(-1,Math.min(1,D[i]))*32767,true)}return o.buffer}
const canRead=async data=>{try{return await unpackSound(new (self.OfflineAudioContext||self.webkitOfflineAudioContext)(1,1,44100),data.slice(0))}catch{return null}};
// Some browsers record in a format other devices can't read, so those recordings are saved as WAV
async function portable(data){const h=[...new Uint8Array(data.slice(0,4))].join();if(h!=='26,69,223,163'&&h!=='79,103,103,83')return data;const b=await canRead(data);return b?wav(b):data}
async function pack(){await looksReady;const sounds={},art={};let lost=0;
 for(const f of[...S.beats.filter(b=>b.kind==='audio'),...S.samples]){let x=null;try{x=await store('readonly',s=>s.get(f.id))}catch{}if(!x&&bufs[f.id])x=wav(bufs[f.id].b);if(x)sounds[f.id]=x;else lost++}
 for(const id in looks)if(fig(id))art[id]={url:looks[id].cv.toDataURL('image/png'),face:{...looks[id].face}};
 return{state:JSON.parse(JSON.stringify(S)),sounds,art,lost}}
const to64=data=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(f.result.slice(f.result.indexOf(',')+1));f.onerror=()=>j(f.error);f.readAsDataURL(new Blob([data]))});
const from64=t=>{const s=atob(t),x=new Uint8Array(s.length);for(let i=0;i<s.length;i++)x[i]=s.charCodeAt(i);return x.buffer};
// A file can come from anywhere, so only known things with sensible values are let in
function clean(o){if(!o||!Array.isArray(o.beats)||!Array.isArray(o.stage))return null;
 const num=(v,lo,hi,def)=>typeof v==='number'&&isFinite(v)?Math.max(lo,Math.min(hi,v)):def,int=(...a)=>Math.round(num(...a)),str=(v,n,def)=>typeof v==='string'&&v.trim()?v.slice(0,n):def,list=v=>Array.isArray(v)?v:[],obj=v=>v&&typeof v==='object'?v:{},one=(v,a,def)=>a.includes(v)?v:def;
 const uniq=()=>{const seen=new Set();return x=>!seen.has(x)&&!!seen.add(x)},taken=x=>own(SY,x)||FIGS.some(f=>f.id===x),n1=uniq(),n2=uniq(),n3=uniq();
 const samples=list(o.samples).filter(m=>m&&/^m[0-9a-z]{1,30}$/.test(m.id)&&!taken(m.id)&&n1(m.id)).map(m=>{const a=num(m.a,0,.99,0);return{id:m.id,name:str(m.name,14,'Sample'),a,b:Math.max(a+.01,num(m.b,0,1,1)),p:int(m.p,-12,12,0),g:num(m.g,0,4,1),rev:!!m.rev}}),isS=x=>samples.some(m=>m.id===x);
 const beats=list(o.beats).filter(b=>b&&/^b[0-9a-z]{1,30}$/.test(b.id)&&!taken(b.id)&&['drum','tune','arp','audio'].includes(b.kind)&&n2(b.id)).map(b=>{const r={id:b.id,name:str(b.name,18,'Untitled'),kind:b.kind,look:int(b.look,0,9999,1)};
  if(b.kind==='audio'){r.bars=one(b.bars,[1,2,4,8],1);return r}
  if(b.kind==='drum'){const s=[...new Set(list(b.smp).filter(isS))];if(s.length)r.smp=s}else r.inst=own(INST,b.inst)||isS(b.inst)?b.inst:'pluck';if(b.fol)r.fol=1;
  const okRow=k=>b.kind==='tune'?/^[0-7]$/.test(k):DR.some(d=>d[0]===k)||!!r.smp?.includes(k);
  r.pats=[0,1,2,3].map(i=>{const p=obj(list(b.pats)[i]);if(b.kind==='arp')return{p:own(APAT,p.p)?p.p:'up',s:own(ARH,p.s)?p.s:'e',o:int(p.o,1,3,1),g:num(p.g,.1,4,1.4)};return Object.fromEntries(Object.entries(p).filter(([k,v])=>okRow(k)&&/^[xo.]{16}$/.test(v)))});return r});
 const known=x=>FIGS.some(f=>f.id===x)||beats.some(b=>b.id===x),stage=o.stage.slice(0,SOLO).map(s=>s&&known(s.id)&&n3(s.id)?{id:s.id,v:int(s.v,0,3,0),g:num(s.g,VMIN,1,VOL0)}:null);
 const fx={},names={};for(const[k,v]of Object.entries(obj(o.fx)))if(known(k)&&v){fx[k]={};for(const x in FX0)fx[k][x]=num(v[x],x==='pan'?-100:0,100,FX0[x])}
 for(const f of FIGS)if(str(obj(o.names)[f.id],18,''))names[f.id]=str(o.names[f.id],18,'');
 return{bpm:int(o.bpm,60,180,100),key:int(o.key,0,11,9),swing:num(o.swing,0,60,0),vol:num(o.vol,0,100,80),q:own(QS,o.q)?o.q:'bar',stage,beats,cur:beats.some(b=>b.id===o.cur)?o.cur:beats[0]?.id||null,mv:int(o.mv,0,3,0),samples,prog:own(PROG,o.prog)?o.prog:'pop',own:['III','VI','VII','III'].map((x,i)=>typeof list(o.own)[i]==='string'&&own(DG,o.own[i])?o.own[i]:x),rich:o.rich===0?0:1,pump:num(o.pump,0,100,25),cap:one(o.cap,[0,4,6,8,12],0),fx,found:CREWS.map(c=>c.id).filter(x=>list(o.found).includes(x)),inks:list(o.inks).filter(isHex).slice(0,5),names,song:str(o.song,24,'My song')}}
const many=(k,w)=>k+' '+w+(k===1?'':'s'),whatsIn=p=>[many(p.state.beats.length,'beat'),many(p.state.samples.length,'sample'),many(Object.keys(p.art).length,'drawing')].join(', ');
const fsay=t=>{$('fsay').textContent=t},day=t=>new Date(t).toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'}),SAVED=KEY+'saved';
let coming=null,noCopy=false;
function drawFiles(){let t;try{t=+localStorage.getItem(SAVED)}catch{}$('flast').textContent=t?'Last saved to a file on '+day(t)+'.':'Not saved to a file yet.';$('fask').hidden=!coming;$('fmain').hidden=!!coming}
$('tabSave').onclick=async()=>{coming=null;noCopy=false;fsay('');$('fname').value=S.song||'My song';drawFiles();$('files').showModal();$('fback').hidden=true;try{$('fback').hidden=!await store('readonly',s=>s.get('backup'))}catch{}};
$('fname').oninput=e=>{S.song=e.target.value.trim()||'My song';save()};
$('fsave').onclick=async()=>{$('fsave').disabled=true;fsay('Packing everything up…');try{stay();const p=await pack(),sounds={};for(const id in p.sounds)sounds[id]=await to64(await portable(p.sounds[id]));
  const now=new Date(),iso=[now.getFullYear(),now.getMonth()+1,now.getDate()].map(x=>String(x).padStart(2,'0')).join('-'),a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'beatslab',version:FILEV,saved:now.toISOString(),state:p.state,sounds,art:p.art})],{type:'application/json'}));a.download=((S.song||'My song').replace(/[\\/:*?"<>|\x00-\x1f]/g,'').replace(/^\.+/,'').trim()||'My song')+' '+iso+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  try{localStorage.setItem(SAVED,Date.now())}catch{}drawFiles();fsay('Your file has '+whatsIn(p)+'. Look for "'+a.download+'" in your downloads.'+(p.lost?' '+many(p.lost,'sound')+' could not be found in this browser, so '+(p.lost===1?'it is':'they are')+' missing from the file.':''))}
 catch{fsay('That did not work, and nothing was saved. Try again.')}$('fsave').disabled=false};
$('fopen').onclick=()=>$('ffile').click();
async function unpack(text){const o=JSON.parse(text);if(o?.app!=='beatslab')throw 0;if(!(o.version<=FILEV))throw'new';const state=clean(o.state);if(!state)throw 0;
 const sounds={},art={};let bad=0;for(const f of[...state.beats.filter(b=>b.kind==='audio'),...state.samples]){let x=null;try{if(typeof o.sounds?.[f.id]==='string')x=from64(o.sounds[f.id])}catch{}if(x)sounds[f.id]=x;if(!x||!await canRead(x))bad++}
 for(const f of[...FIGS,...state.beats]){const q=o.art&&own(o.art,f.id)&&o.art[f.id];if(q&&isPng(q.url))art[f.id]={url:q.url,face:{on:!!q.face?.on,x:+q.face?.x||50,y:+q.face?.y||48}}}
 return{state,sounds,art,bad,saved:Date.parse(o.saved)||0}}
$('ffile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;fsay('Reading '+f.name+'…');
 try{coming=await unpack(await f.text());noCopy=false;$('fwhat').textContent='"'+coming.state.song+'"'+(coming.saved?' from '+day(coming.saved):'')+' has '+whatsIn(coming)+'.';fsay(coming.bad?many(coming.bad,'sound')+' in this file will not play on this device.':'')}
 catch(x){coming=null;fsay(x==='new'?'That file was made by a newer Beats Lab. Reload this page and try again.':'That is not a Beats Lab file. Nothing was changed.')}drawFiles()};
$('fno').onclick=()=>{coming=null;fsay('Nothing was changed.');drawFiles()};
// Swap in everything at once. If any part fails, what was here stays. The old music is kept as a copy to go back to.
async function swapIn(p,back){let old=null;if(back){old=await pack();delete old.lost}
 const was=localStorage.getItem(KEY);localStorage.setItem(KEY,JSON.stringify(p.state));
 try{const db=await idb();await new Promise((r,j)=>{const t=db.transaction('s','readwrite'),s=t.objectStore('s');t.oncomplete=r;t.onerror=t.onabort=()=>j(t.error);s.clear();for(const id in p.sounds)s.put(p.sounds[id],id);for(const id in p.art)s.put(p.art[id],'art:'+id);if(old)s.put(old,'backup')})}
 catch(x){if(was===null)localStorage.removeItem(KEY);else localStorage.setItem(KEY,was);throw x}
 stop();S=p.state;try{sessionStorage.setItem(KEY,'"'+(p.state.song||'My song')+'" is open. Press play!')}catch{}location.reload()}
$('fyes').onclick=async()=>{$('fyes').disabled=true;fsay('Opening…');try{await swapIn(coming,!noCopy)}catch{fsay(noCopy?'This browser has no room for that file. Nothing was changed.':'There is no room to keep a copy of the music you have now. Nothing was changed. Save it to a file first, or tap Open it again to go ahead without a copy.');noCopy=true}$('fyes').disabled=false};
$('fback').onclick=async()=>{fsay('Going back…');try{await swapIn(await store('readonly',s=>s.get('backup')),true)}catch{fsay('That did not work. Nothing was changed.')}};
$('fdone').onclick=()=>$('files').close();
// These handle fingers themselves. Without this, a quick flick makes the browser ignore the next tap somewhere else.
for(const i of['ink','wheel','drop','board'])$(i).addEventListener('touchstart',e=>{if(e.cancelable&&(i!=='board'||e.target.closest('.pad.full')))e.preventDefault()},{passive:false});
// ---------- iPad and iPhone sound ----------
// Safari only starts sound when a finger lifts, and before iPadOS 17 silent mode mutes this kind of sound.
// A silent track playing alongside makes Safari treat the page like a music player, which silent mode leaves alone.
const oldApple=!navigator.audioSession&&(/iP(ad|hone|od)/.test(navigator.userAgent)||/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1);
let hum=null,micOn=false;
function unlock(){if(!ac||document.hidden)return;if(ac.state!=='running'){const p=ac.resume();if(p&&p.catch)p.catch(()=>{})}
 if(!oldApple||micOn)return;if(!hum){hum=document.createElement('audio');hum.loop=true;hum.setAttribute('playsinline','');hum.setAttribute('x-webkit-airplay','deny');hum.src=URL.createObjectURL(new Blob([wav({numberOfChannels:1,length:22050,sampleRate:44100,getChannelData:()=>new Float32Array(22050)})],{type:'audio/wav'}))}
 if(hum.paused){const p=hum.play();if(p&&p.catch)p.catch(()=>{})}}
for(const t of['touchend','click','keydown'])addEventListener(t,unlock);
// The stage redraws under the finger, and a removed button's touchend never reaches the page, so listen on the button itself too
addEventListener('touchstart',e=>e.target.addEventListener('touchend',unlock,{once:true}),{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&hum)hum.pause()});
// ---------- views ----------
function view(){const b=location.hash==='#beats';$('stageView').hidden=b;$('beatsView').hidden=!b;$('tabStage').classList.toggle('on',!b);$('tabBeats').classList.toggle('on',b);if(!b){recOn=false;if(solo)setSolo(false)}drawMine();drawGrid();drawFxStage()}
$('tabStage').onclick=()=>{location.hash='stage'};$('tabBeats').onclick=()=>{location.hash='beats'};addEventListener('hashchange',view);
function boot(){let o;try{o=JSON.parse(localStorage.getItem(KEY))}catch{}
 if(o&&Array.isArray(o.beats)&&Array.isArray(o.stage)){if(!o.prog){o.prog='dream';o.pump=0}S={...S,...o};if(!PROG[S.prog])S.prog='pop';S.stage=S.stage.map(s=>s&&fig(s.id)?s:null);if(S.cur&&!cur())S.cur=S.beats[0]?.id||null}
 useNames();
 $('key').value=S.key;$('swing').value=S.swing;$('rich').value=S.rich;$('pump').value=S.pump;$('cap').value=S.cap;drawChords();$('vol').value=S.vol;$('bpm').textContent=S.bpm;drawQ();drawPlay();crewNow=crewsOn().map(c=>c.id);drawFound();drawStage();view()}
boot();const looksReady=loadLooks();
try{const t=sessionStorage.getItem(KEY);if(t){sessionStorage.removeItem(KEY);talk(t);$('tip').textContent=t}}catch{}
})();
