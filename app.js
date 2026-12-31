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
const chordAt=(k,c=cyc)=>{const p=degs();return mkChord(p[Math.floor(k/c)%p.length])};
// ---------- time signatures. A step is a quarter of a beat. 6/8 is two bars of two rolling beats, so everybody shuffles. ----------
const SIGS={'4/4':['4/4, most songs',16],'3/4':['3/4, waltz',12],'6/8':['6/8, rolling',16],'5/4':['5/4, tricky',20],'7/8':['7/8, extra tricky',14]};
const DIVS={4:'Straight',3:'Triplets',6:'Fast triplets',8:'Extra fast'},SHUF=[0,1/3,2/3,1/3];
let sig='4/4',cyc=16,org=0; // what is playing now, and the step its first bar began on. S.sig is what was picked.
const cycP=()=>SIGS[S.sig][1],src=i=>i<16?i:i-4; // a fifth beat repeats the fourth
const cells=dv=>Math.ceil(cycP()*dv/4),divOf=(b,v)=>b.div?.[v]||4;
// The squares that begin during step i, for a grid with dv squares per beat
const cellsIn=(dv,i)=>{const a=[];for(let c=Math.ceil(i*dv/4);c*4<(i+1)*dv;c++)a.push(c);return a};
// A made-for-4/4 pattern, cut or stretched to the picked time signature
const refit=p=>Object.fromEntries(Object.entries(p).map(([k,v])=>[k,Array.from({length:cycP()},(_,i)=>v[src(i)]||'.').join('')]));
let chord;
const snap=m=>{for(const x of[0,-1,1,-2,2,-3,3])if(chord.t.some(c=>(m+x-c)%12===0))return m+x;return m};
// ---------- arpeggios ----------
const APAT={up:'Up',down:'Down',updown:'Up and down',bounce:'Bounce',inout:'Outside in',hop:'Octave hop',rand:'Random',strum:'Strum',all:'All together'};
const ARH={q:['Slow',[0,4,8,12]],e:['Steady',[0,2,4,6,8,10,12,14]],s:['Fast',[...Array(16).keys()]],g:['Gallop',[0,2,3,4,6,7,8,10,11,12,14,15]],b:['Bouncy',[0,3,6,8,11,14]],o:['Off beat',[2,6,10,14]],r:['Radio',[0,3,6,10,12]],t:['Triplets',[...Array(12).keys()].map(x=>x*4/3),1],f:['Fast triplets',[...Array(24).keys()].map(x=>x*2/3),1],p:['Galloping triplets',[0,2,3,5,6,8,9,11].map(x=>x*4/3),1]};
const hitsM={},hitsOf=(s,c)=>hitsM[s+c]||(hitsM[s+c]=[...ARH[s][1].filter(x=>x<c-.01),...(c>16?ARH[s][1].filter(x=>x>=12).map(x=>x+4):[])]);
const rnd=x=>{const y=Math.sin(x*127.1+11.7)*43758.5;return y-Math.floor(y)};
function arpNotes(p,i,N,hit,c){
 const base=S.rich?[...chord.t,chord.seven]:chord.t,T=[];for(let o=0;o<p.o;o++)for(const x of base)T.push(x+12*o);T.push(chord.r+12*p.o);
 const L=T.length,u=i%(2*L-2),len=((hit[i+1]??c)-hit[i])*p.g,w=x=>[x];let x;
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
const DR=[['k','Kick'],['s','Snare'],['c','Clap'],['h','Hat'],['o','Open hat'],['a','Shaker'],['b','Block'],['t','Mid tom']];
// The other toms, high to low. The middle one is the original.
const TM=[['T','Tiny tom'],['H','High tom'],['L','Low tom'],['F','Floor tom']],RIM=['R','Rim shot'],CY=['Y','Cymbal'];
// Extra drums live on the pads. They get a row in a beat only when it uses them.
const DX=[['B','Boom'],['C','Crash'],['W','Cowbell'],['Z','Zap']];
const TU=[15,12,10,7,5,3,0,-5],KEYS=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const INST={pluck:'Pluck',lead:'Lead',bell:'Bell',keys:'Warm keys',mar:'Marimba',org:'Organ',str:'Strings',chip:'Video game',sup:'Big synth',stab:'Stabs',pad:'Soft pad',rub:'Bouncy bass',sub:'Deep bass'},OCT={pluck:12,lead:12,bell:24,keys:0,mar:12,org:0,str:12,chip:12,sup:0,stab:0,pad:0,rub:-12,sub:-24};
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
 beats:[{id:'b1',name:'My beat',kind:'drum',look:1,pats:[{...PRE['Boom bap']},{...PRE.Trap},{},{}]}],cur:'b1',mv:0,samples:[],prog:'pop',own:['III','VI','VII','III'],rich:1,pump:25,cap:0,twins:[],fx:{},found:[],inks:[],names:{},song:'My song',sig:'4/4',insts:{},pads:{mode:'drum',inst:'pluck',safe:0,rep:'',div:4,scr:'wahh'}};
const getFx=id=>({...FX0,...(S.fx[id]||DEF[id])});
const KEY='beatslab1';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
// Copies of the built-in guys. S.twins keeps who each one copies, and twins holds the full figures.
let twins=[];
const fig=id=>FIGS.find(f=>f.id===id)||twins.find(f=>f.id===id)||S.beats.find(f=>f.id===id);
const everyone=()=>[...S.beats,...FIGS.flatMap(f=>[f,...twins.filter(t=>t.of===f.id)])];
const cur=()=>S.beats.find(b=>b.id===S.cur);
const instOk=x=>own(INST,x)||!!smpl(x),instOf=f=>{const x=S.insts[f.id];return x&&instOk(x)?x:f.inst},octOf=(f,i)=>i!==f.inst||f.oct==null?OCT[i]||0:f.oct;
// Tune rows are 0 to 7, or n and a distance from the key note for notes that came from the pads
const semi=r=>r[0]==='n'?+r.slice(1):TU[+r];
// ---------- sound files, kept in this browser ----------
const bufs={};
const idb=()=>new Promise((r,j)=>{const q=indexedDB.open(KEY,1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
const store=async(mode,f)=>{const d=await idb();return new Promise((r,j)=>{const q=f(d.transaction('s',mode).objectStore('s'));q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)})};
// Older iPads only answer through callbacks
const unpackSound=(c,data)=>new Promise((r,j)=>{const p=c.decodeAudioData(data,r,j);if(p&&p.catch)p.catch(j)});
async function decode(id,data){const b=await unpackSound(ac,data);const r=ac.createBuffer(b.numberOfChannels,b.length,b.sampleRate);for(let c=0;c<b.numberOfChannels;c++)r.copyToChannel(b.getChannelData(c).slice().reverse(),c);bufs[id]={b,r};return b}
const smpl=id=>S.samples.find(m=>m.id===id);
// Each of a loop's four sounds can have its own recording. Sound 1 is kept under his id, the others under id_1 to id_3.
// A sound without one is a trick made from sound 1.
const own1=(f,v)=>v&&f.more?.[v]||null,slot=(f,v)=>own1(f,v)||f,takeId=(id,v)=>v?id+'_'+v:id,takesOf=f=>f.kind==='audio'?[f.id,...Object.keys(f.more||{}).map(v=>takeId(f.id,+v))]:[],soundIds=q=>[...[].concat(...q.beats.map(takesOf)),...q.samples.map(m=>m.id)];
async function loadSounds(){for(const id of soundIds(S))if(!bufs[id])try{const d=await store('readonly',s=>s.get(id));if(d)await decode(id,d)}catch{}cookLoops();for(const m of S.samples)if(wants(m))cook(m.id)}
// ---------- audio engine ----------
let duckB,ac,master,hp,lpM,gate,boomG,dry,thr,dl,stageB,soloB,noise,ir,stut=false,timer=null,n=0,next=0,vis=[],shown=-1,ahead=.12;
const SOLO=64,voices=Array(65).fill(null),pend=Array(65).fill(null);let solo=false,recOn=false;
const d=()=>15/S.bpm;
// Older Safari re-reads every volume change ever asked for, so lasting controls keep only the newest one
const GL=new Map();
function glide(p,v,tau=.03,now){const t=ac.currentTime,g=GL.get(p);if(g&&g.v===v)return;if(now){p.value=v;GL.set(p,{f:v,v,t,tau});return}
 const f=g?g.v+(g.f-g.v)*Math.exp(-Math.max(0,t-g.t)/g.tau):p.value;p.cancelScheduledValues(0);p.setValueAtTime(f,t);p.setTargetAtTime(v,t,tau);GL.set(p,{f,v,t,tau})}
// Unplug a note's parts as soon as it ends. Left connected, they pile up and older iPads slow down.
const tidy=(o,...l)=>{o.onended=()=>{o.disconnect();for(const x of l)x.disconnect()}};
function audio(){
 if(!ac){try{navigator.audioSession.type='playback'}catch{}
  ac=oldApple?new (self.AudioContext||self.webkitAudioContext)({latencyHint:'balanced'}):new (self.AudioContext||self.webkitAudioContext)();if(oldApple)ahead=.2;
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;
  const lim=ac.createDynamicsCompressor();lim.threshold.value=-6;lim.ratio.value=20;lim.attack.value=.002;lim.release.value=.1;
  hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=20;lpM=ac.createBiquadFilter();lpM.type='lowpass';lpM.frequency.value=20000;
  dry=ac.createGain();thr=ac.createGain();thr.gain.value=0;dl=ac.createDelay(2);dl.delayTime.value=d()*3;const fb=ac.createGain();fb.gain.value=.6;
  master=ac.createGain();master.gain.value=S.vol/100;hp.connect(lpM);gate=ac.createGain();boomG=ac.createGain();boomG.connect(comp);lpM.connect(gate);gate.connect(dry);dry.connect(comp);gate.connect(thr);thr.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(comp);comp.connect(lim);
  // Last stop: rounds off peaks so a huge moment, like the drop, never distorts
  const pre=ac.createGain(),soft=ac.createWaveShaper(),sc=new Float32Array(4097);pre.gain.value=1/3;for(let i=0;i<4097;i++){const x=(i/2048-1)*3,y=Math.abs(x);sc[i]=Math.sign(x)*(y<.7?y:.7+.27*Math.tanh((y-.7)/.27))}soft.curve=sc;lim.connect(pre);pre.connect(soft);soft.connect(master);master.connect(ac.destination);
  const R=ac.sampleRate,T=Math.floor(R*(oldApple?1.2:2));ir=ac.createBuffer(2,T,R);for(let c=0;c<2;c++){const x=ir.getChannelData(c);let y=0;for(let i=0;i<T;i++){const z=i/T;y+=((Math.random()*2-1)-y)*(.75-.6*z);x[i]=y*(1-z)**3.2}}
  stageB=bus();
  // The pump's shape is a little sound played into the volume control
  const pl=Math.floor(R*.6);duckB=ac.createBuffer(1,pl,R);{const y=duckB.getChannelData(0);for(let i=0;i<pl;i++){const s=i/R;y[i]=s<.07?1-Math.exp(-s/.006):Math.exp(-(s-.07)/.09)}}
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const x=noise.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;
  loadSounds()}
 if(ac.state!=='running')ac.resume();
}
// Each bus has its own echo and room, so soloing silences the other one's tails too
function bus(){const out=ac.createGain(),duck=ac.createGain(),echo=ac.createDelay(2),fb=ac.createGain(),lp=ac.createBiquadFilter(),room=ac.createConvolver();
 out.connect(hp);duck.connect(out);echo.delayTime.value=d()*3;fb.gain.value=.42;lp.type='lowpass';lp.frequency.value=3200;echo.connect(lp);lp.connect(fb);fb.connect(echo);lp.connect(duck);room.buffer=ir;room.connect(duck);return{out,duck,echo,room}}
const soloBus=()=>soloB||(soloB=bus()); // made only when needed, since each room effect is hard work for a tablet
function pumpAt(t){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=duckB;g.gain.value=-S.pump/115;s.connect(g);g.connect(stageB.duck.gain);if(soloB)g.connect(soloB.duck.gain);s.start(t);tidy(s,g)}
// One effects chain per figure and bus: crunch, then tone and wobble, then left or right, then sends
const chains={},isDrum=id=>{const f=fig(id);return id==='pads'||!!f&&(!!f.drum||f.kind==='drum')};
function chain(id,solo){const key=id+(solo?'*':'');if(chains[key])return chains[key];const b=solo?soloBus():stageB,c=chains[key]={id,b,solo,vg:ac.createGain(),near:ac.createGain(),in:ac.createGain(),sh:ac.createWaveShaper(),lp:ac.createBiquadFilter(),pan:ac.createStereoPanner?ac.createStereoPanner():ac.createGain(),e:ac.createGain(),r:ac.createGain()};
 c.lp.type='lowpass';c.in.connect(c.sh);c.sh.connect(c.lp);c.lp.connect(c.pan);c.pan.connect(c.vg);c.vg.connect(c.near);c.near.connect(isDrum(id)?b.out:b.duck);c.vg.connect(c.e);c.vg.connect(c.r);c.e.connect(b.echo);c.r.connect(b.room);setFx(c,true);return c}
// Where a figure stands and how far he is twisted. p = left or right, z = 0 at the front to 1 at the back, g = volume.
const VOL0=.8,VMIN=.15;
const heavy=id=>{const f=fig(id);return id==='boomer'||f?.of==='boomer'||f?.kind==='drum'||f?.inst==='sub'||f?.inst==='rub'};
const depth=i=>{const r=Math.ceil(S.stage.length/4);return r>1?1-Math.floor(i/4)/(r-1):0};
function spotOf(id){const i=S.stage.findIndex(s=>s?.id===id);if(i<0)return null;const w=heavy(id)?.3:1;return{p:(i%4-1.5)/1.5*.7*w,z:depth(i)*(heavy(id)?.4:1),g:S.stage[i].g??VOL0}}
// Guys who left the stage a while ago get unplugged
function sweep(){const t=ac.currentTime;for(const k in chains){const c=chains[k];if(c.id==='pads'||voices.some(v=>v?.id===c.id)||(c.solo?!$('beatsView').hidden&&c.id===S.cur:S.stage.some(s=>s?.id===c.id))){c.idle=0;continue}
  if(!c.idle)c.idle=t;else if(t-c.idle>6)dropChain(k)}}
function dropChain(k){const c=chains[k];if(!c)return;delete chains[k];delete hvs[c.id];if(c.lfo)try{c.lfo.stop();c.lfo.disconnect();c.dep.disconnect()}catch{}for(const x of['in','sh','lp','pan','vg','near','e','r'])c[x].disconnect();for(const p of[c.vg.gain,c.near.gain,c.lp.frequency,c.e.gain,c.r.gain,c.pan.pan,c.dep?.gain])GL.delete(p)}
// The top of the twist is a real boost, so a guy can cut through a full stage
const loud=g=>g<=VOL0?(g/VOL0)**1.6:1+(g-VOL0)/(1-VOL0)*1.2;
function curve(a){const x=new Float32Array(1025),k=1+a*24;for(let i=0;i<1025;i++){const v=i/512-1;x[i]=Math.tanh(v*k)*(1-.62*a)}return x}
function setFx(c,now){const f=getFx(c.id),to=(p,v)=>glide(p,v,.03,now),w=f.wobble/100;
 const o=c.pl=!c.solo&&spotOf(c.id)||c.pl||{p:0,z:0,g:VOL0};to(c.vg.gain,loud(o.g)*(!c.solo&&spot&&spot!==c.id?.12:1));to(c.near.gain,1-.35*o.z);
 if(c.cr!==f.crunch){c.cr=f.crunch;c.sh.curve=f.crunch?curve(f.crunch/100):null}
 to(c.lp.frequency,Math.min(180*100**(f.tone/100),w?1700:18000)*(1-.5*o.z));if(c.q!==!!w)c.lp.Q.value=(c.q=!!w)?5:1;to(c.e.gain,f.echo/100*.7);to(c.r.gain,f.room/100*1.3+.5*o.z);if(c.pan.pan)to(c.pan.pan,Math.max(-1,Math.min(1,f.pan/100+o.p)));
 if(w&&!c.lfo){c.lfo=ac.createOscillator();c.dep=ac.createGain();c.dep.gain.value=0;c.lfo.frequency.value=S.bpm/30;c.lfo.connect(c.dep);c.dep.connect(c.lp.detune);c.lfo.start()}
 if(c.lfo)to(c.dep.gain,w*2600)}
function env(t,a,g,len,out){const e=ac.createGain();e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(g,t+a);e.gain.exponentialRampToValueAtTime(.0001,t+a+len);e.connect(out);return e}
function nz(t,type,f,g,len,out){const s=ac.createBufferSource(),q=ac.createBiquadFilter();s.buffer=noise;q.type=type;q.frequency.value=f;const e=env(t,.001,g,len,out);s.connect(q);q.connect(e);s.start(t,Math.random()*.4);s.stop(t+len+.05);tidy(s,q,e)}
function tone(t,type,f0,f1,sweep,g,len,out){const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+sweep);const e=env(t,.002,g,len,out);o.connect(e);o.start(t);o.stop(t+len+.05);tidy(o,e)}
const HIT={k:(t,v,o)=>{tone(t,'sine',160,46,.11,v,.32,o);tone(t,'triangle',420,90,.03,v*.35,.05,o)},
 s:(t,v,o)=>{nz(t,'highpass',1400,v*.5,.17,o);tone(t,'triangle',230,160,.06,v*.45,.11,o)},
 c:(t,v,o)=>{for(const x of[0,.012,.025])nz(t+x,'bandpass',1500,v*.6,x===.025?.16:.02,o)},
 h:(t,v,o)=>nz(t,'highpass',7500,v*.6,.05,o),o:(t,v,o)=>nz(t,'highpass',6500,v*.42,.24,o),
 a:(t,v,o)=>nz(t,'bandpass',6000,v*.7,.06,o),b:(t,v,o)=>tone(t,'square',900,820,.03,v*.3,.07,o),t:(t,v,o)=>tone(t,'sine',220,95,.16,v*.7,.26,o),
 // Rings for as long as it's told to, then someone grabs it
 Y:(t,v,o,len=.16)=>{const e=ac.createGain(),h=ac.createBiquadFilter(),s=ac.createBufferSource(),end=t+len;h.type='highpass';h.frequency.value=4200;h.connect(e);e.connect(o);
  e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v*.5,t+.003);e.gain.setTargetAtTime(0,t+.003,Math.max(.2,len*.6));e.gain.setTargetAtTime(0,end,.025);
  s.buffer=noise;s.loop=true;s.connect(h);s.start(t,Math.random()*.4);s.stop(end+.2);for(const f of[2093,3127,4421]){const q=ac.createOscillator(),k=ac.createGain();q.type='square';q.frequency.value=f;k.gain.value=.09;q.connect(k);k.connect(h);q.start(t);q.stop(end+.15);tidy(q,k)}tidy(s,h,e)},
 R:(t,v,o)=>{tone(t,'triangle',1750,1650,.01,v*.5,.035,o);tone(t,'square',520,480,.02,v*.22,.05,o);nz(t,'bandpass',3400,v*.7,.03,o)},
 T:(t,v,o)=>{tone(t,'sine',460,250,.1,v*.6,.16,o);tone(t,'triangle',920,500,.05,v*.12,.05,o)},H:(t,v,o)=>{tone(t,'sine',330,158,.13,v*.65,.21,o);tone(t,'triangle',660,316,.06,v*.12,.07,o)},
 L:(t,v,o)=>{tone(t,'sine',155,70,.19,v*.8,.34,o);tone(t,'triangle',310,140,.15,v*.16,.18,o)},F:(t,v,o)=>{tone(t,'sine',112,52,.24,v*.9,.5,o);tone(t,'triangle',224,104,.2,v*.22,.28,o)},
 B:(t,v,o)=>{tone(t,'sine',120,43,.25,v,1.1,o);tone(t,'triangle',240,86,.25,v*.3,.7,o)},C:(t,v,o)=>{nz(t,'highpass',5000,v*.45,1.3,o);nz(t,'bandpass',3200,v*.3,.5,o)},
 W:(t,v,o)=>{tone(t,'square',562,560,.02,v*.22,.22,o);tone(t,'square',845,842,.02,v*.22,.16,o)},Z:(t,v,o)=>{tone(t,'sawtooth',2600,90,.22,v*.3,.26,o);tone(t,'square',1300,60,.2,v*.15,.24,o)}};
const SY={sub:['sawtooth','square',2,750,1900,.66,1,0],rub:['square','triangle',1,600,2400,.36,.8,0],keys:['triangle','sine',2,1600,900,.17,2,.06],stab:['sawtooth','sawtooth',1.007,1200,2200,.24,1.4,.12],lead:['square','sawtooth',1.006,1500,1800,.26,1.1,.22],pluck:['triangle','square',1,900,3200,.24,1.6,.2],pad:['sawtooth','sawtooth',1.008,650,300,.12,1.25,.1],bell:['sine','sine',3.01,9000,0,.28,5,.25],mar:['sine','sine',3.93,7000,0,.32,1.7,0],org:['sine','triangle',2,5000,0,.17,1.2,0],str:['sawtooth','sawtooth',1.006,1700,300,.13,1.5,0],chip:['square','square',2,5000,0,.13,1,0],sup:['sawtooth','sawtooth',1.012,2000,2400,.24,1.3,0]};
// When very many notes ring at once, new ones ring shorter so the music keeps up
let ringing=0;
function syn(i,t,semi,len,oct,v,amp=1){const[w1,w2,r,cut,sw,g,rel,ec]=SY[i],f=440*2**((48+S.key+semi+oct-69)/12),L=Math.max(.1,len*d()*(ringing>(oldApple?22:90)?Math.min(rel,.8):rel)),q=ac.createBiquadFilter(),a=i==='pad'||i==='str'?Math.min(i==='pad'?.35:.12,L*.4):.006;
 q.type='lowpass';q.Q.value=i==='rub'?7:2;q.frequency.setValueAtTime(cut+sw,t);q.frequency.exponentialRampToValueAtTime(cut,t+Math.min(L,.25));
 const e=env(t,a,g*amp,L,v.g);q.connect(e);
 ringing+=2;[[w1,1,1],[w2,r,i==='bell'||i==='mar'?.3:i==='sub'?.5:.6]].forEach(([w,m,l],j)=>{const o=ac.createOscillator(),k=ac.createGain();o.type=w;o.frequency.value=f*m;k.gain.value=l;o.connect(k);k.connect(q);o.start(t);o.stop(t+a+L+.05);o.onended=()=>{ringing--;o.disconnect();k.disconnect();if(j){q.disconnect();e.disconnect()}}});
 if(ec){if(!v.send){v.send=ac.createGain();v.send.gain.value=ec;v.g.connect(v.send);v.send.connect(v.bus.echo)}}}
// Play a trimmed sample. Each new hit cuts the last one of the same sample.
function samp(id,t,vol,semi,v){const m=smpl(id),x=bufs[id];if(!m||!x)return;const w=wants(m);if(w&&!x.k)cook(id);const K=w&&x.k,b=K?m.rev?K.r:K.b:m.rev?x.r:x.b,ma=K?0:m.a,mb=K?1:m.b,o=ac.createBufferSource(),g=ac.createGain(),rate=2**((m.p+semi)/12),len=Math.max(.01,(mb-ma)*b.duration),L=len/rate,G=vol*m.g;
 o.buffer=b;o.playbackRate.value=rate;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(G,t+.002);g.gain.setValueAtTime(G,t+Math.max(.003,L-.008));g.gain.linearRampToValueAtTime(0,t+Math.max(.005,L));o.connect(g);g.connect(v.g);
 v.ch=v.ch||{};const q=v.ch[id];if(q&&q.t<t){q.g.gain.cancelScheduledValues(t);q.g.gain.setTargetAtTime(0,t,.004);try{q.o.stop(t+.03)}catch{}}
 v.ch[id]={o,g,t};o.start(t,(m.rev?1-mb:ma)*b.duration,len);tidy(o,g)}
function mk(slot,id,v,base,frac){const g=ac.createGain(),c=chain(id,slot===SOLO);g.connect(c.in);return{id,v,g,bus:c.b,base,frac,first:true}}
function end(v,t){if(!v)return;v.g.gain.setTargetAtTime(0,t,.012);if(v.src)try{v.src.stop(t+.1)}catch{}setTimeout(()=>{v.g.disconnect();v.send?.disconnect()},Math.max(0,t-ac.currentTime)*1000+1500)}
const dup={}; // a note just tapped in was already heard, so the first pass over its square skips it
const skipIt=(id,r,c,t)=>{const k=id+'|'+r+'|'+c;if(!dup[k])return false;if(dup[k]>t)return true;delete dup[k];return false};
function play1(i,t,m,len,oct,v,amp){SY[i]?syn(i,t,m,len,oct,v,amp):samp(i,t,.8*amp,m,v)}
// Cymbal squares side by side are one hit that rings across all of them
function ringOf(y,c,dv){let e=c;while(e<cells(dv)&&y[e]==='x')e++;return Math.max(1,e-c)*4/dv*d()}
function voiceStep(v,k,t){const f=fig(v.id);if(!f)return;
 if(f.kind==='audio'){if(take?.id===f.id)return;const o1=own1(f,v.v),q=o1||f,s0=bufs[o1?takeId(f.id,v.v):f.id],tr=o1?0:v.v;if(!s0)return;const s=(q.tune||isCut(q))&&s0.k||s0;const all=q.bars*cyc,L=tr===2?4:all;
  if(v.first||k%L===0){const b=tr===3?s.r:s.b,o=ac.createBufferSource();o.buffer=b;const D=b.duration,rt=D/(all*d());o.playbackRate.value=rt;o.loop=!!q.off;let x=o;if(tr===1){x=ac.createBiquadFilter();x.type='lowpass';x.frequency.value=500;o.connect(x)}x.connect(v.g);if(v.src)try{v.src.stop(t)}catch{}o.start(t,(((k%L)/all*D-(q.off||0)*rt)%D+D)%D);v.src=o;tidy(o,x)}
  if(k%4===0)bop(v.id,t);
  v.first=false;return}
 const raw=t,i=k%cyc,s=src(i),two=Math.floor(k/cyc)%2*16+s;
 if(sig==='6/8')t+=SHUF[i%4]*d();else if(i%2)t+=S.swing/100*d();
 const I=f.inst&&instOf(f),O=I&&octOf(f,I);
 if(f.kind==='arp'){const p=f.pats[v.v],H=hitsOf(p.s,cyc),tr=ARH[p.s][2];H.forEach((h,j)=>{if(Math.floor(h+.001)!==i)return;const q=arpNotes(p,j,n,H,cyc),T0=tr?raw+(h-i)*d():t,many=q.x.length>1?.6:1;bop(v.id,T0);q.x.forEach((m,z)=>play1(I,T0+(q.strum?z*.028:0),m,q.len,O,v,many))});return}
 if(f.drum){const p=f.drum[v.v];for(const r in p){const c=p[r][s];if(c&&c!=='.'){bop(v.id,t);HIT[r](t,c==='x'?.9:.4,v.g)}}return}
 if(f.notes){for(const[a,m,l,w]of f.notes[v.v])if(a===(w?s:two)&&bop(v.id,t))for(const x of w==='c'?chord.v:[w==='r'?chord.r+m:w==='a'?chord.a[m]:m])play1(I,t,x,l,O,v,1);return}
 const p=f.pats[v.v],dv=divOf(f,v.v);for(const c of cellsIn(dv,i)){const T=dv===4?t:raw+(c*4/dv-i)*d();for(const r in p){const h=p[r][c];if(!h||h==='.'||r==='Y'&&p.Y[c-1]==='x'||skipIt(f.id,r,c,T))continue;bop(v.id,T);
  if(f.kind==='drum'){const x=h==='x'?.9:.4;HIT[r]?HIT[r](T,x,v.g,r==='Y'?ringOf(p.Y,c,dv):undefined):samp(r,T,x,0,v)}else{const m=semi(r);play1(I,T,f.fol?snap(m):m,1.5*4/dv,O,v,1)}}}}
function apply(i,p,t){end(voices[i],t);voices[i]=p.item?mk(i,p.item.id,p.item.v,org,0):null;pend[i]=null;if(!stageTm)stageTm=setTimeout(()=>{stageTm=0;drawStage()},Math.max(0,(t-ac.currentTime)*1000))}
let stageTm=0;
// A new time signature starts everyone together on a fresh bar
function newSig(){sig=S.sig;cyc=cycP();org=n;for(const v of voices)if(v){v.base=n;v.frac=0;v.first=true}}
// The next bar or beat at or after a step
const nextAt=(x,q='bar')=>{const p=x-org,b=Math.floor(p/cyc)*cyc,i=p-b;return org+b+(q==='bar'?i?cyc:0:Math.min(cyc,Math.ceil(i/4)*4))};
function tick(){if(next<ac.currentTime-.02)ahead=Math.min(.35,ahead+.04); // the device fell behind, so plan further ahead
 while(next<ac.currentTime+ahead){
 const late=next<ac.currentTime-.04; // too late to play. Skipping keeps the beat steady instead of bunching notes up
 if((n-org)%cyc===0&&!dz&&sig!==S.sig)newSig();
 const p=n-org,i=p%cyc;if(i===0||!chord)chord=chordAt(p);if(i===0)sweep();
 if(S.pump&&i%4===0&&!late)pumpAt(next);
 if(stut){dry.gain.cancelScheduledValues(0);dry.gain.setValueAtTime(1,next);dry.gain.setValueAtTime(0,next+d()*.5)}
 if(dz)dropStep();if(n===sparkAt)sparkle();
 for(let i=0;i<=SOLO;i++)if(pend[i]&&pend[i].at<=n)apply(i,pend[i],next);
 if(!late){for(const v of voices)if(v)voiceStep(v,n-v.base,next+v.frac*d());padStep(i,next)}
 vis.push([n,next,i,Math.floor(p/cyc)]);next+=d();n++}}
function start(lead=0){audio();if(timer)return;stopHear();n=org=0;sig=S.sig;cyc=cycP();chord=null;next=ac.currentTime+.08+lead;
 for(let i=0;i<SOLO;i++){pend[i]=null;voices[i]=S.stage[i]?mk(i,S.stage[i].id,S.stage[i].v,0,0):null}
 if(solo)voices[SOLO]=mk(SOLO,S.cur,S.mv,0,0);
 setTimeout(()=>{if(timer&&ac.state!=='running')talk('Tap anywhere to turn the sound on.')},900);
 timer=setInterval(tick,25);tick();drawPlay();drawStage();requestAnimationFrame(frame)}
function stop(){if(!timer)return;if(take)dropTake('Stopped. Nothing was kept.');if(padOn){stopRec();drawPads()}dropOff();setSpot(null);sparkAt=-1;bops=[];for(const x of['under','stut','throw'])punch(x,false);clearInterval(timer);timer=null;for(let i=0;i<=SOLO;i++){end(voices[i],ac.currentTime);voices[i]=null;pend[i]=null}vis=[];shown=-1;drawPlay();drawStage();mark(-1)}
// Send a change to a slot, on the chosen boundary
function change(i,item,q=S.q){if(!timer)return;
 if(q==='now'){const c=ac.currentTime+.01,p=n-(next-c)/d(),fl=Math.floor(p),fr=p-fl;pend[i]=null;end(voices[i],c);voices[i]=null;
  if(item){const v=voices[i]=mk(i,item.id,item.v,fl,fr);for(let m=fl;m<n;m++)voiceStep(v,m-fl,next-(n-m)*d()+fr*d())}return}
 pend[i]={at:nextAt(n,q),from:n,item}}
// ---------- figure art ----------
const HEADS=['M22 30q0-12 12-12h32q12 0 12 12v24q0 12-12 12H34q-12 0-12-12z','M50 14c18 0 29 12 29 27S68 68 50 68 21 56 21 41s11-27 29-27z','M31 24q0-16 19-16t19 16v34q0 10-19 10T31 58z','M50 8q6 0 9 7l20 43q4 10-8 10H29q-12 0-8-10l20-43q3-7 9-7z','M30 66c-14 0-18-20-6-25-2-14 14-20 21-13 8-12 27-6 25 8 15 1 14 30-2 30z'];
const HATS=['<path d="M24 24q26-20 52 0z" fill="#b493ea"/><path d="M70 23h20" stroke="#b493ea" stroke-width="5" stroke-linecap="round"/>','<path d="M50 16V4" stroke="#b493ea" stroke-width="3"/><circle cx="50" cy="5" r="5" fill="#b493ea"/>','<path d="M34 20 28 4l16 11zM66 20l6-16-16 11z" fill="#b493ea"/>','<path d="M38 20q0-14 12-18 12 4 12 18z" fill="#b493ea"/>','<path d="M20 44a30 32 0 0 1 60 0" fill="none" stroke="#b493ea" stroke-width="5"/><rect x="14" y="38" width="11" height="19" rx="5" fill="#b493ea"/><rect x="75" y="38" width="11" height="19" rx="5" fill="#b493ea"/>',''];
const look=f=>f.col?f:{col:COLS[f.look%6],head:(f.look*2+1)%5,hat:f.look%5};
const BASE='<ellipse cx="50" cy="107" rx="38" ry="11" fill="#12051f"/><ellipse cx="50" cy="103" rx="38" ry="11" fill="#fff3d1"/>',BOX='viewBox="0 0 100 120" aria-hidden="true"';
const faceY=l=>l.head===3?48:44;
const bodyParts=l=>['<path d="M31 101l4-32q15-8 30 0l4 32q-19 8-38 0z" fill="'+l.col+'"/><path d="M52 66q9 0 13 3l4 32q-8 4-17 4z" fill="#2a1245" opacity=".18"/>','<path d="M35 76q-13 6-10 18M65 76q13 6 10 18" stroke="'+l.col+'" stroke-width="8" fill="none" stroke-linecap="round"/>','<path d="'+HEADS[l.head]+'" fill="'+l.col+'"/><ellipse cx="37" cy="31" rx="5" ry="8" fill="#fff" opacity=".35" transform="rotate(25 37 31)"/>',HATS[l.hat]].filter(Boolean),bodyArt=l=>bodyParts(l).join('');
const faceArt=(y,turn)=>`<circle cx="41" cy="${y}" r="6" fill="#fff"/><circle cx="60" cy="${y}" r="6" fill="#fff"/><circle cx="42" cy="${y+1}" r="3" fill="#2a1245"/><circle cx="61" cy="${y+1}" r="3" fill="#2a1245"/>${['<path d="M43 56q8 7 15 0" stroke="#2a1245" stroke-width="3" fill="none" stroke-linecap="round"/>','<ellipse cx="50.500" cy="58" rx="5" ry="5" fill="#2a1245"/>','<path d="M42 57h17" stroke="#2a1245" stroke-width="3" stroke-linecap="round"/>','<path d="M41 54h19q-1 9-9.500 9T41 54z" fill="#2a1245"/>'][turn]}`;
// looks holds hand-drawn figures: cv is the drawing, face says where the moving eyes and mouth go
const looks={};let artN=0;
const faceAt=(q,turn)=>q.on?'<g transform="translate('+(q.x-50.5)+' '+(q.y-48)+')">'+faceArt(44,turn)+'</g>':'';
const art=(f,turn=0)=>{const q=looks[f.id],l=look(f);if(q)return'<span class="fig" aria-hidden="true"><svg '+BOX+'>'+BASE+'</svg><canvas data-art="'+f.id+'" data-n="'+(q.n||0)+'" width="200" height="240"></canvas><svg '+BOX+'>'+faceAt(q.face,turn)+'</svg></span>';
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
 const sh='<button class="toy new" data-draw="1"><b>Draw or name a guy</b></button>'+everyone().map(f=>toy(f,S.stage.some(s=>s?.id===f.id))).join('');if(sh!==shelfH){$('shelf').innerHTML=shelfH=sh;ink($('shelf'))}}
let shelfH='';
// Each figure bounces when his own sound plays
let bops=[];
const bop=(id,t)=>{const l=bops[bops.length-1];if(!solo&&!(l&&l[0]===id&&l[1]===t))bops.push([id,t]);return true};
function bounce(id){const e=figEls[id];if(!e||quiet.matches||document.body.classList.contains('hush'))return;const y=document.body.classList.contains('dropped')?-26:-9;
 e._a?.cancel();e._a=e.animate([{transform:'none'},{transform:'translateY('+y+'%) scale(.96,1.06)',offset:.3},{transform:'scale(1.05,.95)',offset:.8},{transform:'none'}],{duration:y<-9?300:190,easing:'ease-out'})}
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
$('band').onclick=()=>{const one=a=>a[Math.floor(Math.random()*a.length)],mine=S.stage.filter(s=>s&&!fig(s.id).role);
 const room=(S.cap||99)-mine.length,ids=[...(mine.some(s=>fig(s.id).kind==='drum')?[]:['boomer']),one(['grumble','rubber']),one(['velvet','stabby','fog']),'tick',one(['zip','skip','ting']),...(Math.random()<.5?[one(['ripple','orbit'])]:[])].slice(0,Math.max(0,room));
 S.stage.forEach((s,i)=>{if(s&&!mine.includes(s)&&!ids.includes(s.id)){S.stage[i]=null;change(i,null)}});
 for(const id of ids){const v=Math.floor(Math.random()*4);let i=S.stage.findIndex(s=>s?.id===id);if(i<0){fit();const free=[...S.stage.keys()].filter(k=>!S.stage[k]);if(!free.length)continue;const back=['velvet','stabby','fog','ting','ripple','orbit'].includes(id);free.sort((a,b)=>(back?-1:1)*(depth(a)-depth(b))||Math.random()-.5);i=free[0]}
  S.stage[i]={id,v,g:VOL0};change(i,S.stage[i])}
 target=null;if(!timer)start();talk('A brand new band!'+when());afterStage()};
// ---------- secret bands: the right three figures together set off a surprise ----------
const CREWS=[{id:'robo',name:'Robo Party',col:'#2f7bff',who:['boomer','stabby','orbit']},{id:'owls',name:'Night Owls',col:'#7a4bff',who:['velvet','fog','ting']},{id:'jungle',name:'Jungle Jam',col:'#17c3b2',who:['tick','rubber','skip']},{id:'space',name:'Space Crew',col:'#3ad0ff',who:['grumble','fog','ripple']},{id:'street',name:'Street Crew',col:'#ff3b5c',who:['boomer','grumble','zip']},{id:'rainbow',name:'Rainbow Band',col:'#ff9ce0',who:['zip','skip','ripple']}];
let crewNow=[],sparkAt=-1;
const crewsOn=()=>CREWS.filter(c=>c.who.every(id=>S.stage.some(s=>s&&(fig(s.id)?.of||s.id)===id))),crewOn=()=>{const a=crewsOn();return a.find(c=>c.id===crewNow[crewNow.length-1])||a[0]};
function drawFound(){$('found').textContent='Secret bands found: '+S.found.length+' of '+CREWS.length+(S.found.length?' ('+CREWS.filter(c=>S.found.includes(c.id)).map(c=>c.name).join(', ')+')':'')}
function checkCrew(){const on=crewsOn().map(c=>c.id),add=on.filter(x=>!crewNow.includes(x));crewNow=[...crewNow.filter(x=>on.includes(x)),...add];if(!add.length)return;
 const c=CREWS.find(c=>c.id===add[add.length-1]);for(const x of add)if(!S.found.includes(x))S.found.push(x);save();drawFound();if(timer)sparkAt=nextAt(n);
 talk('Secret band! '+c.name+'. You found '+S.found.length+' of '+CREWS.length+'.');const b=$('banner');b.textContent=c.name+'!';b.style.setProperty('--glow',c.col);b.classList.remove('go');void b.offsetWidth;b.classList.add('go')}
function sparkle(){const v={g:ac.createGain(),bus:stageB};v.g.connect(stageB.out);[0,1,2,0,1,2,0].forEach((a,i)=>syn('bell',next+i*d()*.5,chord.t[a]+12*Math.floor(i/3),2,24,v,1.3));setTimeout(()=>{v.g.disconnect();v.send?.disconnect()},6000)}
const QS={bar:'On the next bar',beat:'On the next beat',now:'Right away'};
function drawQ(){$('quant').innerHTML=Object.entries(QS).map(([k,t])=>`<button class="b${S.q===k?' on':''}" data-q="${k}" aria-pressed="${S.q===k}">${t}</button>`).join('')}
$('quant').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;S.q=b.dataset.q;save();drawQ()};
$('key').innerHTML=KEYS.map((k,i)=>`<option value="${i}">${KEYS[(i+3)%12]} major, ${k} minor</option>`).join('');
$('key').onchange=e=>{S.key=+e.target.value;save();drawGrid();drawChords();drawPads();cookAll()};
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
for(const z of['fxStage','fxBeat','fxPads']){$(z).oninput=e=>{const k=e.target.dataset.k,id=$(z).dataset.id;if(!k)return;S.fx[id]={...getFx(id),[k]:+e.target.value};sync(id);$(z+'P').value=fxName(id)};
 $(z).onchange=e=>{const id=$(z).dataset.id;if(e.target.id===z+'P'&&e.target.value){S.fx[id]={...FX0,...FXP[e.target.value]};sync(id);for(const k in FX0)$(z+k).value=S.fx[id][k]}save()}}
function drawFxStage(){const on=S.stage.filter(Boolean).map(s=>s.id);if(!on.includes(fxId))fxId=on[0]||null;drawPlays();if(!fxId){$('fxStage').innerHTML='<p>Put a figure on the stage to give it an effect.</p>';return}
 const z=$('fxStage'),x=$('fxWho')?.scrollLeft||0;drawFx(z,fxId);
 z.insertAdjacentHTML('afterbegin','<div id="fxWho" role="group" aria-label="Whose effects">'+on.map(i=>'<button class="toy'+(i===fxId?' on':'')+'" data-fxw="'+i+'" aria-pressed="'+(i===fxId)+'">'+art(fig(i))+'<b>'+esc(fig(i).name)+'</b></button>').join('')+'</div><p id="fxOnly">Only <b>'+esc(fig(fxId).name)+'</b> changes. Everyone keeps their own effects.</p>');ink(z);$('fxWho').scrollLeft=x}
// Pick what plays the notes of the guy you touched last
const instList=()=>[...Object.entries(INST),...S.samples.map(m=>[m.id,'Sample: '+m.name])].map(([k,t])=>'<option value="'+k+'">'+esc(t)+'</option>').join('');
function drawPlays(){const f=fxId&&fig(fxId),on=!!f?.inst&&S.stage.some(s=>s?.id===fxId);const here=!!f&&S.stage.some(s=>s?.id===fxId);
 $('guy').style.visibility=here?'':'hidden';if(!here)return;$('plays').hidden=!on;$('playsN').textContent=f.name+(on?' plays':'');$('twin').setAttribute('aria-label','Copy '+f.name);$('untwin').hidden=!f.of;$('untwin').setAttribute('aria-label','Delete '+f.name);if(!on)return;$('plays').innerHTML=instList();$('plays').value=instOf(f)}
$('plays').onchange=e=>{const f=fig(fxId),x=e.target.value;if(!f)return;if(!f.was)f.inst=x;else if(x===f.inst)delete S.insts[f.id];else S.insts[f.id]=x;save();audio();if(!timer)play1(x,ac.currentTime+.02,0,3,octOf(f,x),{g:chain(f.id).in,bus:stageB},1);talk(f.name+' plays '+(INST[x]||smpl(x).name)+' now.')};
// ---------- copies: a twin has everything the first guy has, then lives his own life ----------
function twinName(t){const base=t.replace(/ \d+$/,''),used=everyone().map(f=>f.name);let k=2,x;do{const e=' '+k++;x=base.slice(0,18-e.length)+e}while(used.includes(x));return x}
function copyArt(from,to){const q=looks[from];if(!q||looks[to]||!fig(to))return;looks[to]={...q,face:{...q.face},n:++artN};
 store('readwrite',s=>s.put({url:q.cv.toDataURL('image/png'),face:looks[to].face,obs:q.obs},'art:'+to)).catch(()=>talk('This browser would not save the drawing, so it will be gone after a reload.'))}
// Returns the new guy's id. If the first one is on stage, the twin steps in next to him on the next sound.
function twin(id){const f=fig(id),at=S.stage.findIndex(s=>s?.id===id);let j=-1;if(!f)return null;
 if(at>=0){fit();const far=k=>Math.abs(k%4-at%4)+1.5*Math.abs(Math.floor(k/4)-Math.floor(at/4));j=[...S.stage.keys()].filter(k=>!S.stage[k]).sort((a,b)=>far(a)-far(b)||a-b)[0]??-1;
  if(j<0){const t='The stage is full at '+S.stage.length+'. Drag one off or raise the limit, then copy.';talk(t);$('tip').textContent=t;return null}}
 const name=twinName(f.name),to=(f.was?'c':'b')+Date.now().toString(36);
 if(f.was){S.twins=[...S.twins,{id:to,of:f.of||f.id,name}];if(S.insts[id])S.insts[to]=S.insts[id];useNames()}
 else{S.beats.splice(S.beats.indexOf(f)+1,0,{...JSON.parse(JSON.stringify(f)),id:to,name});
  for(const a of takesOf(f)){const z=to+a.slice(id.length);if(bufs[a])bufs[z]={...bufs[a]};store('readonly',s=>s.get(a)).then(x=>x&&store('readwrite',s=>s.put(x,z))).catch(()=>talk('This browser has no room for another copy of that sound, so it will be gone after a reload.'))}}
 S.fx[to]={...getFx(id)};if(looks[id])copyArt(id,to);else looksReady.then(()=>{if(looks[id]){copyArt(id,to);drawStage();drawMine();drawFxStage()}});
 let say=name+' is ready.';if(j>=0){const s=S.stage[at],v=(s.v+1)%4;S.stage[j]={...s,id:to,v};fxId=to;target=null;if(timer)change(j,S.stage[j]);say=name+' is on, playing sound '+(v+1)+'. Tap him to change it.'+when()}
 talk(say);$('tip').textContent=say;afterStage();return to}
// Take a guy away for good, with everything that was his
function forget(id){S.stage.forEach((s,i)=>{if(s?.id===id){S.stage[i]=null;change(i,null,'now')}});delete S.fx[id];delete looks[id];delete S.insts[id];store('readwrite',s=>s.delete('art:'+id)).catch(()=>{});if(ac){dropChain(id);dropChain(id+'*')}}
$('twin').onclick=()=>{if(fxId)twin(fxId)};
let sureT=0;$('untwin').onclick=()=>{const f=fxId&&fig(fxId);if(!f?.of)return;if(sureT!==f.id){sureT=f.id;$('untwin').textContent='Tap again';setTimeout(()=>{sureT=0;$('untwin').textContent='Delete'},3000);return}
 sureT=0;$('untwin').textContent='Delete';const n=f.name;forget(f.id);S.twins=S.twins.filter(t=>t.id!==f.id);if(S.names[f.id]){S.names={...S.names};delete S.names[f.id]}useNames();fxId=f.of;talk(n+' is gone.');afterStage()};
$('dupe').onclick=()=>{const id=twin(S.cur);if(!id)return;const s=S.stage.find(s=>s?.id===id),t=$('tip').textContent;pick(id);if(s){S.mv=s.v;resolo();all()}$('tip').textContent=t};
// The panel follows whichever figure was touched last
const fxPick=id=>{if(id&&id!==fxId&&S.stage.some(s=>s?.id===id)){fxId=id;drawFxStage()}};
$('fxStage').onclick=e=>{const b=e.target.closest('[data-fxw]');if(b)fxPick(b.dataset.fxw)};
// ---------- hold effects ----------
function punch(x,on){if(!ac)return;const t=ac.currentTime;for(const e of document.querySelectorAll(`[data-x="${x}"]`))e.classList.toggle('on',on);
 if(x==='under')glide(lpM.frequency,on?380:20000,on?.09:.05);
 else if(x==='throw'){glide(thr.gain,on?.8:0,.01);dry.gain.cancelScheduledValues(0);dry.gain.setTargetAtTime(on?0:1,t+(on?d()*2:0),.03)}
 else if(stut!==on){stut=on;if(!on){dry.gain.cancelScheduledValues(0);dry.gain.setTargetAtTime(1,t,.004)}}}
for(const b of document.querySelectorAll('.punch')){const x=b.dataset.x,off=()=>{if(b.classList.contains('on'))punch(x,false)};b.onpointerdown=e=>{e.preventDefault();audio();punch(x,true)};b.onpointerup=b.onpointercancel=b.onpointerleave=b.onblur=off;
 b.onkeydown=e=>{if(!e.repeat&&(e.key===' '||e.key==='Enter')){e.preventDefault();audio();punch(x,true)}};b.onkeyup=off}
$('swing').oninput=e=>{S.swing=+e.target.value;save()};
$('vol').oninput=e=>{S.vol=+e.target.value;if(master)glide(master.gain,S.vol/100,.02);save()};
// ---------- transport ----------
function drawPlay(){hearing();if(cur()?.pats)drawSteps(cur());$('play').innerHTML=timer?'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M5 4h14v16H5z"/></svg>':'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 3l15 9-15 9z"/></svg>';$('play').setAttribute('aria-label',timer?'Stop':'Play')}
$('play').onclick=()=>timer?stop():start();
function tempo(x){if(take)return;S.bpm=Math.min(180,Math.max(60,S.bpm+x));$('bpm').textContent=S.bpm;if(ac){for(const x of[stageB.echo,soloB?.echo,dl])if(x)glide(x.delayTime,d()*3,.05);for(const k in chains)if(chains[k].lfo)chains[k].lfo.frequency.value=S.bpm/30;for(const v of voices)if(v?.src){const f=fig(v.id);if(f)v.src.playbackRate.value=v.src.buffer.duration/(f.bars*cyc*d())}}save();cookAll()}
for(const[i,x]of[['slow',-1],['fast',1]]){let a,b;const end=()=>{clearTimeout(a);clearInterval(b)};$(i).onclick=()=>tempo(x);$(i).onpointerdown=()=>{end();a=setTimeout(()=>b=setInterval(()=>tempo(x),70),400)};$(i).onpointerup=$(i).onpointerleave=$(i).onpointercancel=end}
// The drop: hold to build, let go, and it cuts for one beat and lands on the next bar
let dz=null;const mood=(c,on)=>document.body.classList.toggle(c,on);
const later=(t,f)=>{const z=dz;setTimeout(()=>{if(timer&&dz===z)f()},Math.max(0,(t-ac.currentTime)*1000))};
function buildUp(){if(dz)return;if(!timer)start();else audio();const t=ac.currentTime,o=ac.createGain(),g=ac.createGain(),s=ac.createBufferSource(),q=ac.createBiquadFilter(),w=ac.createOscillator(),wg=ac.createGain();
 s.buffer=noise;s.loop=true;q.type='bandpass';q.Q.value=2;q.frequency.setValueAtTime(400,t);q.frequency.exponentialRampToValueAtTime(7000,t+6);w.type='sawtooth';w.frequency.setValueAtTime(110,t);w.frequency.exponentialRampToValueAtTime(880,t+6);wg.gain.value=.12;
 g.gain.setValueAtTime(.02,t);g.gain.linearRampToValueAtTime(.4,t+6);s.connect(q);q.connect(g);w.connect(wg);wg.connect(g);g.connect(o);o.connect(boomG);s.start(t);w.start(t);
 hp.frequency.cancelScheduledValues(t);hp.frequency.setValueAtTime(Math.max(20,hp.frequency.value),t);hp.frequency.exponentialRampToValueAtTime(900,t+4);
 dz={from:n,cut:null,land:null,o,src:[s,w]};mood('dropped',false);mood('build',true);$('drop').textContent='Let go!';talk('Building up. Let go for the drop!')}
function letDrop(){if(!dz||dz.land!=null)return;dz.land=nextAt(n+4);dz.cut=dz.land-4;$('drop').textContent='Here it comes'}
function dropStep(){const z=dz,t=next;if(z.done)return;
 if(z.cut===null||n<z.cut){const k=n-z.from,e=k<16?4:k<32?2:1;if(n%e===0)HIT.s(t,.18+Math.min(k/48,1)*.3,z.o)}
 if(n===z.cut){z.o.gain.setValueAtTime(1,t);z.o.gain.linearRampToValueAtTime(0,t+.015);gate.gain.setValueAtTime(1,t);gate.gain.linearRampToValueAtTime(0,t+.015);for(const x of z.src)x.stop(t+.1);later(t,()=>mood('hush',true))}
 if(n===z.land){z.done=true;hp.frequency.cancelScheduledValues(0);hp.frequency.setValueAtTime(20,ac.currentTime);gate.gain.cancelScheduledValues(0);gate.gain.setValueAtTime(0,ac.currentTime);gate.gain.setValueAtTime(1,t);
  tone(t,'sine',130,34,.5,1,1.3,boomG);tone(t,'triangle',420,60,.05,.4,.12,boomG);nz(t,'highpass',3500,.3,1.6,boomG);
  later(t,()=>{mood('build',false);mood('hush',false);mood('dropped',true);$('drop').textContent='Hold for the drop';talk('Boom!');dz=null;const m=dropN=n;setTimeout(()=>{if(dropN===m)mood('dropped',false)},32*d()*1000)})}}
let dropN=0;
function dropOff(){for(const c of['build','hush','dropped'])mood(c,false);$('drop').textContent='Hold for the drop';if(!ac)return;const t=ac.currentTime;hp.frequency.cancelScheduledValues(0);hp.frequency.setValueAtTime(20,t);gate.gain.cancelScheduledValues(0);gate.gain.setValueAtTime(1,t);
 if(dz){dz.o.gain.cancelScheduledValues(t);dz.o.gain.setValueAtTime(0,t);for(const x of dz.src)try{x.stop()}catch{}dz=null}}
$('drop').onpointerdown=e=>{e.preventDefault();$('drop').setPointerCapture(e.pointerId);buildUp()};for(const x of['onpointerup','onpointercancel','onlostpointercapture','onblur'])$('drop')[x]=letDrop;
$('drop').onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)buildUp()}};$('drop').onkeyup=e=>{if(e.key===' '||e.key==='Enter')letDrop()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){keepDraw();padsOff();deckOff();stopRec();drawPads();stop()}});
addEventListener('keydown',e=>{if(/INPUT|SELECT|BUTTON/.test(e.target.tagName))return;if(e.key===' '){e.preventDefault();timer?stop():start()}else if(e.key>='1'&&e.key<='9'&&!$('stageView').hidden&&+e.key<=S.stage.length)turn(+e.key-1)});
function mark(k,bar){[...$('lights').children].forEach((l,i)=>l.classList.toggle('on',k>=0&&i===(k>>2)));
 document.body.classList.toggle('beat',k>=0&&k%4<2);
 const cn=k<0?-1:bar%degs().length;for(const z of['strip','strip2'])[...$(z).children].forEach((e,i)=>e.classList.toggle('now',i===cn));
 glow(k)}
// Lights the squares being played. k can be partway through a step, because triplets and extra fast squares fall between steps.
let lit=null;function glow(k){if($('beatsView').hidden)return;const b=cur(),c=k<0||!b?-1:Math.floor((b.kind==='arp'?k:k*divOf(b,S.mv)/4)+.001);if(c===lit&&(c<0||$('grid').querySelector('.now')))return;lit=c;
 for(const e of $('grid').querySelectorAll('.now'))e.classList.remove('now');if(c>=0)for(const e of $('grid').querySelectorAll(`[data-s="${c}"]`))e.classList.add('now')}
const drawLights=()=>{$('lights').innerHTML='<i></i>'.repeat(Math.ceil(cycP()/4))};
let at=null;function frame(){if(!timer){at=null;return}let v=null;while(vis.length&&vis[0][1]<=ac.currentTime)v=vis.shift();while(bops.length&&bops[0][1]<=ac.currentTime)bounce(bops.shift()[0]);if(v){at=v;if(v[0]!==shown){shown=v[0];mark(v[2],v[3])}}if(at)glow(at[2]+Math.max(0,Math.min(.99,(ac.currentTime-at[1])/d())));requestAnimationFrame(frame)}
// ---------- beat maker ----------
let undo=[],half=0,paint=null,paintAt=null;
// Shows joined cymbal squares as one long bar
function joins(){const l=[...$('grid').querySelectorAll('[data-c="Y"]')],on=x=>!!x?.classList.contains('x');l.forEach((x,i)=>{x.classList.toggle('jl',on(x)&&on(l[i-1]));x.classList.toggle('jr',on(x)&&on(l[i+1]))})}
const noteName=m=>KEYS[(S.key+m+48)%12];
const rows=b=>{const used=k=>b.pats.some(p=>p[k]);if(b.kind==='drum')return[...DR.slice(0,2),RIM,...DR.slice(2,5),CY,...DR.slice(5,-1),TM[0],TM[1],DR[DR.length-1],TM[2],TM[3],...DX.filter(x=>used(x[0])),...(b.smp||[]).map(i=>[i,smpl(i)?.name||'Sample'])];
 const x=[...new Set(b.pats.flatMap(p=>Object.keys(p).filter(k=>k[0]==='n')))];return[...TU.map((s,i)=>String(i)),...x].sort((a,c)=>semi(c)-semi(a)).map(r=>[r,noteName(semi(r))])};
const push=()=>{undo.push(JSON.stringify([S.cur,cur().pats,cur().smp,cur().div]));if(undo.length>60)undo.shift();$('undo').disabled=false};
const putCell=(p,r,s,on)=>{const a=(p[r]||'').padEnd(Math.max(16,s+1),'.').split('');a[s]=on?'x':'.';p[r]=a.join('')},setCell=(r,s,on)=>putCell(cur().pats[S.mv],r,s,on);
// Which square of the bar we are in right now
const cellNow=dv=>{const p=(((n-org-(next-ac.currentTime)/d())%cyc)+cyc)%cyc;return Math.round(p*dv/4)%cells(dv)};
const heard=(id,r,c)=>{dup[id+'|'+r+'|'+c]=ac.currentTime+Math.max(.3,ahead+.1)};
const small=matchMedia('(max-width:640px)'),wide=matchMedia('(min-width:1000px)'),
 // How many beats show at once. All of them if they fit, or else split evenly.
 pageBeats=dv=>{const m=Math.max(1,Math.floor((small.matches?8:wide.matches?32:24)/dv)),B=Math.ceil(cells(dv)/dv);return B<=m?B:Math.ceil(B/Math.ceil(B/m))};
wide.addEventListener?.('change',()=>drawGrid());
small.addEventListener?.('change',()=>drawGrid());
function drawMine(){$('mine').innerHTML=S.beats.map(b=>toy(b,b.id===S.cur)).join('')+[[0,'New beat'],[1,'New tune'],[2,'New arpeggio'],...(mic?[[4,'Record a solo']]:[]),[3,'Add a full loop']].map(([i,t])=>`<button class="toy new" data-new="${i}"><b style="white-space:normal">${t}</b></button>`).join('');ink($('mine'))}
// Says whether what you're editing can be heard, and why not
function hearing(){const b=cur(),e=$('hearing');if(!b)return;const i=S.stage.findIndex(s=>s?.id===b.id),v=voices[i],N=S.mv+1,live=!!timer&&(solo||!!v&&!pend[i]&&v.v===S.mv);
 e.textContent=solo&&timer?"Solo is on. You're hearing only this, sound "+N+'.':i<0?'Not on stage. Press Solo to hear it, or put it on stage.':!timer?(S.stage[i].v===S.mv?'On stage. Press play to hear it.':"You're on sound "+N+'. The stage will play sound '+(S.stage[i].v+1)+'.'):pend[i]?'Coming in on the next '+(S.q==='beat'?'beat':'bar')+'.':v&&v.v!==S.mv?"You're on sound "+N+'. The stage is playing sound '+(v.v+1)+'.':"You're hearing this with the band.";e.classList.toggle('live',live)}
function drawGrid(){const b=cur();$('editor').hidden=!b||takeOn;if(!b)return;hearing();const au=b.kind==='audio',ar=b.kind==='arp',tu=b.kind==='tune',p=au?{}:b.pats[S.mv];
 for(const[i,on]of[['instL',tu||ar],['barsL',au],['offL',au],['takeL',au],['cutL',au],['ltuneL',au],['preL',!au&&!ar],['anote',au],['chordL',tu||ar],['folL',tu],['arpL',ar],['rec',!au&&!ar],['undo',!au],['clr',!au&&!ar],['copy',!au],['divL',!au&&!ar],['sigL2',!au],['smp',!au],['sedBox',!au],['grid',!au]])$(i).hidden=!on;if(ar)for(const[i,k]of[['ap','p'],['as','s'],['ao','o'],['ag','g']])$(i).value=p[k];$('fol').value=b.fol?1:0;
 if($('fxBeat').dataset.id!==b.id||!$('fxBeat').contains(document.activeElement))drawFx($('fxBeat'),b.id);
 if($('preset').dataset.k!==b.kind){$('preset').dataset.k=b.kind;$('preset').innerHTML='<option value="">'+(tu?'Pick a melody':'Pick a beat')+'</option>'+Object.keys(tu?MEL:PRE).map(k=>`<option>${k}</option>`).join('')+'<option>Surprise me</option>'}
 const dv=divOf(b,S.mv),N=cells(dv),pb=pageBeats(dv)*dv,P=Math.ceil(N/pb);half=Math.min(half,P-1);const from=half*pb,to=Math.min(N,from+pb);$('div').value=dv;
 $('grid').style.setProperty('--n',to-from);
 $('grid').innerHTML=au?'':ar?dots(p):rows(b).map(([r,name])=>`<div class="line${smpl(r)?' smp':''}"><button class="lab" data-r="${r}">${esc(name)}</button>${Array.from({length:to-from},(_,j)=>{const s=from+j,x=p[r]?.[s]==='x';return`<button class="c${s%dv?'':' q'}${x?' x':''}" data-c="${r}" data-s="${s}" aria-pressed="${x}" aria-label="${esc(name)} step ${s+1}"></button>`}).join('')}</div>`).join('');
 joins();$('vars').innerHTML=[0,1,2,3].map(v=>`<button class="b${S.mv===v?' on':''}" data-v="${v}" aria-pressed="${S.mv===v}">${v+1}${au?' '+(v&&!own1(b,v)?TRICK[v]:'Recorded'):''}</button>`).join('');
 if(au){const r=!S.mv||own1(b,S.mv);$('again').textContent=r?'Record sound '+(S.mv+1)+' again':'Record a solo for sound '+(S.mv+1);$('tclr').hidden=!own1(b,S.mv);$('tclr').textContent='Erase sound '+(S.mv+1)}
 $('half').hidden=au||ar||P<2;$('half').innerHTML=Array.from({length:P},(_,i)=>{const a=i*pb/dv+1,z=Math.min(Math.ceil(N/dv),a+pb/dv-1);return a===z?'Beat '+a:'Beats '+a+' to '+z}).map((t,i)=>`<button class="b${half===i?' on':''}" data-h="${i}">${t}</button>`).join('');
 if(document.activeElement!==$('bname'))$('bname').value=b.name;if(b.inst){drawInst();$('inst').value=b.inst}drawSmp();if(au){const q=slot(b,S.mv);$('bars').value=q.bars;$('ltune').value=q.tune||'';drawCut();$('off').value=q.off||0}
 $('put').textContent=S.stage.some(s=>s?.id===b.id)?'Take off stage':'Put on stage';$('listen').classList.toggle('on',solo);$('rec').classList.toggle('on',recOn);$('undo').disabled=!undo.length}
// Picture of one bar of the arpeggio on the first chord
function dots(p){const keep=chord,c=cycP(),H=hitsOf(p.s,c);chord=chordAt(0,c);const out=[];H.forEach((h,j)=>{const q=arpNotes(p,j,j,H,c);for(const m of q.x)out.push([h,m,q.len])});chord=keep;const v=out.map(x=>x[1]),lo=Math.min(...v),hi=Math.max(...v,lo+1);
 return`<div id="dots" role="img" aria-label="Notes of this arpeggio over one bar">${out.map(([k,m,l])=>`<i data-s="${Math.floor(k+.001)}" style="left:${1+k*98/c}%;width:${Math.min(l,c-k)*90/c}%;bottom:${10+(m-lo)/(hi-lo)*78}%"></i>`).join('')}</div>`}
const all=()=>{save();drawMine();drawGrid();drawStage()};
function setSolo(on){solo=on;if(on)start();if(ac)glide(stageB.out.gain,on?0:1,.015);if(timer){if(on&&!voices[SOLO])voices[SOLO]=mk(SOLO,S.cur,S.mv,0,0);if(!on){end(voices[SOLO],ac.currentTime);voices[SOLO]=null;pend[SOLO]=null}}drawGrid()}
const resolo=()=>{if(solo&&timer)change(SOLO,{id:S.cur,v:S.mv},'beat')};
function pick(id){stopHear();S.cur=id;S.mv=0;resolo();$('preset').value='';all()}
function add(b){b.id='b'+Date.now().toString(36);b.look=S.beats.length+1;S.beats.push(b);pick(b.id);return b}
$('mine').onclick=e=>{if(take)return;const f=e.target.closest('[data-f]'),w=e.target.closest('[data-new]');if(f){showTake(false);pick(f.dataset.f)}else if(w){const k=+w.dataset.new,c=S.beats.length+1;showTake(k===4);if(k===4)return;if(k===0)add({name:'Beat '+c,kind:'drum',pats:blank()});else if(k===1)add({name:'Tune '+c,kind:'tune',inst:'pluck',pats:blank()});else if(k===2)add({name:'Arpeggio '+c,kind:'arp',inst:'pluck',pats:[arp('updown','s',2,1.4),arp('up','e',2,1.4),arp('bounce','s',1,.7),arp('strum','q',1,3)]});else{audio();$('file').click()}}};
$('file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>2e7){$('tip').textContent='That file is over 20 MB. Trim it to a short loop first.';return}
 $('tip').textContent='Loading '+f.name+'…';try{const data=await f.arrayBuffer(),id='s'+Date.now(),keep=data.slice(0),b=await decode(id,data),r=b.duration/(16*d()),bars=[1,2,4,8].reduce((a,x)=>Math.abs(Math.log(x/r))<Math.abs(Math.log(a/r))?x:a);
  const o=add({name:f.name.replace(/\.[^.]+$/,'').slice(0,18)||'Sound',kind:'audio',bars});bufs[o.id]=bufs[id];delete bufs[id];
  try{await store('readwrite',s=>s.put(keep,o.id));$('tip').textContent='Added. It is saved in this browser only.'}catch{$('tip').textContent='Added, but this browser would not save it, so it will be gone after a reload.'}
 }catch{$('tip').textContent='This browser could not read that file. Try an MP3 or WAV.'}};
const hvs={},hv=()=>{const c=chain(S.cur,true);return hvs[S.cur]=hvs[S.cur]||{g:c.in,bus:c.b}};
const hear=r=>{audio();const b=cur(),t=ac.currentTime+.005;if(b.kind==='drum')HIT[r]?HIT[r](t,.9,hv().g):hearS(r,0);else if(SY[b.inst])syn(b.inst,t,semi(r),1.5,OCT[b.inst],hv());else hearS(b.inst,semi(r))};
async function hearS(id,semi){audio();if(!bufs[id])await loadSounds();if(!bufs[id]){$('tip').textContent='That sample is not saved in this browser. Load the file again.';return}samp(id,ac.currentTime+.005,.9,semi,hv())}
const cellSet=(c,on)=>{setCell(c.dataset.c,+c.dataset.s,on);c.classList.toggle('x',on);c.setAttribute('aria-pressed',on);if(c.dataset.c==='Y')joins()};
$('grid').addEventListener('pointerdown',e=>{const c=e.target.closest('.c'),l=e.target.closest('.lab');
 if(l){const r=l.dataset.r;hear(r);if(recOn&&timer){push();const k=cellNow(divOf(cur(),S.mv));setCell(r,k,true);heard(S.cur,r,k);const el=$('grid').querySelector(`[data-c="${r}"][data-s="${k}"]`);el?.classList.add('x');joins();save()}return}
 if(!c||!c.dataset.c)return;push();paint=!c.classList.contains('x');c.releasePointerCapture?.(e.pointerId);paintAt=c;cellSet(c,paint);if(paint&&!timer)hear(c.dataset.c)});
$('grid').addEventListener('pointermove',e=>{if(paint===null)return;const c=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.c');if(!c?.dataset.c||c===paintAt)return;
 // A quick slide jumps over squares, so fill in the ones between
 const r=c.dataset.c,s=+c.dataset.s,s0=paintAt?.dataset.c===r?+paintAt.dataset.s:s;paintAt=c;for(const x of $('grid').querySelectorAll(`[data-c="${r}"]`)){const k=+x.dataset.s;if(k>=Math.min(s,s0)&&k<=Math.max(s,s0)&&x.classList.contains('x')!==paint)cellSet(x,paint)}});
for(const x of['pointerup','pointercancel'])addEventListener(x,()=>{if(paint!==null){const c=paintAt,y=cur()?.pats?.[S.mv].Y;if(paint&&!timer&&c?.dataset.c==='Y'&&c.matches('.jl,.jr')){let k=+c.dataset.s;while(y[k-1]==='x')k--;HIT.Y(ac.currentTime+.005,.9,hv().g,ringOf(y,k,divOf(cur(),S.mv)))}if(paint&&c?.dataset.c==='Y')$('tip').textContent=c.matches('.jl,.jr')?'Joined. It rings across all the squares you joined.':'Slide across the squares to join them, and the cymbal rings longer.';paint=paintAt=null;save();drawSteps(cur())}});
$('grid').addEventListener('click',e=>{if(e.detail)return;const c=e.target.closest('.c'),l=e.target.closest('.lab');if(c){push();cellSet(c,!c.classList.contains('x'));save()}else if(l)hear(l.dataset.r)});
$('vars').onclick=e=>{const b=e.target.closest('[data-v]');if(b){stopHear();S.mv=+b.dataset.v;resolo();save();drawGrid()}};
$('half').onclick=e=>{const b=e.target.closest('[data-h]');if(b){half=+b.dataset.h;drawGrid()}};
$('bname').oninput=e=>{cur().name=e.target.value||'Untitled';save();drawMine();drawStage()};
function drawInst(){$('inst').innerHTML=instList()}
$('inst').onchange=e=>{cur().inst=e.target.value;save();drawSmp()};
$('bars').onchange=e=>{stopHear();slot(cur(),S.mv).bars=+e.target.value;cookAll();for(const v of voices)if(v?.id===S.cur)v.first=true;save()};
// ---------- cutting a solo. The recording itself is never changed, so the points can always be moved back. ----------
const pks={};let cutBusy='';
const cutId=()=>{const b=cur();return takeId(b.id,own1(b,S.mv)?S.mv:0)};
// The shape of the whole recording. It works before any sound has been turned on.
async function shapeOf(id){if(pks[id])return pks[id];let b=bufs[id]?.b;if(!b){const x=await store('readonly',s=>s.get(id)).catch(()=>null);b=x&&await canRead(x)}if(!b)return null;
 const x=b.getChannelData(0),K=160,o=[];for(let i=0;i<K;i++){let p=0;for(let j=Math.floor(i*x.length/K),e=Math.floor((i+1)*x.length/K);j<e;j+=4)p=Math.max(p,Math.abs(x[j]));o.push(p)}const top=Math.max(...o,.01);return pks[id]={pk:o.map(v=>v/top),len:b.duration}}
function drawCut(){const b=cur();if(b?.kind!=='audio'||takeOn)return;const q=slot(b,S.mv),id=cutId(),a=q.a||0,z=q.b??1,n=q.full||q.bars,P=pks[id],c=$('cwave'),w=c.clientWidth,H=c.clientHeight,k=devicePixelRatio||1;
 $('ca').value=a;$('cb').value=z;$('cpart').value=q.part?'1':'';$('cpartL').hidden=n<2;$('cfull').disabled=!isCut(q)&&!q.part;$('cnote').textContent=S.mv&&!own1(b,S.mv)?'Sound '+(S.mv+1)+' is a trick made from sound 1, so this cuts sound 1.':'Drag the yellow ends to cut off the start or the finish.';
 if(!P&&cutBusy!==id){cutBusy=id;shapeOf(id).then(x=>{if(cutBusy===id)cutBusy='';if(x&&cur()&&cutId()===id)drawCut()})}
 if(!w)return;c.width=Math.round(w*k);c.height=Math.round(H*k);const g=c.getContext('2d');g.scale(k,k);const N=160,s=w/N;
 for(let i=0;i<N;i++){const h=Math.max(3,Math.sqrt(P?.pk[i]||0)*(H-16)),on=(i+.5)/N>=a&&(i+.5)/N<=z;g.fillStyle=on?'#17c3b2':'#5a3785';g.fillRect(i*s+s*.15,(H-h)/2,s*.7,h)}
 g.fillStyle='rgba(255,243,209,.45)';for(let i=1;i<n;i++)g.fillRect(i*w/n-1,0,2,H);
 g.fillStyle='#ffc629';for(const[x,e]of[[a,0],[z,1]]){const X=Math.max(0,Math.min(w-4,x*w-2));g.fillRect(X,0,4,H);g.beginPath();g.arc(Math.max(9,Math.min(w-9,x*w)),H/2,9,0,7);g.fill()}}
// Only this part loops: the points sit on bar lines, so it stays with the beat
function setCut(a,z,which){const q=slot(cur(),S.mv);if(q.part){const n=q.full,r=x=>Math.round(x*n);let i=r(a),j=r(z);if(j<=i){if(which===0)i=j-1;else j=i+1}if(i<0){i=0;j=1}if(j>n){j=n;i=n-1}a=i/n;z=j/n;q.bars=j-i;$('bars').value=q.bars}
 else if(z-a<.02){if(which===0)a=Math.max(0,z-.02);else z=Math.min(1,a+.02);if(z-a<.0199){a=Math.min(a,.98);z=Math.max(z,.02)}}
 if(a>0)q.a=a;else delete q.a;if(z<1)q.b=z;else delete q.b;drawCut()}
async function cutDone(){const id=cutId(),q=slot(cur(),S.mv);stopHear();save();if(ac){if(!bufs[id])await loadSounds();await cook(id);rejoin(id)}
 const L=pks[id]?.len;$('tip').textContent=!isCut(q)?'Playing the whole recording.':q.part?'Only this part plays now, and it starts over after '+many(q.bars,'bar')+'.':'Cut. The rest stays in time with the beat.'+(L?' You kept '+Math.round((((q.b??1)-(q.a||0))*L)*10)/10+' of '+Math.round(L*10)/10+' seconds.':'')}
for(const[i,w]of[['ca',0],['cb',1]]){$(i).oninput=()=>{const q=slot(cur(),S.mv);setCut(w?q.a||0:+$('ca').value,w?+$('cb').value:q.b??1,w)};$(i).onchange=cutDone}
$('cpart').onchange=e=>{const q=slot(cur(),S.mv);if(e.target.value){q.full=q.bars;q.part=1;setCut(q.a||0,q.b??1,1)}else{q.bars=q.full||q.bars;delete q.full;delete q.part;$('bars').value=q.bars;drawCut()}cutDone()};
$('cfull').onclick=()=>{const q=slot(cur(),S.mv);if(q.full)q.bars=q.full;for(const k of['a','b','part','full'])delete q[k];$('bars').value=q.bars;drawCut();cutDone()};
{let grab=null;const c=$('cwave'),at=e=>{const r=c.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))};
 c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);const q=slot(cur(),S.mv),x=at(e),a=q.a||0,z=q.b??1;grab=Math.abs(x-a)<Math.abs(x-z)||x<a?0:1;setCut(grab?a:x,grab?x:z,grab)};
 c.onpointermove=e=>{if(grab===null)return;const q=slot(cur(),S.mv),x=at(e);setCut(grab?q.a||0:x,grab?x:q.b??1,grab)};
 c.onpointerup=c.onpointercancel=()=>{if(grab===null)return;grab=null;cutDone()};c.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false})}
// Plays just what is left, once
let hearing1=null;function stopHear(){const h=hearing1;hearing1=null;if(h)try{h.stop()}catch{}$('chear').textContent='Hear it'}
$('chear').onclick=async()=>{if(hearing1)return stopHear();audio();if(solo)setSolo(false);stop();const b=cur(),v=S.mv,id=cutId();if(!bufs[id])await loadSounds();const x=bufs[id];if(!x){$('tip').textContent='That recording is not saved in this browser.';return}await cook(id);if(cur()!==b||S.mv!==v||hearing1||timer)return;
 const q=slot(b,v),B=(wants(loopM(id))&&x.k||x).b,o=ac.createBufferSource(),D=B.duration,p=q.part?0:(q.a||0)*D,len=q.part?D:((q.b??1)-(q.a||0))*D;o.buffer=B;o.playbackRate.value=D/(q.bars*cycP()*d());o.connect(hv().g);o.start(ac.currentTime+.01,p,len);hearing1=o;$('chear').textContent='Stop';o.onended=()=>{o.disconnect();if(hearing1===o)stopHear()}};
$('ltune').onchange=async e=>{const b=cur(),v=S.mv,q=slot(b,v),x=e.target.value,id=takeId(b.id,own1(b,v)?v:0);if(x)q.tune=x;else delete q.tune;save();if(!x){cook(id);rejoin(id);$('tip').textContent='Auto-tune is off. This is what you recorded.';return}
 $('tip').textContent='Tuning…';audio();if(!bufs[id])await loadSounds();if(!bufs[id]){$('tip').textContent='That recording is not saved in this browser.';return}await cook(id);if(cur()===b&&S.mv===v&&q.tune===x)$('tip').textContent={soft:'Auto-tune: gentle. It slides toward the right notes.',hard:'Auto-tune: strong. It snaps to the notes of your song.',robot:'Robot voice: every word on one note.'}[x]};
$('off').onchange=e=>{const x=+e.target.value,q=slot(cur(),S.mv);if(x)q.off=x;else delete q.off;for(const v of voices)if(v?.id===S.cur)v.first=true;save();$('tip').textContent=x?'Plays '+Math.round(Math.abs(x)*1000)+' thousandths of a second '+(x<0?'earlier.':'later.'):'Back to where it was recorded.'};
for(const[i,k]of[['ap','p'],['as','s'],['ao','o'],['ag','g']])$(i).onchange=e=>{push();cur().pats[S.mv][k]=i==='ao'||i==='ag'?+e.target.value:e.target.value;all()};
$('ap').innerHTML=Object.entries(APAT).map(([k,t])=>`<option value="${k}">${t}</option>`).join('');$('as').innerHTML=Object.entries(ARH).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');
$('div').innerHTML=Object.entries(DIVS).map(([k,t])=>`<option value="${k}">${t}</option>`).join('');
// Notes move to the closest square of the new grid
$('div').onchange=e=>{const b=cur(),a=divOf(b,S.mv),z=+e.target.value;push();const p=b.pats[S.mv];for(const r in p){const o=[];if(r==='Y'){for(let i=0;i<p.Y.length;i++)if(p.Y[i]==='x'){let e=i;while(p.Y[e]==='x')e++;const f=Math.round(i*z/a),g=Math.max(f+1,Math.round(e*z/a));for(let j=f;j<g;j++)o[j]='x';i=e}}else [...p[r]].forEach((c,i)=>{if(c==='.')return;const q=Math.floor(i/a),j=q*z+Math.min(z-1,Math.round(i%a*z/a));o[j]=c});p[r]=Array.from({length:Math.max(16,o.length)},(_,i)=>o[i]||'.').join('')}
 b.div=[0,1,2,3].map(v=>v===S.mv?z:divOf(b,v));half=0;all()};
for(const e of document.querySelectorAll('.sig')){e.innerHTML=Object.entries(SIGS).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');e.onchange=()=>{S.sig=e.value;save();half=0;drawSig();drawGrid();cookAll();talk('Now in '+S.sig+'.'+(timer?' It changes on the next bar.':''))}}
const drawSig=()=>{for(const e of document.querySelectorAll('.sig'))e.value=S.sig;drawLights();$('swing').disabled=S.sig==='6/8'};
$('fol').onchange=e=>{cur().fol=+e.target.value;save()};
const flip=(p)=>Math.random()<p?'x':'.';
function surprise(kind){if(kind==='tune'){let y=3+Math.floor(Math.random()*4);const o=[];for(let k=0;k<16;k++){if(Math.random()<(k%4===0?.9:k%2===0?.6:.15)){o.push(y);y=Math.max(0,Math.min(7,y+[-2,-1,-1,1,1,2][Math.floor(Math.random()*6)]))}else o.push('.')}return mel(o.join(''))}
 const m=f=>Array.from({length:16},(_,k)=>f(k)).join('');return{k:m(k=>k===0?'x':flip(k%4===0?.45:k%2===0?.25:.08)),[Math.random()<.5?'s':'c']:m(k=>k%8===4?'x':flip(k===15?.3:.04)),h:m(k=>flip(k%2===0?.9:.25)),[['o','b','t','a'][Math.floor(Math.random()*4)]]:m(k=>flip(k%4===2?.4:.08))}}
const mel=s=>{const p={};[...s].forEach((c,k)=>{if(c==='.')return;const a=(p[c]||'................').split('');a[k]='x';p[c]=a.join('')});return p};
$('preset').onchange=e=>{const x=e.target.value,tu=cur().kind==='tune',p=x==='Surprise me'?surprise(cur().kind):tu?MEL[x]&&mel(MEL[x]):PRE[x];if(p){push();const b=cur(),o=b.pats[S.mv];b.pats[S.mv]=refit(p);b.div=[0,1,2,3].map(v=>v===S.mv?4:divOf(b,v));for(const k of b.smp||[])if(o[k])b.pats[S.mv][k]=o[k];all()}e.target.value=''};
$('put').onclick=()=>{place(S.cur);const on=S.stage.some(s=>s?.id===S.cur);$('tip').textContent=on?'On stage.'+when():$('say').textContent;drawGrid()};
$('listen').onclick=()=>setSolo(!solo);
$('rec').onclick=()=>{recOn=!recOn;if(recOn&&!solo)setSolo(true);$('tip').textContent=recOn?'Recording. Tap the names on the left in time and each hit snaps to the grid.':'Recording is off.';drawGrid()};
$('undo').onclick=()=>{const u=undo.pop();if(!u)return;const[id,p,sm,dv]=JSON.parse(u),b=S.beats.find(x=>x.id===id);if(b){b.pats=p;if(dv)b.div=dv;else delete b.div;if(sm)b.smp=sm.filter(smpl);else delete b.smp;S.cur=id}all()};
$('clr').onclick=()=>{push();cur().pats[S.mv]={};all()};
$('copy').onclick=()=>{push();const m=(S.mv+1)%4;cur().pats[m]={...cur().pats[S.mv]};const dv=divOf(cur(),S.mv);cur().div=[0,1,2,3].map(v=>v===m?dv:divOf(cur(),v));S.mv=m;resolo();$('tip').textContent=`Copied to sound ${m+1}. Change something so tapping the figure does something new.`;all()};
let sure=0;$('del').onclick=()=>{if(Date.now()-sure>3000){sure=Date.now();$('del').textContent='Tap again to delete';setTimeout(()=>$('del').textContent='Delete',3000);return}
 sure=0;const id=S.cur,gone=takesOf(cur());if(solo)setSolo(false);forget(id);for(const a of gone)if(a!==id){delete bufs[a];store('readwrite',s=>s.delete(a)).catch(()=>{})}S.beats=S.beats.filter(b=>b.id!==id);undo=[];store('readwrite',s=>s.delete(id)).catch(()=>{});S.cur=S.beats[0]?.id||null;S.mv=0;all()};
// ---------- auto-tune and beat sync ----------
// Makes a new copy of the trimmed sample. The recording itself is never changed.
// It finds the pitch of the voice, then rebuilds the sound from tiny slices placed closer together or farther apart, so pitch and timing move separately.
// This runs in a worker, so it can't use anything outside itself.
function cookPCM({x,sr,tune,key,grid,steps,len}){
 const N=x.length,D=Math.max(1,Math.round(sr/11025)),fs=sr/D,M=Math.floor(N/D),z=new Float32Array(M);for(let i=0;i<M;i++){let a=0;for(let j=0;j<D;j++)a+=x[i*D+j];z[i]=a/D}
 const hop=Math.max(1,Math.round(fs*.01)),W=Math.round(fs*.028),lo=Math.floor(fs/800),hi=Math.ceil(fs/70),F=Math.max(1,Math.ceil(M/hop)),raw=new Float32Array(F),en=new Float32Array(F),df=new Float32Array(hi+2);let top=0;
 for(let j=0;j<F;j++){let e=0,c=0;for(let i=j*hop;i<Math.min(M,(j+1)*hop);i++){e+=z[i]*z[i];c++}en[j]=Math.sqrt(e/(c||1));top=Math.max(top,en[j])}
 for(let j=0;j<F;j++){const s=Math.floor(j*hop-(W+hi)/2);if(en[j]<top*.05||s<0||s+W+hi+1>=M)continue;let run=0,best=0,bv=1;
  for(let t=1;t<=hi;t++){let a=0;for(let i=0;i<W;i++){const q=z[s+i]-z[s+i+t];a+=q*q}run+=a;df[t]=run?a*t/run:1}
  for(let t=lo;t<hi;t++)if(df[t]<.15&&df[t]<=df[t+1]){best=t;bv=df[t];break}
  if(!best)for(let t=lo;t<hi;t++)if(df[t]<bv){bv=df[t];best=t}
  if(best&&bv<.32){const a=df[best-1]??1,b=df[best],c=df[best+1],k=a-2*b+c;raw[j]=fs/(best+(k>0?Math.max(-.5,Math.min(.5,(a-c)/(2*k))):0))}}
 // The start and end are too short to measure, so they borrow the closest answer
 const f0=new Float32Array(F);for(let j=0;j<F;j++){const a=[];for(let k=-2;k<=2;k++)if(raw[j+k]>0)a.push(raw[j+k]);f0[j]=a.length>1||raw[j]?a.sort((p,q)=>p-q)[a.length>>1]:0}
 const edge=Math.ceil((W+hi)/2/hop)+1;for(let j=Math.min(edge,F-1);j>=0;j--)if(!f0[j]&&f0[j+1]&&en[j]>=top*.05)f0[j]=f0[j+1];for(let j=Math.max(1,F-edge);j<F;j++)if(!f0[j]&&f0[j-1]&&en[j]>=top*.05)f0[j]=f0[j-1];
 // Where each moment's pitch should go
 const ratio=new Float32Array(F).fill(1),midi=f=>69+12*Math.log2(f/440),on=[0,2,3,5,7,8,10],near=m=>{let b=0,bd=99;for(let k=Math.floor(m)-2;k<=m+3;k++)if(on.includes(((k-key)%12+12)%12)&&Math.abs(k-m)<bd){bd=Math.abs(k-m);b=k}return b};
 if(tune){const v=[...f0].filter(f=>f>0).map(midi).sort((a,b)=>a-b),mid=v[v.length>>1]||60,root=Math.round((mid-key)/12)*12+key;let held=null,sm=0;
  for(let j=0;j<F;j++){if(!f0[j]){held=null;continue}const m=midi(f0[j]);if(tune==='robot'){ratio[j]=2**((root-m)/12);continue}
   // Pick the note from the average nearby, and only change when another is clearly closer, so a wobbly voice doesn't flip
   let u=0,c=0;for(let k=Math.max(0,j-6);k<=Math.min(F-1,j+6);k++)if(f0[k]&&Math.abs(midi(f0[k])-m)<1.5){u+=midi(f0[k]);c++}u/=c;const g=near(u);if(held===null||Math.abs(u-held)-Math.abs(u-g)>.6)held=g;
   const go=held-m;sm=tune==='soft'?(j&&f0[j-1]?sm+(go*.8-sm)*.12:go*.4):go;ratio[j]=2**(sm/12)}}
 // Beat sync: every new word or hit moves to the closest step
 const T=N/sr;let a=[[0,0],[T,len||T]];if(grid){const S=steps||Math.max(1,Math.round(T/grid)),q=S*grid/T;a=[[0,0]];let last=0,wait=9;
  for(let j=3;j<F-3;j++){let p=0;for(let k=2;k<7;k++)p+=en[Math.max(0,j-k)]/5;wait++;if(en[j]>top*.15&&en[j]>p*1.7&&en[j]>=en[j-1]&&wait>8){const t=Math.max(.001,(j-1)*hop/fs),g=Math.round(t*q/grid);wait=0;const w=a[a.length-1],st=(g*grid-w[1])/(t-w[0])/q;if(g>last&&g<S&&st>.4&&st<2.5){a.push([t,g*grid]);last=g}}}
  a.push([T,S*grid])}
 let seg=0;const back=t=>{while(seg<a.length-2&&t>=a[seg+1][1])seg++;const[p,q]=[a[seg],a[seg+1]];return p[0]+(t-p[1])*(q[0]-p[0])/(q[1]-p[1])};
 // Mark every pulse of the voice
 const at=t=>Math.min(F-1,Math.floor(t/D/hop)),marks=[];let t=0,was=false;
 while(t<N){const n=at(t),f=f0[n];if(f){const P=sr/f,s=was?.15:.5;let b=Math.round(t),bv=-9;for(let i=Math.max(0,Math.round(t-P*s));i<Math.min(N,t+P*s);i++)if(x[i]>bv){bv=x[i];b=i}if(marks.length&&b<=marks[marks.length-1].t)b=Math.round(marks[marks.length-1].t+P);marks.push({t:b,P,v:true,q:ratio[n]});t=b+P;was=true}else{const P=sr*.009;marks.push({t:Math.round(t),P,v:false});t+=P;was=false}}
 // Lay the slices down again
 const O=Math.max(1,Math.round(a[a.length-1][1]*sr)),y=new Float32Array(O),w=new Float32Array(O);let o=0,k=0;
 while(o<O){const i=back(o/sr)*sr;while(k<marks.length-1&&Math.abs(marks[k+1].t-i)<=Math.abs(marks[k].t-i))k++;const m=marks[k],h=Math.max(2,Math.round(m.P)),c=m.v?m.t:Math.round(i+(grid||len?(Math.random()-.5)*m.P*.5:0)),p=Math.round(o);
  for(let j=-h;j<h;j++){const u=p+j,s=c+j;if(u<0||u>=O)continue;const g=.5+.5*Math.cos(Math.PI*j/h);w[u]+=g;if(s>=0&&s<N)y[u]+=x[s]*g}
  o+=Math.max(8,m.v?m.P/m.q:m.P)}
 const fd=Math.min(O>>1,Math.round(sr*.003));for(let i=0;i<O;i++){y[i]/=Math.max(.35,w[i]);if(i<fd)y[i]*=i/fd;if(O-i<fd)y[i]*=(O-i)/fd}
 return y}
let cookW,cookN=0;const cookQ={},cooking={},TUNES=['soft','hard','robot'],SYNCS=['auto','4','8','bar','bar2'];
const wants=m=>!!(m.tune||m.sync||m.cut),isCut=q=>(q.a||0)>0||(q.b??1)<1,cookSig=m=>[m.a,m.b,m.tune||'',m.tune?S.key:'',m.sync||'',m.sync||m.bars&&m.tune?S.bpm+S.sig:'',m.bars||'',m.part||''].join();
// A tuned solo is also stretched to its bars, so its notes stay right when the tempo changes
const loopM=id=>{const[a,v]=String(id).split('_'),f=S.beats.find(b=>b.id===a&&b.kind==='audio'),q=f&&(v?own1(f,+v):f);return q?{a:q.a||0,b:q.b??1,cut:isCut(q),part:q.part,tune:q.tune,bars:q.bars}:null};
// A solo between its start and end points. What was cut off is silent, or left out completely if only this part should loop.
function cutBuf(b,m){const N=b.length,sr=b.sampleRate,lo=Math.floor(m.a*N),hi=Math.ceil(m.b*N),s=m.part?lo:0,L=Math.max(64,(m.part?hi:N)-s),F=sr*.004,C=b.numberOfChannels,o=ac.createBuffer(C,L,sr),r=ac.createBuffer(C,L,sr);
 for(let c=0;c<C;c++){const x=b.getChannelData(c),y=new Float32Array(L);for(let i=Math.max(lo,s);i<Math.min(hi,s+L);i++)y[i-s]=x[i]*Math.min(1,lo?(i-lo)/F:1,hi<N?(hi-1-i)/F:1);o.copyToChannel(y,c);r.copyToChannel(y.slice().reverse(),c)}return{b:o,r}}
let bufN=0;function cookLoops(){for(const f of S.beats)for(const id of takesOf(f)){const m=loopM(id);if(m&&wants(m))cook(id)}}
function runCook(job){if(cookW===undefined)try{cookW=new Worker(URL.createObjectURL(new Blob(['onmessage=e=>{let y=null;try{y=('+cookPCM.toString()+')(e.data)}catch(x){}postMessage({n:e.data.n,y})}'],{type:'text/javascript'})));cookW.onmessage=e=>{cookQ[e.data.n]?.(e.data.y);delete cookQ[e.data.n]};cookW.onerror=()=>{cookW=null;for(const k in cookQ){cookQ[k](null);delete cookQ[k]}}}catch{cookW=null}
 return new Promise(r=>{if(!cookW)return setTimeout(()=>{try{r(cookPCM(job))}catch{r(null)}},0);job.n=++cookN;cookQ[job.n]=r;cookW.postMessage(job)})}
// Until the new copy is ready, the old one keeps playing
async function cook(id){const m=smpl(id)||loopM(id),x=bufs[id];if(!m||!x||!ac)return;if(!wants(m)){delete x.k;delete cooking[id];return}const g=cookSig(m)+'|'+(x.n||(x.n=++bufN));if(x.k?.g===g||cooking[id]===g)return cooking[id+'p'];if(m.bars&&!m.tune){delete cooking[id];x.k={g,...cutBuf(x.b,m)};rejoin(id);return}cooking[id]=g;
 return cooking[id+'p']=(async()=>{const b=m.bars?cutBuf(x.b,m).b:x.b,s=m.bars?0:Math.floor(m.a*b.length),L=Math.max(64,Math.min(m.bars?b.length:Math.floor((m.b-m.a)*b.length),m.bars?1/0:b.sampleRate*20)),want=m.bars?m.bars*cycP()*d():0,D=new Float32Array(L);for(let c=0;c<b.numberOfChannels;c++){const q=b.getChannelData(c);for(let i=0;i<L;i++)D[i]+=(q[s+i]||0)/b.numberOfChannels}
  const cy=cycP(),y=await runCook({x:D,sr:b.sampleRate,tune:m.tune||'',key:S.key,grid:m.sync?d()*(S.sig==='6/8'?4/3:1):0,steps:m.sync==='auto'||!m.sync?0:{4:4,8:8,bar:cy,bar2:cy*2}[m.sync]*(S.sig==='6/8'?.75:1),len:want&&Math.abs(want*b.sampleRate/L-1)>.002?want:0});
  if(cooking[id]!==g)return;delete cooking[id];if(!y){talk('That sound could not be tuned.');x.k={g,b:x.b,r:x.r};return}
  const mkb=q=>{const o=ac.createBuffer(1,q.length,b.sampleRate);o.copyToChannel(q,0);return o};x.k={g,b:mkb(y),r:mkb(y.slice().reverse())};if(m.bars)rejoin(id)})()}
// Swaps a changed solo in at the next step, right where it already is
function rejoin(id){const a=id.split('_')[0];for(const v of voices)if(v?.id===a)v.first=true}
let cookT;function cookAll(){clearTimeout(cookT);cookT=setTimeout(()=>{cookLoops();for(const m of S.samples)if(wants(m))cook(m.id)},350)}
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
 $('chips').innerHTML=S.samples.map(m=>`<button class="b${ed===m.id?' on':''}" data-m="${m.id}" aria-pressed="${ed===m.id}">${esc(m.name)}${using(b,m.id)?' ✓':''}</button>`).join('')+(mic?`<button class="b hot rec" data-mic="1">${recd?'Stop recording':'Record a sample'}</button>`:'')+'<button class="b" data-load="1">Load a sample</button>'+(mic?'<button class="b" data-solo="1">Record a solo over many bars</button>':'');
 $('sed').hidden=!ed;if(!ed)return;const m=smpl(ed);
 for(const[i,k]of[['sa','a'],['sb','b'],['sp','p'],['sg','g']])$(i).value=m[k];if(document.activeElement!==$('sname'))$('sname').value=m.name;
 $('stune').value=m.tune||'';$('ssync').value=m.sync||'';$('srev').classList.toggle('on',!!m.rev);$('spL').textContent='Pitch '+(m.p>0?'+':'')+m.p;
 $('suse').textContent=b.kind!=='drum'?(using(b,ed)?'Playing these notes':'Play notes with it'):using(b,ed)?'Take out of beat':'Add to beat';wave()}
function wave(){const c=$('wave'),m=smpl(ed),w=c.clientWidth,H=110,k=devicePixelRatio||1;if(!m||!w)return;c.width=w*k;c.height=H*k;const g=c.getContext('2d');g.scale(k,k);const x=bufs[ed];
 if(!x){audioReady();return}const D=x.b.getChannelData(0),st=D.length/w;let pk=.01;for(let i=0;i<D.length;i+=7)pk=Math.max(pk,Math.abs(D[i]));
 for(let i=0;i<w;i+=3){let v=0;const e=(i+3)*st,q=Math.max(1,Math.floor(st/60));for(let j=Math.floor(i*st);j<e;j+=q)v=Math.max(v,Math.abs(D[j]||0));const h=Math.max(2,v/pk*(H-24));g.fillStyle=i/w>=m.a&&i/w<=m.b?'#ffc629':'#7a55a8';g.fillRect(i,(H-h)/2,2,h)}
 if(pk<=.01&&loudest(x.b)<HUSH){g.fillStyle='#fff3d1';g.font='500 16px Rubik,sans-serif';g.textAlign='center';g.fillText('This one is silent. Delete it and try again.',w/2,28)}
 g.fillStyle='#ff3b5c';for(const p of[m.a,m.b]){const X=Math.min(w-4,Math.max(0,p*w-2));g.fillRect(X,0,4,H);g.beginPath();g.arc(X+2,H/2,9,0,7);g.fill()}}
let asked=null;const audioReady=()=>{if(asked===ed||!ac)return;asked=ed;const id=ed;loadSounds().then(()=>{if(bufs[id]&&ed===id)wave()})};
function setTrim(k,v){const m=smpl(ed);if(!m)return;m[k]=k==='a'?Math.max(0,Math.min(v,m.b-.01)):Math.min(1,Math.max(v,m.a+.01));$('s'+k).value=m[k];wave()}
for(const k of['a','b'])$('s'+k).oninput=e=>setTrim(k,+e.target.value);
for(const i of['sa','sb','sp','sg'])$(i).onchange=()=>{save();hearCut()};
// After a change, wait for the tuned copy so what you hear is the new sound
const hearCut=async()=>{const id=ed;audio();if(!bufs[id])await loadSounds();await cook(id);hearS(id,0)};
for(const[i,k,T]of[['stune','tune',{'':'Auto-tune is off.',soft:'Auto-tune: gentle. It slides toward the right notes.',hard:'Auto-tune: strong. It snaps to the notes of your song.',robot:'Robot voice: every word on one note.'}],['ssync','sync',{'':'Beat sync is off.',auto:'Synced. Every word lands on the beat.'}]])$(i).onchange=async e=>{const m=smpl(ed),x=e.target.value;if(x)m[k]=x;else delete m[k];save();$('tip').textContent='Working on it…';await hearCut();$('tip').textContent=T[x]||'Synced, and stretched to fit exactly.'};
$('sp').oninput=e=>{smpl(ed).p=+e.target.value;$('spL').textContent='Pitch '+(e.target.value>0?'+':'')+e.target.value};$('sg').oninput=e=>{smpl(ed).g=+e.target.value};
let grab=null;const wx=e=>{const q=$('wave').getBoundingClientRect();return(e.clientX-q.left)/q.width};
$('wave').onpointerdown=e=>{const m=smpl(ed),x=wx(e);grab=Math.abs(x-m.a)<Math.abs(x-m.b)?'a':'b';$('wave').setPointerCapture(e.pointerId);setTrim(grab,x)};
$('wave').onpointermove=e=>{if(grab)setTrim(grab,wx(e))};
$('wave').onpointerup=()=>{if(grab){grab=null;save();hearCut()}};$('wave').onpointercancel=()=>{grab=null;save()};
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
async function drawMics(L='micL',P='micpick'){let a=[];try{a=(await navigator.mediaDevices.enumerateDevices()).filter(m=>m.kind==='audioinput'&&m.deviceId&&m.label)}catch{}$(L).hidden=a.length<2;$(P).innerHTML=a.map(m=>'<option value="'+esc(m.deviceId)+'">'+esc(m.label)+'</option>').join('');$(P).value=a.some(m=>m.deviceId===micId)?micId:a[0]?.deviceId||''}
$('micpick').onchange=e=>{micId=e.target.value;try{localStorage.setItem(MICKEY,micId)}catch{}if(recd){recd.again={id:micId,echo:false,picked:true,locked:true};recd.stop()}};
const sess=x=>{try{navigator.audioSession.type=x}catch{}};
async function openMic(t){let locked=t?!!t.locked:!!micId;sess('play-and-record');
 const ask=id=>navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!!t?.echo,noiseSuppression:false,autoGainControl:true,...(id?{deviceId:locked?{exact:id}:{ideal:id}}:{})}});let st;try{st=await ask(t?.id||micId)}catch(x){if(x?.name!=='OverconstrainedError'||t?.id)throw x;micId='';locked=false;st=await ask('')}
 if(!t?.id&&!micId){const id=await realMic(st);if(id){st.getTracks().forEach(x=>x.stop());st=await ask(id)}}return{st,locked}}
const micTrouble=x=>({NotFoundError:'No microphone was found. Plug one in, or use Load a sample.',OverconstrainedError:'That microphone could not be opened. Pick another one and record again.',NotReadableError:'Another app is using the microphone. Close it, then try again.'}[x?.name]||'The microphone is blocked. Allow it for this page in your browser, or use Load a sample.');
async function record(t){if(recd){recd.stop();return}audio();micOn=true;if(hum)hum.pause();if(solo)setSolo(false);stop();
 try{const{st,locked}=await openMic(t);
  const R=recd=new MediaRecorder(st),parts=[],inp=st.getAudioTracks()[0]?.getSettings?.()||{};R.mic=inp.deviceId;R.group=inp.groupId;R.locked=locked;R.echo=!!t?.echo;R.track=st.getAudioTracks()[0];R.label=R.track?.label||'the microphone';if(t&&!t.picked)R.tries=tries;
  R.ondataavailable=e=>parts.push(e.data);R.onstop=async()=>{recd=null;micOn=false;$('micbox').hidden=!R.again;st.getTracks().forEach(t=>t.stop());sess('playback');if(R.again)return record(R.again);
   try{const data=await new Blob(parts,{type:R.mimeType}).arrayBuffer(),b=await unpackSound(ac,data.slice(0));if(loudest(b)<HUSH){$('tip').textContent='That recording was silent, so it was not added. '+MUTE;$('micbox').hidden=$('micL').hidden;$('msay').textContent='Pick a microphone, then record again.'}else{if(R.mic&&R.mic!=='default'&&t){micId=R.mic;try{localStorage.setItem(MICKEY,micId)}catch{}}await addSample(data,'Mic '+(S.samples.length+1))}}catch{$('tip').textContent='That recording did not work. Try again.'}drawSmp()};
  R.start();setTimeout(()=>{if(recd===R)R.stop()},10000);$('micbox').hidden=false;$('msay').textContent=t&&!t.picked?'Trying another way…':'Listening… make a sound!';$('tip').textContent='Recording, up to 10 seconds.';drawSmp();listenIn(st,R);drawMics().then(()=>{if(recd===R&&[...$('micpick').options].some(o=>o.value===R.mic))$('micpick').value=R.mic})}catch(x){if(recd)try{recd.stop()}catch{}recd=null;micOn=false;sess('playback');$('micbox').hidden=true;$('tip').textContent=micTrouble(x);drawSmp()}}
const loudest=b=>{let p=0;for(let c=0;c<b.numberOfChannels;c++)for(const v of b.getChannelData(c))p=Math.max(p,Math.abs(v));return p};
// ---------- solos: a recording as long as 8 bars that only starts over when it is finished ----------
// The microphone is captured on the same clock as the music, so bar 1 of the solo is exactly bar 1.
let take=null,takeOn=false,goal=null; // goal is the guy and sound being recorded, or null for a new guy
const TRICK=['','Muffled','First beat','Backwards'];
const tsay=t=>{if($('tsay').textContent!==t)$('tsay').textContent=t};
function showTake(on,to=null){if(take)return;const was=takeOn,f=to&&fig(to.id);takeOn=on;goal=on&&f?to:null;
 if(on){$('tname').textContent=goal?'Record sound '+(to.v+1)+' for '+f.name:'Record a solo';$('tover').textContent=!goal?'':!to.v?'This takes the place of sound 1. Any trick sounds will use the new one.':own1(f,to.v)?'This takes the place of the sound '+(to.v+1)+' he has now.':'His other sounds stay as they are.';if(goal){const q=slot(f,to.v),n=q.full||q.bars;$('tbars').value=[1,2,4,8].includes(n)?n:4}}
 $('take').hidden=!on;if(on||was)drawGrid();if(on){tsay('Tap Record. You get one bar to get ready.');$('trec').textContent='Record';drawTake();drawMics('tmicL','tmic')}}
$('again').onclick=()=>{if(recd)return;showTake(true,{id:S.cur,v:S.mv});$('trec').scrollIntoView({block:'center'})};
let sureE='';$('tclr').onclick=()=>{const b=cur(),v=S.mv,k=takeId(b.id,v);if(!own1(b,v))return;if(sureE!==k){sureE=k;$('tclr').textContent='Tap again to erase';setTimeout(()=>{if(sureE===k){sureE='';drawGrid()}},3000);return}
 sureE='';stopHear();delete pks[k];delete b.more[v];if(!Object.keys(b.more).length)delete b.more;delete bufs[k];store('readwrite',s=>s.delete(k)).catch(()=>{});for(const x of voices)if(x?.id===b.id&&x.v===v)x.first=true;all();$('tip').textContent='Erased. Sound '+(v+1)+' is made from sound 1 again.'};
$('tmic').onchange=e=>{micId=e.target.value;try{localStorage.setItem(MICKEY,micId)}catch{}};
$('tbars').innerHTML=[1,2,4,8].map(x=>'<option value="'+x+'"'+(x===4?' selected':'')+'>'+x+(x>1?' bars':' bar')+'</option>').join('');$('tbars').onchange=()=>drawTake();
async function tap(src,got){const quietG=ac.createGain();quietG.gain.value=0;quietG.connect(ac.destination);let node; // Safari only runs parts that lead to the speakers
 if(ac.audioWorklet&&self.AudioWorkletNode){if(!ac.tapReady){ac.tapReady=ac.audioWorklet.addModule(URL.createObjectURL(new Blob(['registerProcessor("tap",class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(2048);this.n=0}process(i){const c=i[0][0];if(!this.n)this.t=currentFrame;if(c)this.b.set(c,this.n);else this.b.fill(0,this.n,this.n+128);this.n+=128;if(this.n>=2048){this.port.postMessage([this.t,this.b.slice()]);this.n=0}return true}})'],{type:'text/javascript'})));ac.tapReady.catch(()=>{ac.tapReady=null})}
  await ac.tapReady;node=new AudioWorkletNode(ac,'tap');node.port.onmessage=e=>got(e.data[0],e.data[1])}
 else{node=ac.createScriptProcessor(4096,1,1);node.onaudioprocess=e=>got(Math.round(((e.playbackTime||ac.currentTime+4096/ac.sampleRate)-8192/ac.sampleRate)*ac.sampleRate),e.inputBuffer.getChannelData(0).slice())}
 src.connect(node);node.connect(quietG);return()=>{src.disconnect();node.disconnect();quietG.disconnect();if(node.port)node.port.onmessage=null}}
function closeTake(T){take=null;micOn=false;T.off?.();T.st?.getTracks().forEach(x=>x.stop());T.clk?.disconnect();sess('playback');glide(stageB.out.gain,1,.015);$('trec').textContent='Record';for(const i of['tbars','thear','tmic'])$(i).disabled=false}
function dropTake(why){const T=take;if(!T)return;closeTake(T);tsay(why);drawTake()}
$('trec').onclick=async()=>{if(take){if(timer)stop();else dropTake('Stopped. Nothing was kept.');return}
 audio();setSolo(false);stop();const T=take={...goal,bars:+$('tbars').value,quiet:$('thear').value==='quiet'};micOn=true;if(hum)hum.pause();$('trec').textContent='Stop';tsay('Opening the microphone…');for(const i of['tbars','thear','tmic'])$(i).disabled=true;
 try{const{st}=await openMic({echo:!T.quiet,locked:!!micId});T.st=st;if(take!==T){st.getTracks().forEach(x=>x.stop());return}
  drawMics('tmicL','tmic').then(()=>{const id=st.getAudioTracks()[0]?.getSettings?.().deviceId;if([...$('tmic').options].some(o=>o.value===id))$('tmic').value=id});
  T.off=await tap(ac.createMediaStreamSource(st),(f,x)=>{if(take===T&&T.pcm)hearTake(T,f,x)});if(take!==T){T.off();return}
  const R=ac.sampleRate,lead=cycP()*d();if(T.quiet)glide(stageB.out.gain,0,.015);start(lead);
  // What he plays on the beat arrives a moment late: the sound takes time to come out, and his voice takes time to come in
  const inn=st.getAudioTracks()[0]?.getSettings?.().latency,lat=Math.min(.3,(ac.outputLatency||ac.baseLatency||.02)+(typeof inn==='number'?inn:.015));
  T.t0=ac.currentTime+.08+lead;if(n===0)T.t0=next;T.len=T.bars*cyc*d();T.from=Math.round((T.t0+lat)*R);T.pcm=new Float32Array(Math.round(T.len*R));T.pk=Array(96).fill(0);
  T.clk=ac.createGain();T.clk.connect(hp);const beats=Math.ceil(cyc/4),empty=!S.stage.some(s=>s&&s.id!==T.id),clicks=!T.quiet&&empty?beats*T.bars:0;
  for(let b=-beats;b<clicks;b++){const q=((b%beats)+beats)%beats,bar=Math.floor(b/beats),t=T.t0+(bar*cyc+q*4)*d();tone(t,'square',q?1100:1650,q?1100:1650,.01,.22,.05,T.clk)}
  const step=()=>{if(take!==T)return;const s=ac.currentTime-T.t0;tsay(s<0?'Get ready… '+Math.max(1,Math.ceil(-s/(4*d()))):'Go! Bar '+Math.min(T.bars,1+Math.floor(s/(cyc*d())))+' of '+T.bars);drawTake(s/T.len);requestAnimationFrame(step)};step()}
 catch(x){if(take!==T)return;const t=x?.name&&/NotFound|Overconstrained|NotReadable|NotAllowed|Security/.test(x.name)?micTrouble(x).replace(', or use Load a sample',''):'That did not work. Try again.';if(timer)stop();dropTake(t);tsay(t)}};
function hearTake(T,f,x){const N=T.pcm.length,at=f-T.from;let p=0;for(let i=0;i<x.length;i++){const k=at+i;if(k>=0&&k<N){T.pcm[k]=x[i];p=Math.max(p,Math.abs(x[i]))}}
 const c=Math.floor((at+x.length/2)/N*96);if(c>=0&&c<96)T.pk[c]=Math.max(T.pk[c],p);if(at+x.length>=N)keepTake(T)}
async function keepTake(T){const x=T.pcm,N=x.length,fd=Math.round(ac.sampleRate*.004);closeTake(T);let pk=0;for(const v of x)pk=Math.max(pk,Math.abs(v));
 if(pk<HUSH){tsay('That one was silent, so it was not kept. '+MUTE);return drawTake()}
 const g=Math.min(5,.8/pk);for(let i=0;i<N;i++)x[i]*=g*Math.min(1,i/fd,(N-1-i)/fd);
 const mkb=q=>{const o=ac.createBuffer(1,N,ac.sampleRate);o.copyToChannel(q,0);return o},b=mkb(x),R=mkb(x.slice().reverse());showTake(false);
 let k=1,o=T.id&&S.beats.find(q=>q.id===T.id);const v=o?T.v:0,again=!!o;
 if(o){if(v){const tune=own1(o,v)?.tune;o.more={...o.more,[v]:{bars:T.bars,...(tune?{tune}:{})}}}else{o.bars=T.bars;for(const k of['off','a','b','part','full'])delete o[k]}pick(o.id);S.mv=v}
 else{while(S.beats.some(q=>q.name==='Solo '+k))k++;o=add({name:'Solo '+k,kind:'audio',bars:T.bars})}
 const key=takeId(o.id,v);bufs[key]={b,r:R};delete pks[key];if(loopM(key)?.tune)cook(key);fit();
 const at=S.stage.findIndex(s=>s?.id===o.id),j=at>=0?at:[...S.stage.keys()].filter(i=>!S.stage[i]).sort((p,q)=>depth(p)-depth(q)||p-q)[0]??-1;let say='The stage is full, so take someone off to hear it.';
 if(j>=0){S.stage[j]={id:o.id,v,g:at>=0?S.stage[at].g:VOL0};fxId=o.id;change(j,S.stage[j],'beat');say=(again?'It is sound '+(v+1)+', ':'It is ')+'on the stage and starts over after '+many(T.bars,'bar')+'. If it feels early or late, slide Timing.'+(again?'':' For another solo on this guy, pick sound 2, 3 or 4 and record.')}
 afterStage();drawGrid();$('tip').textContent='Got it! '+say;stay();try{await store('readwrite',s=>s.put(wav(b),key))}catch{$('tip').textContent='Got it! But this browser would not save it, so it will be gone after a reload.'}}
// The whole solo from start to end, filling in as he plays
function drawTake(p=-1){const c=$('twave'),w=c.clientWidth,H=c.clientHeight,k=devicePixelRatio||1;if(!w)return;c.width=Math.round(w*k);c.height=Math.round(H*k);const g=c.getContext('2d');g.scale(k,k);const B=take?.bars||+$('tbars').value,s=w/96,pk=take?.pk||[];
 for(let i=0;i<96;i++){const v=pk[i]||0,h=Math.max(4,Math.min(1,Math.sqrt(v)*1.25)*(H-14));g.fillStyle=v<HUSH?'#7a55a8':'#ffc629';g.fillRect(i*s+s*.2,(H-h)/2,s*.6,h)}
 g.fillStyle='#fff3d1';for(let i=1;i<B;i++)g.fillRect(i*w/B-1,0,2,H);if(p>=0){g.fillStyle='#ff3b5c';g.fillRect(Math.min(1,p)*w-2,0,4,H)}}
$('tdone').onclick=()=>{if(take){if(timer)stop();else dropTake('')}showTake(false)};
$('chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;audio();if(b.dataset.load)$('sfile').click();else if(b.dataset.solo){if(recd)return;showTake(true);scrollTo(0,0)}else if(b.dataset.mic)record();else{ed=ed===b.dataset.m?null:b.dataset.m;asked=null;drawSmp();if(ed)hearS(ed,0).then(()=>{if(ed)wave()})}};
$('sname').oninput=e=>{smpl(ed).name=e.target.value||'Sample';save();const l=$('grid').querySelector(`.lab[data-r="${ed}"]`);if(l)l.textContent=smpl(ed).name};
$('sname').onchange=()=>drawGrid();
$('splay').onclick=()=>hearS(ed,0);$('srev').onclick=()=>{const m=smpl(ed);m.rev=!m.rev;save();drawSmp();hearS(ed,0)};
$('suse').onclick=()=>{const b=cur();push();if(b.kind==='drum'&&using(b,ed)){b.smp=b.smp.filter(x=>x!==ed);for(const p of b.pats)delete p[ed]}else use(ed);all()};
let sureS=0;$('sdel').onclick=()=>{if(Date.now()-sureS>3000){sureS=Date.now();$('sdel').textContent='Tap again to delete';setTimeout(()=>$('sdel').textContent='Delete sample',3000);return}
 sureS=0;$('sdel').textContent='Delete sample';const id=ed;S.samples=S.samples.filter(m=>m.id!==id);for(const b of S.beats){if(b.smp)b.smp=b.smp.filter(x=>x!==id);if(b.kind==='drum')for(const p of b.pats)delete p[id];if(b.inst===id)b.inst='pluck'}for(const k in S.insts)if(S.insts[k]===id)delete S.insts[k];if(S.pads.inst===id)S.pads.inst='pluck';if(S.pads.scr===id)S.pads.scr='wahh'
 undo=[];delete bufs[id];store('readwrite',s=>s.delete(id)).catch(()=>{});ed=null;all()};
// ---------- pads: the same 16 keys are drums, notes, or a scratch wheel ----------
const PMODE={drum:'Drums',tune:'Melody',deck:'Scratch'},PKEYS=['1','2','3','4','q','w','e','r','a','s','d','f','z','x','c','v'],REP={'':['Play once'],e:['Repeat slowly',2],s:['Repeat fast',4],t:['Repeat in triplets',3],r:['Drum roll',8]};
const PCOL=['#ff3b5c','#ff8a1f','#ffc629','#17c3b2','#2f7bff','#7a4bff','#ff7fb2','#a8d82b'];
let padOn=false,padB=null;const held=new Map();
function padList(){const P=S.pads;if(P.mode==='drum')return[...DR,...DX].map(([r,t],i)=>({r,t,c:PCOL[i%8]})).concat(S.samples.map(m=>({r:m.id,t:m.name,c:'#17c3b2'})),[...TM,RIM].map(([r,t],i)=>({r,t,c:PCOL[(i+4)%8]})));
 const sc=P.safe?[0,3,5,7,10]:[0,2,3,5,7,8,10],L=sc.length,b=['sub','rub'].includes(P.inst)?0:-12,a=Array.from({length:16},(_,i)=>{const m=b+sc[i%L]+12*Math.floor(i/L),t=TU.indexOf(m);return{r:t>=0?String(t):'n'+m,m,t:noteName(m),c:PCOL[sc[i%L]%8],root:i%L===0}});
 return[12,8,4,0].flatMap(k=>a.slice(k,k+4))} // low notes at the bottom, like a real drum pad
const padV={},padOut=i=>{const c=chain('pads');return padV[i]&&padV[i].c===c?padV[i]:padV[i]={c,g:c.in,bus:c.b}};
function playPad(p,t,v=.95){const P=S.pads;if(P.mode==='drum')HIT[p.r]?HIT[p.r](t,v,padOut('d').g):samp(p.r,t,v,0,padOut('d'));else if(SY[P.inst]){const o=padOut(P.inst);syn(P.inst,t,p.m,3,OCT[P.inst]||0,o,1.2*v)}else samp(P.inst,t,v,p.m,padOut('d'))}
function drawPads(){const P=S.pads,dk=P.mode==='deck',tu=P.mode==='tune';$('pmode').innerHTML=Object.entries(PMODE).map(([k,t])=>'<button class="b'+(P.mode===k?' on':'')+'" data-pm="'+k+'" aria-pressed="'+(P.mode===k)+'">'+t+'</button>').join('');
 $('pinstL').hidden=$('psafeL').hidden=!tu;$('prepL').hidden=$('psnapL').hidden=$('precR').hidden=dk;$('pscrL').hidden=$('deckA').hidden=!dk;$('pads').hidden=dk;
 $('pinst').innerHTML=instList();$('pinst').value=P.inst;$('psafe').value=P.safe?1:0;$('prep').value=P.rep;$('psnap').value=P.div;$('pscr').innerHTML=Object.entries(SCR).map(([k,t])=>'<option value="'+k+'">'+t[0]+'</option>').join('')+S.samples.map(m=>'<option value="'+m.id+'">Sample: '+esc(m.name)+'</option>').join('');$('pscr').value=P.scr;
 if(!dk)$('pads').innerHTML=padList().map((p,i)=>'<button class="key'+(p.root?' root':'')+'" data-i="'+i+'" style="--c:'+p.c+'"><b>'+esc(p.t)+'</b>'+(PKEYS[i]?'<small aria-hidden="true">'+PKEYS[i].toUpperCase()+'</small>':'')+'</button>').join('');
 $('prec').textContent=padOn?'Stop recording':'Record';$('prec').classList.toggle('on',padOn);$('pover').hidden=!padOn;if($('fxPads').dataset.id!=='pads')drawFx($('fxPads'),'pads')}
const psay=t=>{$('psay').textContent=t};
// Recording: hits land on the closest square of a new beat, which joins the stage by itself and loops while you add more
function padRec(p,c){if(!padOn||!timer)return;const P=S.pads,dv=P.div,kind=P.mode;
 if(!padB||padB.kind!==kind||!S.beats.includes(padB)){const k=S.beats.length+1;padB={id:'b'+Date.now().toString(36),name:(kind==='drum'?'Pad beat ':'Pad tune ')+k,kind,look:k,pats:blank(),div:[dv,4,4,4]};if(kind==='tune')padB.inst=P.inst;S.beats.push(padB);S.cur=padB.id;S.mv=0;
  if(S.fx.pads)S.fx[padB.id]={...S.fx.pads};fit();const i=[...S.stage.keys()].filter(k=>!S.stage[k]).sort((a,b)=>depth(a)-depth(b)||a-b)[0];if(i!=null)putOn(padB.id,i);psay('Recording into "'+padB.name+'". It loops, so keep adding.'+(i==null?' The stage is full, so find it in the Beat maker.':''))}
 if(kind==='drum'&&smpl(p.r)){padB.smp=padB.smp||[];if(!padB.smp.includes(p.r))padB.smp.push(p.r)}
 const q=c??cellNow(dv);putCell(padB.pats[0],p.r,q,true);heard(padB.id,p.r,q);save()}
const padEl=i=>$('pads').querySelector('[data-i="'+i+'"]');
function padDown(key,i){const p=padList()[i];if(!p)return;audio();padUp(key);const h={i,p,q:cellNow(S.pads.div)};held.set(key,h);const e=padEl(i);if(e){e.classList.add('hit');e._p?.cancel();if(!quiet.matches)e._p=e.animate([{transform:'scale(.9)'},{transform:'scale(1)'}],160)}
 playPad(p,ac.currentTime+.003);padRec(p);const dv=REP[S.pads.rep]?.[1];if(dv&&!timer)h.tm=setInterval(()=>playPad(p,ac.currentTime+.003,.8),d()*4000/dv)}
function padUp(key){const h=held.get(key);if(!h)return;clearInterval(h.tm);held.delete(key);if(![...held.values()].some(x=>x.i===h.i))padEl(h.i)?.classList.remove('hit')}
const padsOff=()=>{for(const k of[...held.keys()])padUp(k)};
// Called for every step while playing: repeats held pads in time, and clicks along if you record with nobody on stage
function padStep(i,t){const dv=REP[S.pads.rep]?.[1];if(dv)for(const h of held.values()){clearInterval(h.tm);for(const c of cellsIn(dv,i)){const T=t+(c*4/dv-i)*d();if(T<ac.currentTime+.01)continue;playPad(h.p,T,.8);if(padOn&&c*S.pads.div%dv===0)padRec(h.p,c*S.pads.div/dv)}}
 if(padOn&&i%4===0&&!voices.some(Boolean))HIT.b(t,i?.35:.8,stageB.out)}
$('pads').addEventListener('pointerdown',e=>{const b=e.target.closest('.key');if(!b)return;e.preventDefault();if(b.hasPointerCapture?.(e.pointerId))b.releasePointerCapture(e.pointerId);padDown(e.pointerId,+b.dataset.i)});
// Sliding across the pads plays each one you touch
addEventListener('pointermove',e=>{const h=held.get(e.pointerId);if(!h)return;const b=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.key');if(b&&+b.dataset.i!==h.i)padDown(e.pointerId,+b.dataset.i)});
for(const x of['pointerup','pointercancel'])addEventListener(x,e=>padUp(e.pointerId));addEventListener('blur',padsOff);
$('pads').onclick=e=>{const b=e.target.closest('.key');if(b&&!e.detail){padDown('k',+b.dataset.i);setTimeout(()=>padUp('k'),120)}};$('pads').addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if($('padsView').hidden||e.ctrlKey||e.metaKey||e.altKey||e.repeat||/INPUT|SELECT/.test(e.target.tagName)||S.pads.mode==='deck')return;const i=PKEYS.indexOf(e.key.toLowerCase());if(i>=0)padDown('key'+i,i)});addEventListener('keyup',e=>{const i=PKEYS.indexOf(e.key.toLowerCase());if(i>=0)padUp('key'+i)});
$('pmode').onclick=e=>{const b=e.target.closest('[data-pm]');if(!b)return;padsOff();S.pads.mode=b.dataset.pm;save();if(S.pads.mode==='deck'){stopRec();audio()}deckOff();drawPads();psay({drum:'Tap to play drums. Your samples are pads too.',tune:'Every pad is a note in your song\'s key, so nothing sounds wrong.',deck:'Drag the record back and forth to scratch.'}[S.pads.mode])};
for(const[i,k]of[['pinst','inst'],['psafe','safe'],['prep','rep'],['psnap','div'],['pscr','scr']])$(i).onchange=e=>{const v=e.target.value;S.pads[k]=k==='safe'||k==='div'?+v:v;if(k==='div'||k==='inst')padB=null;save();if(k==='scr')deckBuf();drawPads()};
$('prep').innerHTML=Object.entries(REP).map(([k,v])=>'<option value="'+k+'">'+v[0]+'</option>').join('');$('psnap').innerHTML=Object.entries(DIVS).map(([k,t])=>'<option value="'+k+'">'+t+'</option>').join('');
function stopRec(){if(!padOn)return;padOn=false;psay(padB?'Saved as "'+padB.name+'". It is on the stage, and you can edit it in the Beat maker.':'Nothing was recorded.');padB=null}
$('prec').onclick=()=>{if(padOn)stopRec();else{padOn=true;padB=null;if(!timer)start();psay('Recording. Tap your pads and each hit lands on the beat.')}drawPads()};
$('pover').onclick=()=>{if(padB){padB.pats[0]={};save()}psay('Wiped. Go again!')};
// ---------- scratch wheel ----------
const SCR={wahh:['Wahh'],laser:['Laser'],horn:['Air horn'],drums:['Drum break']},REV=1.8; // one turn is 1.8 seconds of sound, like a real record
let deck={pos:0,want:0,rate:0,ang:0,next:0,spin:false,held:null,buf:null,tm:null};
function scrPCM(k,R){const N=Math.floor(R*(k==='drums'?1.8:1.1)),y=new Float32Array(N);let p=0,q=0,a=[0,0,0,0],r=0;
 if(k==='drums'){const hit=(t0,f)=>{const s=Math.floor(t0*R);for(let i=0;s+i<N&&i<R*.25;i++)y[s+i]+=f(i/R)};for(const t of[0,.45,.675,1.125])hit(t,t=>Math.sin(2*Math.PI*(50*t+6*(1-Math.exp(-t*25))))*Math.exp(-t*12)*.9);for(const t of[.45,1.35])hit(t,t=>(Math.random()*2-1)*Math.exp(-t*18)*.6);for(let j=0;j<8;j++)hit(j*.225,t=>(Math.random()*2-1)*Math.exp(-t*70)*.25);return y}
 for(let i=0;i<N;i++){const t=i/R,u=t/1.1;if(k==='laser'){p+=(90+2600*Math.exp(-t*5))/R;y[i]=(Math.sin(2*Math.PI*p)+.4*Math.sign(Math.sin(4*Math.PI*p)))*.5*(1-u)}
  else if(k==='horn'){let v=0;for(const f of[466,587,698])v+=((f*(1-.04*Math.exp(-t*18))*t)%1)*2-1;r+=(v-r)*.35;y[i]=r*.3*Math.min(1,t*60)*(u<.8?1:(1-u)*5)*(t<.3&&(t*10)%1>.7?.1:1)}
  else{p=(p+(170-50*u)/R)%1;const s=(p*2-1)*.4+(Math.random()*2-1)*.04,f1=280+520*Math.min(1,t*5),f2=800+500*Math.min(1,t*5);for(const[j,f]of[[0,f1],[2,f2]]){const w=2*Math.PI*f/R,g=.985,o=s*(1-g)*2+2*g*Math.cos(w)*a[j]-g*g*a[j+1];a[j+1]=a[j];a[j]=o}y[i]=(a[0]+a[2]*.7)*Math.min(1,t*30)*Math.min(1,(1-u)*4)}}
 let m=0;for(const v of y)m=Math.max(m,Math.abs(v));for(let i=0;i<N;i++)y[i]*=.85/(m||1);return y}
async function deckBuf(){if(!ac)return;const k=S.pads.scr;let D,R=ac.sampleRate;if(SCR[k])D=scrPCM(k,R);else{const m=smpl(k);if(!bufs[k])await loadSounds();if(!m||!bufs[k]){psay('That sample is not saved in this browser.');deck.buf=null;return}await cook(k);const x=wants(m)&&bufs[k].k,b=x?x.b:bufs[k].b,c=b.getChannelData(0);R=b.sampleRate;D=x?c.slice():c.slice(Math.floor(m.a*c.length),Math.max(64,Math.floor(m.b*c.length)));const g=m.g;for(let i=0;i<D.length;i++)D[i]*=Math.min(3,g)}
 if(S.pads.scr!==k)return;const mkb=q=>{const o=ac.createBuffer(1,q.length,R);o.copyToChannel(q,0);return o};deck.buf={b:mkb(D),r:mkb(D.slice().reverse()),L:D.length/R};deck.pos=0}
// The record plays as short overlapping slices, forward or backward, at the speed of the hand
function deckTick(){const k=deck,now=performance.now(),dt=Math.max(.01,Math.min(.1,(now-k.at)/1000));k.at=now;const goal=k.held!=null?k.want/dt:k.spin?1:0;k.want=0;k.rate+=(goal-k.rate)*(k.held!=null?.65:.18);if(Math.abs(k.rate)<.03&&!goal)k.rate=0;
 k.ang+=k.rate*dt/REV*360;$('disc').style.transform='rotate('+k.ang.toFixed(1)+'deg)';
 if(k.buf&&ac){if(k.next<ac.currentTime)k.next=ac.currentTime+.005;const L=k.buf.L,r=Math.max(-6,Math.min(6,k.rate));while(k.next<ac.currentTime+.045){const G=.03,X=.008;if(Math.abs(r)>.05){const o=ac.createBufferSource(),g=ac.createGain(),v=.95*Math.min(1,Math.abs(r)*2.5),t=k.next,q=r>0?k.pos:(L-k.pos)%L;o.buffer=r>0?k.buf.b:k.buf.r;o.loop=true;o.playbackRate.value=Math.abs(r);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+X);g.gain.setValueAtTime(v,t+G);g.gain.linearRampToValueAtTime(0,t+G+X);o.connect(g);g.connect(padOut('d').g);o.start(t,q);o.stop(t+G+X+.005);tidy(o,g);k.pos=((k.pos+r*G)%L+L)%L}k.next+=G}}
 if(!k.rate&&k.held==null&&!k.spin){clearInterval(k.tm);k.tm=null}}
function deckGo(){audio();if(!deck.buf)deckBuf();if(!deck.tm){deck.at=performance.now();deck.next=0;deck.tm=setInterval(deckTick,18)}}
function deckOff(){deck.held=null;deck.spin=false;deck.rate=0;clearInterval(deck.tm);deck.tm=null;$('pspin').textContent='Spin it'}
const discA=e=>{const r=$('deck').getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)};
$('deck').onpointerdown=e=>{if(deck.held!=null)return;e.preventDefault();$('deck').setPointerCapture(e.pointerId);deck.held=e.pointerId;deck.a=discA(e);deck.want=0;deckGo()};
$('deck').onpointermove=e=>{if(e.pointerId!==deck.held)return;const a=discA(e);deck.want+=wrap(a-deck.a)/(2*Math.PI)*REV;deck.a=a};
$('deck').onpointerup=$('deck').onpointercancel=$('deck').onlostpointercapture=e=>{if(e.pointerId===deck.held)deck.held=null};
$('deck').onkeydown=e=>{const k={ArrowLeft:-1,ArrowRight:1}[e.key];if(k){e.preventDefault();deckGo();deck.rate=k*2}};
$('pspin').onclick=()=>{deck.spin=!deck.spin;$('pspin').textContent=deck.spin?'Stop the record':'Spin it';if(deck.spin)deckGo()};
// ---------- drawing your own guys ----------
const DW=400,DH=480,INKS=[['Black','#1d1029'],['White','#ffffff'],['Red','#ff3b5c'],['Orange','#ff8a1f'],['Yellow','#ffc629'],['Lime','#a8d82b'],['Green','#1f9d57'],['Teal','#17c3b2'],['Blue','#2f7bff'],['Purple','#7a4bff'],['Pink','#ff7fb2'],['Brown','#8a5a3b']];
const TOOLS={pick:'Select',pen:'Draw',shape:'Shapes',fill:'Fill',rub:'Erase',face:'Move face'};
// ---------- things in a drawing. Each stroke, shape and picture keeps its own place, size and turn, so it can be picked up later. ----------
// Shapes are drawn in a box of 100 by 100
const SHP={circle:['Circle',g=>g.arc(50,50,50,0,6.2832)],square:['Square',g=>g.rect(0,0,100,100)],tri:['Triangle',g=>{g.moveTo(50,0);g.lineTo(100,100);g.lineTo(0,100);g.closePath()}],
 star:['Star',g=>{for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?21:52;g.lineTo(50+r*Math.sin(a),53-r*Math.cos(a))}g.closePath()}],heart:['Heart',g=>{g.moveTo(50,100);g.bezierCurveTo(-42,42,8,-28,50,20);g.bezierCurveTo(92,-28,142,42,50,100);g.closePath()}],
 bolt:['Lightning',g=>{for(const[x,y]of[[62,0],[8,58],[45,58],[34,100],[92,40],[54,40]])g.lineTo(x,y);g.closePath()}],crown:['Crown',g=>{for(const[x,y]of[[0,100],[0,18],[26,56],[50,0],[74,56],[100,18],[100,100]])g.lineTo(x,y);g.closePath()}],line:['Line']};
function paintOb(g,o){g.save();g.translate(o.x,o.y);g.rotate(o.r);if(o.t==='img'){g.scale(o.sx,o.sy);g.imageSmoothingQuality='high';g.drawImage(o.cv,-o.w/2,-o.h/2,o.w,o.h)}else{g.save();g.scale(o.sx,o.sy);g.beginPath();
  if(o.t==='pen'){const p=o.p;g.moveTo(p[0][0],p[0][1]);if(p.length<2)g.lineTo(p[0][0]+.01,p[0][1]);for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1])}else{g.scale(o.w/100,o.h/100);g.translate(-50,-50);SHP[o.s][1](g)}
  g.restore();g.lineCap=g.lineJoin='round';const z=Math.sqrt(Math.abs(o.sx*o.sy));if(o.t==='pen'){g.strokeStyle=o.c;g.lineWidth=o.n*z;g.stroke()}else if(o.o){if(o.f){g.fillStyle=o.f;g.fill()}g.strokeStyle=o.c;g.lineWidth=o.o*z;g.stroke()}else{g.fillStyle=o.c;g.fill()}}g.restore()}
const page=()=>{const c=document.createElement('canvas');c.width=DW;c.height=DH;return c};
const spotC=document.createElement('canvas');spotC.width=spotC.height=24;const spotG=spotC.getContext('2d',{willReadFrequently:true});
// Is there any of this thing within a finger's reach of the point?
function touches(o,x,y,r=8){if(Math.hypot(x-o.x,y-o.y)>Math.hypot(o.w*o.sx,o.h*o.sy)/2+r+(o.o||0))return false;spotG.setTransform(1,0,0,1,0,0);spotG.clearRect(0,0,24,24);spotG.save();spotG.beginPath();spotG.arc(12,12,Math.max(.8,r),0,7);spotG.clip();spotG.translate(12-x,12-y);paintOb(spotG,o);spotG.restore();const D=spotG.getImageData(0,0,24,24).data;for(let i=3;i<D.length;i+=4)if(D[i]>40)return true;return false}
const topAt=(x,y,r)=>{for(let i=dr.obs.length-1;i>=0;i--)if(touches(dr.obs[i],x,y,r))return i;return -1};
// Cut a page down to what's drawn on it. z is how many dots of the page make one dot of the drawing.
function crop(c,z=1){const W=c.width,H=c.height,D=c.getContext('2d').getImageData(0,0,W,H).data;let a=W,b=H,q=-1,e=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(D[(y*W+x)*4+3]>4){if(x<a)a=x;if(x>q)q=x;if(y<b)b=y;if(y>e)e=y}
 if(q<0)return null;const w=q-a+1,h=e-b+1,o=document.createElement('canvas');o.width=w;o.height=h;o.getContext('2d').drawImage(c,-a,-b);return{t:'img',cv:o,w:w/z,h:h/z,x:(a+w/2)/z,y:(b+h/2)/z,r:0,sx:1,sy:1}}
const onPage=o=>{const c=page();paintOb(c.getContext('2d'),o);return c};
function mkPen(pts,c,n){const p=[];for(const q of pts)if(!p.length||Math.hypot(q.x-p[p.length-1].x,q.y-p[p.length-1].y)>1.2)p.push(q);const X=p.map(q=>q.x),Y=p.map(q=>q.y),a=Math.min(...X),b=Math.max(...X),e=Math.min(...Y),f=Math.max(...Y),x=(a+b)/2,y=(e+f)/2,r1=v=>Math.round(v*10)/10;return{t:'pen',c,n,p:p.slice(0,3000).map(q=>[r1(q.x-x),r1(q.y-y)]),w:b-a+n,h:f-e+n,x,y,r:0,sx:1,sy:1}}
function redraw(){const g=ctx();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,DW,DH);for(const o of dr.obs)paintOb(g,o);drawSel()}
let rdT=0;const redrawSoon=()=>{if(!rdT)rdT=requestAnimationFrame(()=>{rdT=0;if(dr)redraw()})};
// Kept as plain data next to the finished picture
const packObs=a=>a.map(o=>{const r=v=>Math.round(v*1000)/1000,b={t:o.t,x:r(o.x),y:r(o.y),w:r(o.w),h:r(o.h),r:r(o.r),sx:r(o.sx),sy:r(o.sy)};if(o.t==='img'){b.url=o.cv._url||(o.cv._url=o.cv.toDataURL('image/png'));return b}b.c=o.c;if(o.t==='pen'){b.n=o.n;b.p=o.p}else{b.s=o.s;if(o.o)b.o=o.o;if(o.f)b.f=o.f}return b});
function cleanObs(l){if(!Array.isArray(l)||l.length>600)return null;const num=(v,a,b)=>typeof v==='number'&&isFinite(v)&&v>=a&&v<=b,out=[];for(const o of l){if(!o||!num(o.x,-2000,2000)||!num(o.y,-2000,2000)||!num(o.w,0,2000)||!num(o.h,0,2000)||!num(o.r,-99,99)||!num(o.sx,-99,99)||!num(o.sy,-99,99))return null;const b={t:o.t,x:o.x,y:o.y,w:o.w,h:o.h,r:o.r,sx:o.sx,sy:o.sy};
  if(o.t==='img'){if(!isPng(o.url))return null;b.url=o.url}else if(!isHex(o.c))return null;else{b.c=o.c;if(o.t==='pen'){if(!num(o.n,1,80)||!Array.isArray(o.p)||!o.p.length||o.p.length>3000||!o.p.every(q=>Array.isArray(q)&&num(q[0],-2000,2000)&&num(q[1],-2000,2000)))return null;b.n=o.n;b.p=o.p.map(q=>[q[0],q[1]])}else if(o.t==='shape'&&own(SHP,o.s)&&SHP[o.s][1]){b.s=o.s;if(num(o.o,1,80))b.o=o.o;if(isHex(o.f))b.f=o.f}else return null}out.push(b)}return out}
const openObs=l=>Promise.all(l.map(async o=>{if(o.t!=='img')return{...o};const m=await picture(o.url),c=document.createElement('canvas');c.width=m.naturalWidth||1;c.height=m.naturalHeight||1;c.getContext('2d').drawImage(m,0,0);c._url=o.url;const{url,...b}=o;return{...b,cv:c}}));
let dr=null,tool='pen',inkC='#1d1029',nib=14,line=null,shp='circle',hollow=false,sel=null,act=null;
const ctx=()=>$('ink').getContext('2d',{willReadFrequently:true});
const picture=src=>new Promise((r,j)=>{const m=new Image();m.onload=()=>r(m);m.onerror=j;m.src=src});
const toCv=m=>{const c=document.createElement('canvas');c.width=DW;c.height=DH;c.getContext('2d').drawImage(m,0,0,DW,DH);return c};
const isPng=u=>typeof u==='string'&&/^data:image\/png;base64,[A-Za-z0-9+\/=]+$/.test(u);
async function loadLooks(){await Promise.all(everyone().map(async f=>{try{const q=await store('readonly',s=>s.get('art:'+f.id));if(q&&isPng(q.url)&&!looks[f.id])looks[f.id]={face:{on:!!q.face.on,x:+q.face.x||50,y:+q.face.y||48},obs:cleanObs(q.obs),n:++artN,cv:toCv(await picture(q.url))}}catch{}}));if(Object.keys(looks).length){drawStage();drawMine();drawFxStage()}}
async function openDraw(id=S.stage.find(Boolean)?.id||'boomer'){$('draw').showModal();await pickDraw(id)}
async function pickDraw(id){keepDraw();const f=fig(id),q=looks[id],k=dr={id,undo:[],changed:false,obs:[],ready:false,face:q?{...q.face}:{on:true,x:50.5,y:faceY(look(f))+4}};sel=act=line=null;redraw();drawTools();let a=[];
 // An older drawing without separate things opens as one picture
 try{if(q)a=q.obs?await openObs(q.obs):[crop(q.cv)].filter(Boolean);else a=(await Promise.all(bodyParts(look(f)).map(async s=>{const m=await picture('data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+DW*2+'" height="'+DH*2+'" viewBox="0 0 100 120">'+s+'</svg>')),c=document.createElement('canvas');c.width=DW*2;c.height=DH*2;c.getContext('2d').drawImage(m,0,0,DW*2,DH*2);return crop(c,2)}))).filter(Boolean)}catch{if(q)a=[crop(q.cv)].filter(Boolean)}
 if(dr!==k)return;k.obs=a;k.ready=true;redraw();drawTools()}
function drawTools(){$('dwho').innerHTML=everyone().map(f=>'<button class="toy'+(f.id===dr.id?' on':'')+'" data-who="'+f.id+'" aria-pressed="'+(f.id===dr.id)+'">'+art(f)+'<b>'+esc(f.name)+'</b></button>').join('');ink($('dwho'));
 if(document.activeElement!==$('dname'))$('dname').value=fig(dr.id).name;
 $('dtools').innerHTML=Object.entries(TOOLS).map(([k,t])=>'<button class="b'+(tool===k?' on':'')+'" data-tool="'+k+'" aria-pressed="'+(tool===k)+'">'+t+'</button>').join('');
 $('dinks').innerHTML=INKS.map(([n,c])=>'<button class="sw'+(c===inkC?' on':'')+'" data-ink="'+c+'" style="background:'+c+'" aria-label="'+n+'" aria-pressed="'+(c===inkC)+'"></button>').join('');
 const mine=(S.inks||[]).filter(isHex);$('dinks').innerHTML+='<button class="sw rain'+(wheelOn?' on':'')+'" data-wheel="1" aria-label="Color wheel" aria-expanded="'+wheelOn+'"></button>'+mine.map((c,i)=>'<button class="sw'+(c===inkC?' on':'')+'" data-ink="'+c+'" style="background:'+c+'" aria-label="My color '+(i+1)+'" aria-pressed="'+(c===inkC)+'"></button>').join('');$('dwheel').hidden=!wheelOn;if(wheelOn)drawWheel();
 $('dnibs').hidden=['pick','fill','face'].includes(tool)||tool==='shape'&&!hollow&&shp!=='line';$('dshapes').hidden=tool!=='shape';if(tool==='shape')drawShapes();$('dsay').textContent={pick:sel==null?'Tap anything in the drawing to pick it up.':'Drag to move. Corners resize, sides stretch, the round handle turns. Tap a color to change it.',shape:'Drag on the page to make a '+SHP[shp][0].toLowerCase()+'.',pen:'Draw with your finger.',fill:'Tap a shape or a space to color it.',rub:'Rub out anything you like.',face:'Tap where the face should go.'}[tool];
 $('dnibs').innerHTML=[[6,'Thin'],[14,'Medium'],[34,'Fat']].map(([z,n])=>'<button class="b'+(nib===z?' on':'')+'" data-nib="'+z+'" aria-pressed="'+(nib===z)+'">'+n+'</button>').join('');
 const o=Object.keys(looks).filter(x=>x!==dr.id&&fig(x));$('dcopyL').hidden=!o.length;$('dcopy').innerHTML='<option value="">Pick a drawing</option>'+o.map(x=>'<option value="'+x+'">'+esc(fig(x).name)+'</option>').join('');
 $('dorig').hidden=!looks[dr.id]&&!dr.changed;$('dselB').hidden=tool!=='pick'||sel==null;drawFaceUI();drawSel()}
function drawShapes(){$('dshapes').innerHTML=Object.entries(SHP).map(([k,v])=>'<button class="b shp'+(shp===k?' on':'')+'" data-shp="'+k+'" aria-label="'+v[0]+'" aria-pressed="'+(shp===k)+'"><canvas width="56" height="56"></canvas></button>').join('')+'<button class="b" data-hollow="1" aria-pressed="'+hollow+'">'+(hollow?'Outline':'Filled')+'</button>';
 for(const b of $('dshapes').querySelectorAll('[data-shp]')){const g=b.firstChild.getContext('2d'),k=b.dataset.shp;paintOb(g,k==='line'?{t:'pen',c:'#fff3d1',n:7,p:[[-19,19],[19,-19]],x:28,y:28,r:0,sx:1,sy:1}:{t:'shape',s:k,c:shp===k?'#2a1245':'#fff3d1',o:hollow?5:0,x:28,y:28,w:44,h:44,r:0,sx:1,sy:1});if(k==='line'&&shp===k)paintOb(g,{t:'pen',c:'#2a1245',n:7,p:[[-19,19],[19,-19]],x:28,y:28,r:0,sx:1,sy:1})}}
function drawFaceUI(){$('dface').innerHTML=faceAt(dr.face,0);$('dhide').textContent=dr.face.on?'Hide face':'Show face';$('dundo').disabled=!dr.undo.length}
// Color wheel: around is the color, toward the middle is paler, the slider makes it darker
let wheelOn=false,hsv=[0,1,1];const isHex=c=>/^#[0-9a-f]{6}$/.test(c);
const toHex=([h,s,v])=>'#'+[5,3,1].map(n=>{const k=(n+h/60)%6;return Math.round(255*v*(1-s*Math.max(0,Math.min(k,4-k,1)))).toString(16).padStart(2,'0')}).join('');
function toHsv(c){const[r,g,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255),M=Math.max(r,g,b),d=M-Math.min(r,g,b);return[d?((M===r?(g-b)/d:M===g?(b-r)/d+2:(r-g)/d+4)*60+360)%360:0,M?d/M:0,M]}
function drawWheel(){const c=$('wheel'),g=c.getContext('2d'),R=110;if(!c.dataset.done){c.dataset.done=1;const I=g.createImageData(220,220);for(let y=0;y<220;y++)for(let x=0;x<220;x++){const X=x-R+.5,Y=y-R+.5,r=Math.hypot(X,Y),h=toHex([(Math.atan2(Y,X)*180/Math.PI+360)%360,Math.min(1,r/(R-2)),1]),o=(y*220+x)*4;for(let i=0;i<3;i++)I.data[o+i]=parseInt(h.slice(1+i*2,3+i*2),16);I.data[o+3]=255*Math.max(0,Math.min(1,R-r))}g.putImageData(I,0,0)}
 const a=hsv[0]*Math.PI/180;$('wdot').style.left=50+48*hsv[1]*Math.cos(a)+'%';$('wdot').style.top=50+48*hsv[1]*Math.sin(a)+'%';$('wdot').style.background=$('wnow').style.background=toHex(hsv);$('wval').value=Math.round(hsv[2]*100)}
function setHsv(h){hsv=h;inkC=toHex(hsv);if(tool==='rub'||tool==='face'||tool==='pick'&&sel==null){tool='pen';drawTools()}else{for(const b of $('dinks').querySelectorAll('[data-ink]')){const on=b.dataset.ink===inkC;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}drawWheel()}}
let spin=false;const onWheel=e=>{const r=$('wheel').getBoundingClientRect(),X=(e.clientX-r.left)/r.width-.5,Y=(e.clientY-r.top)/r.height-.5;setHsv([(Math.atan2(Y,X)*180/Math.PI+360)%360,Math.min(1,Math.hypot(X,Y)/.48),Math.max(.15,hsv[2])])};
$('wheel').onpointerdown=e=>{e.preventDefault();$('wheel').setPointerCapture(e.pointerId);spin=true;onWheel(e)};$('wheel').onpointermove=e=>{if(spin)onWheel(e)};$('wheel').onpointerup=$('wheel').onpointercancel=()=>{if(spin)tint();spin=false};
$('wheel').onkeydown=e=>{const k={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[e.key];if(k){e.preventDefault();setHsv([(hsv[0]+k[0]+360)%360,Math.max(0,Math.min(1,hsv[1]+k[1])),hsv[2]])}};
$('wval').oninput=e=>setHsv([hsv[0],hsv[1],e.target.value/100]);$('wval').onchange=()=>tint();
// A mixed color joins the row once it's used. The newest five stay.
function keepInk(){if(tool==='rub'||tool==='face'||tool==='pick'||INKS.some(x=>x[1]===inkC)||S.inks?.includes(inkC))return;S.inks=[inkC,...(S.inks||[])].slice(0,5);save();drawTools()}
const snapInk=()=>{dr.undo.push({obs:dr.obs.map(o=>({...o})),face:{...dr.face}});if(dr.undo.length>40)dr.undo.shift();dr.changed=true;$('dorig').hidden=false;$('dundo').disabled=false};
// Save whatever was drawn. Runs when switching guys and when closing, so a drawing can't be lost by leaving.
function keepDraw(){if(!dr?.changed)return;if(rdT){cancelAnimationFrame(rdT);rdT=0}redraw();const id=dr.id,c=toCv($('ink'));looks[id]={cv:c,face:{...dr.face},obs:packObs(dr.obs),n:++artN};dr.changed=false;stay();
 store('readwrite',s=>s.put({url:c.toDataURL('image/png'),face:looks[id].face,obs:looks[id].obs},'art:'+id)).catch(()=>talk('This browser would not save the drawing, so it will be gone after a reload.'));drawStage();drawMine();drawFxStage()}
// Fill an area. The color goes into the thing that was tapped, or into the outline around the space, so it stays with it when it moves.
function flood(X,Y){const g=ctx(),I=g.getImageData(0,0,DW,DH),D=I.data,seen=new Uint8Array(DW*DH),s=Y*DW+X,o=s*4,A=[D[o],D[o+1],D[o+2],D[o+3]],C=[1,3,5].map(i=>parseInt(inkC.slice(i,i+2),16));
 const same=k=>{k*=4;const a=D[k+3];return Math.abs(a-A[3])<90&&(a<40&&A[3]<40||Math.abs(D[k]-A[0])+Math.abs(D[k+1]-A[1])+Math.abs(D[k+2]-A[2])<90)};
 const st=[s],hit=[],rim=[];seen[s]=1;while(st.length){const k=st.pop(),x=k%DW;hit.push(k);for(const m of[x?k-1:-1,x<DW-1?k+1:-1,k-DW,k+DW])if(m>=0&&m<DW*DH&&!seen[m]){seen[m]=1;same(m)?st.push(m):rim.push(m)}}
 // Who is under the finger, and who is around the edge?
 const a=topAt(X+.5,Y+.5,.8),n={};let tot=0;for(let i=0;i<rim.length;i+=Math.max(1,Math.floor(rim.length/24))){const t=topAt(rim[i]%DW+.5,Math.floor(rim[i]/DW)+.5,2);n[t]=(n[t]||0)+1;tot++}
 let b=-1;for(const t in n)if(+t>a&&n[t]>tot*.6&&n[t]>(n[b]||0))b=+t;const v=dr.obs[a],w=dr.obs[b];
 if(w){if(w.t==='shape'&&w.o){w.f=inkC;return}}else if(v&&v.t!=='img'){if(v.t==='shape'&&v.o&&!touches({...v,f:null},X+.5,Y+.5,.8))v.f=inkC;else v.c=inkC;return}
 const F=page(),h=F.getContext('2d'),J=h.createImageData(DW,DH),E=J.data;for(const k of hit){for(let i=0;i<3;i++)E[k*4+i]=C[i];E[k*4+3]=255}
 for(const k of rim){const q=D[k*4+3]/255;if(w)for(let i=0;i<3;i++)E[k*4+i]=C[i];else if(q<.98)for(let i=0;i<3;i++)E[k*4+i]=D[k*4+i]*q+C[i]*(1-q);else continue;E[k*4+3]=255}
 h.putImageData(J,0,0);const t=w||v;if(!t){const o=crop(F);if(o)dr.obs.push(o);return}
 const P=onPage(t),pg=P.getContext('2d');pg.globalCompositeOperation=w?'destination-over':'source-over';pg.drawImage(F,0,0);const o2=crop(P);if(o2)dr.obs[w?b:a]=o2}
// Rub out: only things the eraser really touched turn into pictures. Things rubbed out completely are gone.
function erase(pts){const m=mkPen(pts,'#000000',nib),M=onPage(m);dr.obs=dr.obs.map(o=>{const P=onPage(o),g=P.getContext('2d'),T=page(),t=T.getContext('2d');t.drawImage(P,0,0);t.globalCompositeOperation='destination-in';t.drawImage(M,0,0);const D=t.getImageData(0,0,DW,DH).data;let hit=false;for(let i=3;i<D.length;i+=4)if(D[i]>20){hit=true;break}if(!hit)return o;g.globalCompositeOperation='destination-out';g.drawImage(M,0,0);return crop(P)}).filter(Boolean)}
// ---------- picking things up ----------
const rot=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)],toDoc=(o,x,y)=>{const[a,b]=rot(x,y,o.r);return{x:o.x+a,y:o.y+b}};
const half2=o=>[o.w*Math.abs(o.sx)/2,o.h*Math.abs(o.sy)/2],px=()=>DW/($('ink').getBoundingClientRect().width||DW);
function grips(o){const[w,h]=half2(o),z=px(),L=[];for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])L.push({k:'size',i,j,...toDoc(o,i*w,j*h)});if(Math.max(w,h)>34*z)for(const[i,j]of[[0,-1],[1,0],[0,1],[-1,0]])if((i?h:w)>24*z)L.push({k:'side',i,j,...toDoc(o,i*w,j*h)});
 let t=toDoc(o,0,-h-34*z),low=false;if(t.x<14*z||t.x>DW-14*z||t.y<14*z||t.y>DH-14*z){const u=toDoc(o,0,h+34*z);if(!(u.x<14*z||u.x>DW-14*z||u.y<14*z||u.y>DH-14*z)){t=u;low=true}else t={x:Math.max(16*z,Math.min(DW-16*z,t.x)),y:Math.max(16*z,Math.min(DH-16*z,t.y))}}L.push({k:'turn',low,...t});return L}
function drawSel(){const o=dr&&tool==='pick'&&sel!=null&&dr.obs[sel];if(!o){$('dsel').innerHTML='';return}const L=grips(o),z=px(),c=L.slice(0,4),t=L[L.length-1],m=toDoc(o,0,(t.low?1:-1)*half2(o)[1]),P=c.map(p=>p.x.toFixed(1)+','+p.y.toFixed(1)).join(' ');
 $('dsel').innerHTML='<polygon points="'+P+'" fill="none" stroke="#12051f" stroke-width="'+4*z+'"/><polygon points="'+P+'" fill="none" stroke="#17c3b2" stroke-width="'+2*z+'"/><path d="M'+m.x+' '+m.y+'L'+t.x+' '+t.y+'" stroke="#17c3b2" stroke-width="'+2*z+'"/>'+L.map(p=>'<circle cx="'+p.x+'" cy="'+p.y+'" r="'+(p.k==='side'?6:p.k==='turn'?11:9)*z+'" fill="'+(p.k==='turn'?'#ffc629':'#fff')+'" stroke="#12051f" stroke-width="'+2*z+'"/>').join('')}
const choose=i=>{sel=i;drawTools()};
function pickDown(e,p){const z=px();if(act){if(sel!=null&&act.p2==null&&e.pointerId!==act.id){const o=dr.obs[sel];act={...act,k:'pinch',p2:e.pointerId,b:p,o:{...o},a0:{...act.at},b0:p}}return}
 let g=null;if(sel!=null&&dr.obs[sel]){let bd=24*z;for(const h of grips(dr.obs[sel])){const D=Math.hypot(h.x-p.x,h.y-p.y);if(D<bd){bd=D;g=h}}
  // Little things: a tap in the middle moves them instead of grabbing a corner
  const o=dr.obs[sel],[w,h]=half2(o);if(g&&g.k!=='turn'&&Math.min(w,h)<20*z&&Math.hypot(p.x-o.x,p.y-o.y)<Math.max(8*z,Math.min(w,h)*.7))g=null}
 if(!g){let i=topAt(p.x,p.y,1);if(i<0)i=topAt(p.x,p.y,10);if(i<0){if(sel!=null)choose(null);act={id:e.pointerId,k:'none',p,at:p};return}if(i!==sel)choose(i)}
 act={id:e.pointerId,k:g?g.k:'move',g,p,at:p,o:{...dr.obs[sel]}}}
function pickMove(e,p){const A=act;if(!A||A.k==='none')return;if(e.pointerId===A.id)A.at=p;else if(e.pointerId===A.p2)A.b=p;else return;const o=dr.obs[sel],s=A.o;if(!o)return;if(!A.moved){if(A.k!=='pinch'&&Math.hypot(p.x-A.p.x,p.y-A.p.y)<3*px())return;A.moved=true;snapInk()}
 const in1=(v,m)=>Math.max(4,Math.min(m-4,v)),big=f=>Math.max(8/Math.max(s.w*Math.abs(s.sx),s.h*Math.abs(s.sy)),Math.min(1200/Math.max(s.w*Math.abs(s.sx),s.h*Math.abs(s.sy)),f));
 if(A.k==='move'){o.x=in1(s.x+p.x-A.p.x,DW);o.y=in1(s.y+p.y-A.p.y,DH)}
 else if(A.k==='turn'){let r=s.r+Math.atan2(p.y-s.y,p.x-s.x)-Math.atan2(A.p.y-s.y,A.p.x-s.x);const q=Math.round(r/(Math.PI/4))*Math.PI/4;if(Math.abs(r-q)<.07)r=q;o.r=Math.atan2(Math.sin(r),Math.cos(r))}
 else if(A.k==='pinch'){const u=A.a0,v=A.b0,f=big(Math.hypot(A.b.x-A.at.x,A.b.y-A.at.y)/Math.max(10,Math.hypot(v.x-u.x,v.y-u.y))),r=s.r+Math.atan2(A.b.y-A.at.y,A.b.x-A.at.x)-Math.atan2(v.y-u.y,v.x-u.x);o.sx=s.sx*f;o.sy=s.sy*f;o.r=Math.atan2(Math.sin(r),Math.cos(r));o.x=in1(s.x+(A.at.x+A.b.x-u.x-v.x)/2,DW);o.y=in1(s.y+(A.at.y+A.b.y-u.y-v.y)/2,DH)}
 else{ // the opposite corner or side stays put
  const[w,h]=half2(s),{i,j}=A.g,q=toDoc(s,-i*w,-j*h),[vx,vy]=rot(i*w*2,j*h*2,s.r),L=vx*vx+vy*vy||1;let f=((p.x-A.p.x+A.g.x-q.x)*vx+(p.y-A.p.y+A.g.y-q.y)*vy)/L;
  if(A.k==='size'){f=big(f);o.sx=s.sx*f;o.sy=s.sy*f}else{f=Math.max(8/((i?w:h)*2||1),Math.min(1200/((i?w:h)*2||1),f));if(i)o.sx=s.sx*f;else o.sy=s.sy*f}o.x=q.x+vx*f/2;o.y=q.y+vy*f/2}
 redrawSoon()}
const pickUp=e=>{const A=act;if(!A||e.pointerId!==A.id&&e.pointerId!==A.p2)return;if(A.k==='pinch')act={id:e.pointerId===A.id?A.p2:A.id,k:'none',p:A.at,at:A.at};else act=null;if(sel!=null&&dr)$('dundo').disabled=!dr.undo.length};
const ACTS={copy:o=>{dr.obs.push({...o,x:Math.min(DW-10,o.x+24),y:Math.min(DH-10,o.y+24)});sel=dr.obs.length-1},flip:o=>{o.sx=-o.sx},front:o=>{dr.obs.splice(sel,1);dr.obs.push(o);sel=dr.obs.length-1},back:o=>{dr.obs.splice(sel,1);dr.obs.unshift(o);sel=0},gone:()=>{dr.obs.splice(sel,1);sel=null}};
$('dselB').onclick=e=>{const b=e.target.closest('[data-act]'),o=dr?.obs[sel];if(!b||!o)return;snapInk();ACTS[b.dataset.act](o);redraw();drawTools()};
// A color tapped while something is picked goes onto it
function tint(){const o=tool==='pick'&&sel!=null&&dr.obs[sel];if(!o)return false;snapInk();if(o.t!=='img')o.c=inkC;else{const c=document.createElement('canvas');c.width=o.cv.width;c.height=o.cv.height;const g=c.getContext('2d');g.drawImage(o.cv,0,0);g.globalCompositeOperation='source-in';g.fillStyle=inkC;g.fillRect(0,0,c.width,c.height);o.cv=c}redraw();return true}
$('draw').addEventListener('keydown',e=>{if(tool!=='pick'||sel==null||!dr?.obs[sel]||/INPUT|SELECT/.test(e.target.tagName)||e.target===$('wheel'))return;const k={ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,-4],ArrowDown:[0,4]}[e.key];if(k){e.preventDefault();snapInk();dr.obs[sel].x+=k[0];dr.obs[sel].y+=k[1];redraw()}else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();snapInk();ACTS.gone();redraw();drawTools()}});
const inkAt=e=>{const r=$('ink').getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*DW,y:(e.clientY-r.top)/r.height*DH}};
function stroke(a,b){const g=ctx();g.globalCompositeOperation=tool==='rub'?'destination-out':'source-over';g.strokeStyle=inkC;g.lineWidth=nib;g.lineCap='round';g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x+.01,b.y);g.stroke();g.globalCompositeOperation='source-over'}
const putFace=p=>{dr.face={on:true,x:Math.round(Math.max(15,Math.min(85,p.x/4))),y:Math.round(Math.max(12,Math.min(100,p.y/4)))};drawFaceUI()};
// Shapes: drag out a box, or just tap for a ready-made one
function shapeTo(p){const a=line.p0,w=p.x-a.x,h=p.y-a.y,tap=Math.hypot(w,h)<10;if(shp==='line')return mkPen([a,tap?{x:a.x+90,y:a.y}:p],inkC,nib);const W=tap?110:Math.max(6,Math.abs(w)),H=tap?110:Math.max(6,Math.abs(h));return{t:'shape',s:shp,c:inkC,o:hollow?nib:0,w:W,h:H,x:tap?a.x:a.x+w/2,y:tap?a.y:a.y+h/2,r:0,sx:1,sy:1}}
$('ink').onpointerdown=e=>{if(e.button||!dr?.ready)return;e.preventDefault();const p=inkAt(e);if(tool==='pick'){$('ink').setPointerCapture(e.pointerId);pickDown(e,p);return}if(line)return;snapInk();keepInk();if(tool==='fill'){flood(Math.max(0,Math.min(DW-1,Math.floor(p.x))),Math.max(0,Math.min(DH-1,Math.floor(p.y))));redraw();return}
 $('ink').setPointerCapture(e.pointerId);line={id:e.pointerId,p,p0:p,pts:[p],tool};if(tool==='face')putFace(p);else if(tool!=='shape')stroke(p,p)};
$('ink').onpointermove=e=>{if(tool==='pick')return pickMove(e,inkAt(e));if(line?.id!==e.pointerId)return;if(line.tool==='shape'){line.p=inkAt(e);redraw();paintOb(ctx(),shapeTo(line.p));return}const L=e.getCoalescedEvents?.()||[];for(const m of L.length?L:[e]){const p=inkAt(m);if(tool==='face')putFace(p);else{stroke(line.p,p);line.pts.push(p)}line.p=p}};
$('ink').onpointerup=$('ink').onpointercancel=e=>{if(tool==='pick'){pickUp(e);return}const l=line;if(!l||l.id!==e.pointerId||!dr)return;line=null;if(l.tool==='pen')dr.obs.push(mkPen(l.pts,inkC,nib));else if(l.tool==='rub')erase(l.pts);else if(l.tool==='shape'){line=l;const o=shapeTo(l.p);line=null;dr.obs.push(o);tool='pick';sel=dr.obs.length-1;drawTools()}if(l.tool!=='face')redraw()};
// Your own beats keep their name on the beat. Built-in guys keep new names in S.names, and an empty box brings the old one back.
for(const f of FIGS)f.was=f.name;
const useNames=()=>{twins=(S.twins||[]).map(t=>({...FIGS.find(f=>f.id===t.of),id:t.id,of:t.of,was:t.name}));for(const f of[...FIGS,...twins])f.name=typeof S.names?.[f.id]==='string'&&S.names[f.id]||f.was};
function rename(id,t){const f=fig(id);t=t.trim().slice(0,18);if(f.was){S.names={...S.names};if(t&&t!==f.was)S.names[id]=t;else delete S.names[id];useNames()}else f.name=t||'Untitled';save();
 const b=$('dwho').querySelector('[data-who="'+id+'"] b');if(b)b.textContent=f.name;drawStage();drawMine();drawGrid();drawFxStage()}
$('dname').oninput=e=>{if(dr)rename(dr.id,e.target.value)};$('dname').onblur=()=>{if(dr)$('dname').value=fig(dr.id).name};$('dname').onkeydown=e=>{if(e.key==='Enter')$('dname').blur()};
$('dtools').onclick=e=>{const b=e.target.closest('[data-tool]');if(b&&!line){tool=b.dataset.tool;sel=act=null;drawTools()}};
$('dshapes').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.hollow)hollow=!hollow;else shp=b.dataset.shp;drawTools()};
$('dinks').onclick=e=>{if(e.target.closest('[data-wheel]')){wheelOn=!wheelOn;if(wheelOn)hsv=toHsv(inkC);return drawTools()}const b=e.target.closest('[data-ink]');if(b){inkC=b.dataset.ink;hsv=toHsv(inkC);if(!tint()&&['rub','face','pick'].includes(tool))tool='pen';drawTools()}};
$('dnibs').onclick=e=>{const b=e.target.closest('[data-nib]');if(b){nib=+b.dataset.nib;drawTools()}};
$('dwho').onclick=e=>{const b=e.target.closest('[data-who]');if(b&&b.dataset.who!==dr.id)pickDraw(b.dataset.who)};
$('dundo').onclick=()=>{const u=dr.undo.pop();if(!u)return;dr.obs=u.obs;dr.face=u.face;dr.changed=true;act=null;if(!dr.obs[sel])sel=null;redraw();drawTools()};
$('dblank').onclick=()=>{snapInk();dr.obs=[];sel=act=null;redraw();drawTools()};
$('dhide').onclick=()=>{snapInk();dr.face.on=!dr.face.on;drawFaceUI()};
$('dcopy').onchange=async e=>{const q=looks[e.target.value],k=dr;e.target.value='';if(!q)return;const a=q.obs?await openObs(q.obs):[crop(q.cv)].filter(Boolean);if(dr!==k)return;snapInk();dr.obs=a;dr.face={...q.face};sel=act=null;redraw();drawTools()};
let sureD=0;$('dorig').onclick=()=>{if(Date.now()-sureD>3000){sureD=Date.now();$('dorig').textContent='Tap again to erase the drawing';setTimeout(()=>$('dorig').textContent='Original look',3000);return}
 sureD=0;$('dorig').textContent='Original look';const id=dr.id;delete looks[id];dr.changed=false;store('readwrite',s=>s.delete('art:'+id)).catch(()=>{});drawStage();drawMine();drawFxStage();pickDraw(id)};
$('ddone').onclick=()=>{keepDraw();$('draw').close()};$('draw').onclose=()=>{line=act=null;keepDraw();dr=null;sel=null};
// ---------- save files: one file with every beat, sample, drawing, name and setting ----------
const FILEV=5,own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),stay=()=>{try{navigator.storage?.persist?.().catch(()=>{})}catch{}};
function wav(b){const C=Math.min(2,b.numberOfChannels),N=b.length,o=new DataView(new ArrayBuffer(44+N*C*2)),w=(p,s)=>[...s].forEach((c,i)=>o.setUint8(p+i,c.charCodeAt(0)));
 w(0,'RIFF');o.setUint32(4,36+N*C*2,true);w(8,'WAVEfmt ');o.setUint32(16,16,true);o.setUint16(20,1,true);o.setUint16(22,C,true);o.setUint32(24,b.sampleRate,true);o.setUint32(28,b.sampleRate*C*2,true);o.setUint16(32,C*2,true);o.setUint16(34,16,true);w(36,'data');o.setUint32(40,N*C*2,true);
 for(let c=0;c<C;c++){const D=b.getChannelData(c);for(let i=0;i<N;i++)o.setInt16(44+(i*C+c)*2,Math.max(-1,Math.min(1,D[i]))*32767,true)}return o.buffer}
const canRead=async data=>{try{return await unpackSound(new (self.OfflineAudioContext||self.webkitOfflineAudioContext)(1,1,44100),data.slice(0))}catch{return null}};
// Some browsers record in a format other devices can't read, so those recordings are saved as WAV
async function portable(data){const h=[...new Uint8Array(data.slice(0,4))].join();if(h!=='26,69,223,163'&&h!=='79,103,103,83')return data;const b=await canRead(data);return b?wav(b):data}
async function pack(){await looksReady;const sounds={},art={};let lost=0;
 for(const id of soundIds(S)){let x=null;try{x=await store('readonly',s=>s.get(id))}catch{}if(!x&&bufs[id])x=wav(bufs[id].b);if(x)sounds[id]=x;else lost++}
 for(const id in looks)if(fig(id))art[id]={url:looks[id].cv.toDataURL('image/png'),face:{...looks[id].face},...(looks[id].obs?{obs:looks[id].obs}:{})};
 return{state:JSON.parse(JSON.stringify(S)),sounds,art,lost}}
const to64=data=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(f.result.slice(f.result.indexOf(',')+1));f.onerror=()=>j(f.error);f.readAsDataURL(new Blob([data]))});
const from64=t=>{const s=atob(t),x=new Uint8Array(s.length);for(let i=0;i<s.length;i++)x[i]=s.charCodeAt(i);return x.buffer};
// A file can come from anywhere, so only known things with sensible values are let in
function clean(o){if(!o||!Array.isArray(o.beats)||!Array.isArray(o.stage))return null;
 const num=(v,lo,hi,def)=>typeof v==='number'&&isFinite(v)?Math.max(lo,Math.min(hi,v)):def,int=(...a)=>Math.round(num(...a)),str=(v,n,def)=>typeof v==='string'&&v.trim()?v.slice(0,n):def,list=v=>Array.isArray(v)?v:[],obj=v=>v&&typeof v==='object'?v:{},one=(v,a,def)=>a.includes(v)?v:def;
 const uniq=()=>{const seen=new Set();return x=>!seen.has(x)&&!!seen.add(x)},taken=x=>own(SY,x)||FIGS.some(f=>f.id===x),n1=uniq(),n2=uniq(),n3=uniq(),n4=uniq();
 const twins=list(o.twins).filter(t=>t&&/^c[0-9a-z]{1,30}$/.test(t.id)&&!taken(t.id)&&FIGS.some(f=>f.id===t.of)&&n4(t.id)).slice(0,200).map(t=>({id:t.id,of:t.of,name:str(t.name,18,'Copy')})),stock=[...FIGS,...twins.map(t=>({id:t.id,inst:FIGS.find(f=>f.id===t.of).inst}))];
 const samples=list(o.samples).filter(m=>m&&/^m[0-9a-z]{1,30}$/.test(m.id)&&!taken(m.id)&&n1(m.id)).map(m=>{const a=num(m.a,0,.99,0);return{id:m.id,name:str(m.name,14,'Sample'),a,b:Math.max(a+.01,num(m.b,0,1,1)),p:int(m.p,-12,12,0),g:num(m.g,0,4,1),rev:!!m.rev,...(TUNES.includes(m.tune)?{tune:m.tune}:{}),...(SYNCS.includes(m.sync)?{sync:m.sync}:{})}}),isS=x=>samples.some(m=>m.id===x);
 const beats=list(o.beats).filter(b=>b&&/^b[0-9a-z]{1,30}$/.test(b.id)&&!taken(b.id)&&['drum','tune','arp','audio'].includes(b.kind)&&n2(b.id)).map(b=>{const r={id:b.id,name:str(b.name,18,'Untitled'),kind:b.kind,look:int(b.look,0,9999,1)};
  if(b.kind==='audio'){const B8=[1,2,3,4,5,6,7,8],cuts=(m,r)=>{const a=num(m.a,0,.98,0),z=num(m.b,.02,1,1);if(z-a<.0199)return;if(a>0)r.a=a;if(z<1)r.b=z;if(m.part&&B8.includes(m.full)){r.part=1;r.full=m.full}};r.bars=one(b.bars,B8,1);cuts(b,r);const off=num(b.off,-.3,.3,0);if(off)r.off=off;if(TUNES.includes(b.tune))r.tune=b.tune;for(const v of[1,2,3]){const m=obj(b.more)[v];if(m&&typeof m==='object'){const z=num(m.off,-.3,.3,0);r.more={...r.more,[v]:{bars:one(m.bars,B8,1),...(z?{off:z}:{}),...(TUNES.includes(m.tune)?{tune:m.tune}:{})}};cuts(m,r.more[v])}}return r}
  if(b.kind==='drum'){const s=[...new Set(list(b.smp).filter(isS))];if(s.length)r.smp=s}else r.inst=own(INST,b.inst)||isS(b.inst)?b.inst:'pluck';if(b.fol)r.fol=1;
  if(b.kind!=='arp'&&Array.isArray(b.div))r.div=[0,1,2,3].map(i=>one(b.div[i],[4,3,6,8],4));const okRow=k=>b.kind==='tune'?/^[0-7]$/.test(k)||/^n-?\d\d?$/.test(k)&&Math.abs(+k.slice(1))<=36:[...DR,RIM,CY,...TM,...DX].some(d=>d[0]===k)||!!r.smp?.includes(k);
  r.pats=[0,1,2,3].map(i=>{const p=obj(list(b.pats)[i]);if(b.kind==='arp')return{p:own(APAT,p.p)?p.p:'up',s:own(ARH,p.s)?p.s:'e',o:int(p.o,1,3,1),g:num(p.g,.1,4,1.4)};return Object.fromEntries(Object.entries(p).filter(([k,v])=>okRow(k)&&/^[xo.]{1,40}$/.test(v)))});return r});
 const okI=x=>own(INST,x)||isS(x),insts={},P=obj(o.pads);for(const f of stock)if(f.inst&&okI(obj(o.insts)[f.id]))insts[f.id]=o.insts[f.id];
 const known=x=>stock.some(f=>f.id===x)||beats.some(b=>b.id===x),stage=o.stage.slice(0,SOLO).map(s=>s&&known(s.id)&&n3(s.id)?{id:s.id,v:int(s.v,0,3,0),g:num(s.g,VMIN,1,VOL0)}:null);
 const fx={},names={};for(const[k,v]of Object.entries(obj(o.fx)))if((known(k)||k==='pads')&&v){fx[k]={};for(const x in FX0)fx[k][x]=num(v[x],x==='pan'?-100:0,100,FX0[x])}
 for(const f of stock)if(str(obj(o.names)[f.id],18,''))names[f.id]=str(o.names[f.id],18,'');
 return{bpm:int(o.bpm,60,180,100),key:int(o.key,0,11,9),swing:num(o.swing,0,60,0),vol:num(o.vol,0,100,80),q:own(QS,o.q)?o.q:'bar',stage,beats,cur:beats.some(b=>b.id===o.cur)?o.cur:beats[0]?.id||null,mv:int(o.mv,0,3,0),samples,prog:own(PROG,o.prog)?o.prog:'pop',own:['III','VI','VII','III'].map((x,i)=>typeof list(o.own)[i]==='string'&&own(DG,o.own[i])?o.own[i]:x),rich:o.rich===0?0:1,pump:num(o.pump,0,100,25),cap:one(o.cap,[0,4,6,8,12],0),twins,fx,found:CREWS.map(c=>c.id).filter(x=>list(o.found).includes(x)),inks:list(o.inks).filter(isHex).slice(0,5),names,song:str(o.song,24,'My song'),sig:own(SIGS,o.sig)?o.sig:'4/4',insts,pads:{mode:one(P.mode,Object.keys(PMODE),'drum'),inst:okI(P.inst)?P.inst:'pluck',safe:P.safe?1:0,rep:one(P.rep,Object.keys(REP),''),div:one(P.div,[4,3,6,8],4),scr:own(SCR,P.scr)||isS(P.scr)?P.scr:'wahh'}}}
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
 const sounds={},art={};let bad=0;for(const id of soundIds(state)){let x=null;try{if(typeof o.sounds?.[id]==='string')x=from64(o.sounds[id])}catch{}if(x)sounds[id]=x;if(!x||!await canRead(x))bad++}
 for(const f of[...FIGS,...state.twins,...state.beats]){const q=o.art&&own(o.art,f.id)&&o.art[f.id];if(q&&isPng(q.url))art[f.id]={url:q.url,face:{on:!!q.face?.on,x:+q.face?.x||50,y:+q.face?.y||48}};const l=q&&art[f.id]&&cleanObs(q.obs);if(l)art[f.id].obs=l}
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
for(const i of['ink','wheel','drop','board','pads','deck'])$(i).addEventListener('touchstart',e=>{if(e.cancelable&&(i!=='board'||e.target.closest('.pad.full')))e.preventDefault()},{passive:false});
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
function view(){const v={'#beats':'beats','#pads':'pads'}[location.hash]||'stage';for(const[k,t]of[['stage','tabStage'],['beats','tabBeats'],['pads','tabPads']]){$(k+'View').hidden=k!==v;$(t).classList.toggle('on',k===v)}if(v!=='beats'){if(take)$('tdone').onclick();recOn=false;if(solo)setSolo(false)}if(v!=='pads'){padsOff();deckOff();if(padOn)stopRec()}drawMine();drawGrid();drawFxStage();drawPads();if(v==='pads'&&!$('psay').textContent)psay('Tap the pads. Press Record to turn what you play into a beat.')}
for(const[t,h]of[['tabStage','stage'],['tabBeats','beats'],['tabPads','pads']])$(t).onclick=()=>{location.hash=h};addEventListener('hashchange',view);
function boot(){let o;try{o=JSON.parse(localStorage.getItem(KEY))}catch{}
 if(o&&Array.isArray(o.beats)&&Array.isArray(o.stage)){if(!o.prog){o.prog='dream';o.pump=0}S={...S,...o,pads:{...S.pads,...o.pads},insts:{...o.insts}};useNames();if(!SIGS[S.sig])S.sig='4/4';if(!instOk(S.pads.inst))S.pads.inst='pluck';if(!SCR[S.pads.scr]&&!smpl(S.pads.scr))S.pads.scr='wahh';if(!PROG[S.prog])S.prog='pop';S.stage=S.stage.map(s=>s&&fig(s.id)?s:null);if(S.cur&&!cur())S.cur=S.beats[0]?.id||null}
 useNames();
 $('key').value=S.key;$('swing').value=S.swing;$('rich').value=S.rich;$('pump').value=S.pump;$('cap').value=S.cap;drawChords();drawSig();$('vol').value=S.vol;$('bpm').textContent=S.bpm;drawQ();drawPlay();crewNow=crewsOn().map(c=>c.id);drawFound();drawStage();view()}
boot();const looksReady=loadLooks();
try{const t=sessionStorage.getItem(KEY);if(t){sessionStorage.removeItem(KEY);talk(t);$('tip').textContent=t}}catch{}
})();
