// The Start tab: an FM-1 mockup that lights the controls to use, beside the real LOOM-8 screen for each move.
// Lessons and picture positions come from start-data.js (START). Screens and sounds were captured from the
// official browser version of LOOM-8. The panel's proportions follow the drawing in the LOOM-8 manual.
(()=>{
const TC=['#ff5caa','#28ccc0','#f4c83c','#6898ff','#ff8840','#28af50','#b288ff','#d6b088'];
const el=s=>document.querySelector(s),kk=t=>t.replace(/<k>/g,'<span class="k">').replace(/<\/k>/g,'</span>');

/* ---------- the panel ---------- */
const KNOBS={MASTER:[105,104],SELECT:[215,104],PRESETS:[105,209],ALGORITHM:[215,209],'KNOB 1':[610,104],'KNOB 2':[714,104],'KNOB 3':[818,104],'KNOB 4':[922,104]};
const BTNS={'OCT-':[72,268,82,38],'OCT+':[170,268,82,38]};
['FX','SEL','ENV','LFO','EDIT','GLO'].forEach((n,i)=>BTNS[n]=[582+i*63,174,54,48]);
['HOME','SAVE','ARP','SEQ','PLAY','REC'].forEach((n,i)=>BTNS[n]=[582+i*63,236,54,48]);
const AFTER=[0,1,2,4,5,7,8,9,11,12,14],PITCH=904/16,KW=PITCH*.8;
const keyBox=n=>{const i=+n.slice(1)-1;return n[0]=='w'?[48+i*PITCH+(PITCH-KW)/2,456,KW,140]:[48+(AFTER[i]+1)*PITCH-KW/2,356,KW,88]};
const LIT_W=[0,2,4,6,7,9,11,12,14,16,18,19,21,23,24,26],LIT_B=[1,3,5,8,10,13,15,17,20,22,25],LIT_BTN=['FX','SEL','ENV','LFO','EDIT','GLO','HOME','SAVE','ARP','SEQ','PLAY','REC','OCT-','OCT+'];
const T=(x,y,s,size,fill,o)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" text-anchor="middle" font-weight="700"'+(o||'')+'>'+s+'</text>';
/* acts: [kind, names, n]: p press, h hold, c together, t turn. lit: [buttons, keys] as bit masks */
function panel(acts,shot,lit,tap){
  acts=acts||[];const on={},many=acts.length>1;
  acts.forEach(([k,names,n],i)=>names.forEach(x=>{(on[x]=on[x]||[]).push({k,n,i:i+1})}));
  const dim=acts.length?' opacity=".5"':'';let s='<svg class="fm1" viewBox="0 18 1000 640" role="img" aria-label="FM-1 panel. '+(say(acts)||'No control highlighted')+'">';
  s+='<rect x="4" y="22" width="992" height="602" rx="44" fill="#3a3d42"/><rect x="58" y="258" width="210" height="58" rx="14" fill="#26282c"/><rect x="568" y="160" width="400" height="140" rx="18" fill="#26282c"/><rect x="36" y="340" width="928" height="270" rx="18" fill="#26282c"/><rect x="300" y="44" width="236" height="236" rx="26" fill="#111214"/>';
  const hit=n=>tap?' data-ctl="'+n+'" tabindex="0" role="button" aria-label="'+n+'" style="cursor:pointer"':'';
  if(shot)s+='<svg x="308" y="52" width="220" height="220" viewBox="0 '+shot[1]*240+' 240 240"><image href="'+shot[0]+'" width="240" height="'+shot[2]*240+'"/></svg>';
  let top='';const both=on.PRESETS&&on.ALGORITHM;
  for(const n in KNOBS){const [x,y]=KNOBS[n],a=on[n];
    s+='<g'+hit(n)+(a?'':dim)+'><circle cx="'+x+'" cy="'+y+'" r="30" fill="#26282c"/><circle cx="'+x+'" cy="'+y+'" r="25" fill="'+(a?'#ffb454':'#1f2124')+'" stroke="#55585e" stroke-width="2"/>'+(a&&many?'':'<path d="M'+x+' '+(y-20)+'v11" stroke="'+(a?'#171a31':'#e8e8ea')+'" stroke-width="4" stroke-linecap="round"/>')+(a?'':T(x,y-37,n,19,'#e8e8ea'))+(tap?'<rect x="'+(x-50)+'" y="'+(y-56)+'" width="100" height="90" fill="transparent"/>':'')+'</g>';
    if(a){const d=a[0].n,arc=(f)=>{const q=f>0?1:-1;return '<g class="turn'+(q<0?' ccw':'')+'" style="transform-origin:'+x+'px '+y+'px"><path d="M'+(x-q*33)+' '+(y+20)+'A39 39 0 1 '+(q>0?1:0)+' '+(x+q*33)+' '+(y+20)+'" fill="none" stroke="#ffb454" stroke-width="6" stroke-linecap="round"/><path d="M'+(x+q*46)+' '+(y+14)+'L'+(x+q*30)+' '+(y+34)+'L'+(x+q*22)+' '+(y+10)+'Z" fill="#ffb454"/></g>'};
      top+=d>0?arc(1):d<0?arc(-1):'<circle class="ring" cx="'+x+'" cy="'+y+'" r="37" fill="none" stroke="#ffb454" stroke-width="6" stroke-dasharray="24 11"/>';
      top+=tag(n=='ALGORITHM'?x+10:x,both&&n=='ALGORITHM'?y+62:y-50,n,24)+(many?T(x,y+11,a.map(q=>q.i).join(' '),a.length>1?22:32,'#171a31'):'')}}
  for(const n in BTNS){const [x,y,w,h]=BTNS[n],a=on[n],b=lit&&lit[0]>>>LIT_BTN.indexOf(n)&1;
    s+='<g'+hit(n)+(a?'':dim)+'><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="9" fill="'+(a?'#ffb454':'#2e3135')+'" stroke="'+(a?'#ffb454':'#55585e')+'" stroke-width="2"/>'+T(x+w/2,y+h/2+7,n.replace('-','−'),n.length>3?18:20,a?'#171a31':'#e8e8ea')+(b?'<circle cx="'+(x+w-8)+'" cy="'+(y+8)+'" r="6" fill="#7fdce6"/>':'')+'</g>';
    if(a&&a.some(q=>q.k=='h'))top+='<rect class="hold" x="'+(x-5)+'" y="'+(y-5)+'" width="'+(w+10)+'" height="'+(h+10)+'" rx="13" fill="none" stroke="#ffb454" stroke-width="5"/>'}
  const keys=[];for(let i=1;i<12;i++)keys.push('b'+i);for(let i=1;i<17;i++)keys.push('w'+i);
  keys.forEach(n=>{const [x,y,w,h]=keyBox(n),a=on[n],wh=n[0]=='w',i=+n.slice(1),b=lit&&lit[1]>>>(wh?LIT_W:LIT_B)[i-1]&1;
    s+='<g'+hit(n)+'><rect x="'+x.toFixed(1)+'" y="'+y+'" width="'+w.toFixed(1)+'" height="'+h+'" rx="'+(w/2).toFixed(1)+'" fill="'+(a?'#ffb454':wh?'#d9dadc':'#111214')+'" stroke="'+(a?'#ffb454':wh?'#d9dadc':'#55585e')+'" stroke-width="2"'+(a?'':dim)+'/>'+T((x+w/2).toFixed(1),wh?580:408,i,25,a||wh?'#171a31':'#f2f2f4')+(b?'<circle cx="'+(x+w/2).toFixed(1)+'" cy="'+(y+(wh?26:20))+'" r="8" fill="'+(a?'#0f6b75':wh?'#1899a6':'#7fdce6')+'"/>':'')+'</g>';
    if(a&&a[0].k=='h')top+='<rect class="hold" x="'+(x-5).toFixed(1)+'" y="'+(y-5)+'" width="'+(w+10).toFixed(1)+'" height="'+(h+10)+'" rx="'+(w/2+5).toFixed(1)+'" fill="none" stroke="#ffb454" stroke-width="5"/>'});
  /* verb labels for buttons and keys, one a group, pushed apart on their row */
  const rows={};
  acts.forEach(([k,names,n],i)=>{const x0=names[0];if(KNOBS[x0])return;
    const isKey=/^[wb]\d/.test(x0),bx=names.map(q=>isKey?keyBox(q):BTNS[q]),xs=bx.map(q=>q[0]+q[2]/2),x=(Math.min(...xs)+Math.max(...xs))/2;
    const verb={p:'PRESS',h:'HOLD',c:'TOGETHER'}[k]+(n>1?' ×'+n:'');
    const y=isKey?(x0[0]=='w'?636:336):x0.startsWith('OCT')?250:bx[0][1]<200?152:320;
    (rows[y]=rows[y]||[]).push({x,s:(many?(i+1)+' ':'')+verb})});
  for(const y in rows){const r=rows[y].sort((a,b)=>a.x-b.x);let edge=20;r.forEach(q=>{q.w=q.s.length*16+22;q.x=Math.max(q.x,edge+q.w/2);edge=q.x+q.w/2+6});
    let lim=985;for(let i=r.length-1;i>=0;i--){const q=r[i];q.x=Math.min(q.x,lim-q.w/2);lim=q.x-q.w/2-6}
    r.forEach(q=>top+=tag(q.x,+y,q.s,26))}
  return s+top+'</svg>'}
function tag(x,y,s,size){const w=s.length*size*.6+20;x=Math.max(w/2+8,Math.min(992-w/2,x));return '<g><rect x="'+(x-w/2).toFixed(1)+'" y="'+(y-size*.86).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+(size*1.22).toFixed(1)+'" rx="8" fill="#ffb454"/>'+T(x.toFixed(1),(y+size*.08).toFixed(1),s,size,'#171a31')+'</g>'}
const nm=n=>/^w\d/.test(n)?'white '+n.slice(1):/^b\d/.test(n)?'black '+n.slice(1):n;
function say(acts){return acts.map(([k,names,n])=>({p:'Press ',h:'Hold ',c:'Press together ',t:'Turn '}[k])+names.map(nm).join(', ')+(k=='t'?(n>0?' right':n<0?' left':''):'')).join('. ')}

/* ---------- sound: real LOOM-8 recordings ---------- */
let au=null,auBtn=null,auTick=null;
const setBtn=(b,s)=>{if(b)b.textContent=(s=='on'?'❚❚ Pause':s=='pause'?'▶ Resume':b.dataset.l)};
function hush(){if(au){au.pause();au=null}setBtn(auBtn,'off');auBtn=null;if(auTick)auTick(-1);auTick=null}
function hear(btn,file,tick){
  if(auBtn===btn&&au){if(au.paused){au.play();setBtn(btn,'on')}else{au.pause();setBtn(btn,'pause')}return}
  hush();stop();au=new Audio('start/'+file+'.mp3');auBtn=btn;auTick=tick||null;setBtn(btn,'on');const me=au;
  au.onended=()=>{if(au===me)hush()};au.play().catch(()=>{if(au===me){hush();btn.textContent='No sound here'}});
  if(tick){const f=()=>{if(au!==me)return;tick(me.currentTime);requestAnimationFrame(f)};f()}}
const hb=(file,l)=>'<button class="hear" data-snd="'+file+'" data-l="'+l+'">'+l+'</button>';

/* ---------- the ideas: pictures first ---------- */
const X=s=>[...s].map((c,i)=>c=='x'?i:-1).filter(i=>i>=0);
const cells=(p,c,n)=>'<span class="cells" style="--n:'+(n||16)+'">'+[...Array(n||16)].map((_,i)=>'<i'+(p.includes(i)?' style="background:'+c+'"':'')+'></i>').join('')+'</span>';
const PARTS=[['Drums','the pulse',TC[0]],['Bass','the weight',TC[1]],['Chords','the mood',TC[3]],['Melody','the part you hum',TC[4]]];
/* four bars of the song as notes: [step, height 0-1, length] */
const DIA=[[0,2,4],[0,2,4],[0,2,4],[0,2,4]],ROOT=[-2,-4,0,-3];
const roll=k=>{const o=[];for(let b=0;b<4;b++){const r=ROOT[b]*.045,at=b*16;
  if(k==0){[0,7,10].forEach(s=>o.push([at+s,.05,1]));[4,12].forEach(s=>o.push([at+s,.45,1]));for(let s=0;s<16;s+=2)o.push([at+s,.85,1])}
  if(k==1){[0,3,10].forEach(s=>o.push([at+s,.3+r,1.6]));o.push([at+13,.62+r,1.6])}
  if(k==2)[.3,.5,.7].forEach(h=>o.push([at,h+r,15.4]));
  if(k==3)[[0,.3],[3,.66],[6,.5],[10,.38]].forEach(([s,h])=>o.push([at+s,h+r,1.6]))}return o};
const rollSvg=(k,c)=>'<svg viewBox="0 0 640 60" preserveAspectRatio="none" class="roll">'+[1,2,3].map(b=>'<path d="M'+b*160+' 0V60" stroke="#2c3054" vector-effect="non-scaling-stroke"/>').join('')+roll(k).map(([s,h,l])=>'<rect x="'+(s*10+1)+'" y="'+(52-h*50).toFixed(1)+'" width="'+(l*10-2)+'" height="7" rx="2" fill="'+c+'"/>').join('')+'</svg>';
const SECT=[['Intro',2,4,[0,0,1,1]],['Build',3,4,[1,1,1,0]],['Full groove',1,8,[1,1,1,1]],['Outro',2,4,[0,0,1,1]]];
const CTL={MASTER:'Volume. The only knob with a normal start and end.',SELECT:'<b>Which page.</b> Moves through the pages under a button, and down lists.',PRESETS:'<b>Which thing.</b> Browses sounds, kits, effects or patterns, depending on the page.',ALGORITHM:'<b>Which track.</b> T1 to T8, then COND, THROW, WEAVE and MOD. In a list it changes the value.',
 'KNOB 1':'Changes the first value at the bottom of the screen.','KNOB 2':'Changes the second value at the bottom of the screen.','KNOB 3':'Changes the third value at the bottom of the screen.','KNOB 4':'Changes the fourth value at the bottom of the screen.',
 'OCT-':'Keys an octave lower. On Steps: the bar before.','OCT+':'Keys an octave higher. On Steps: the next bar.',FX:'Effects for this track, its sends, and throws.',SEL:'A list of everything else this page can do. It also means yes.',ENV:'How notes start and end, and the filter.',LFO:'Makes a knob move by itself.',EDIT:'The track\'s sound.',GLO:'The mixer, shared effects, master, projects and settings.',
 HOME:'Arrange and Song. Held, it undoes (<k>REC</k>), redoes (<k>PLAY</k>) or resets a knob. It also means no.',SAVE:'Saves the project. Held with a white key, saves a copy or a sound.',ARP:'Players: arp, strum, hold, random. Also Weave.',SEQ:'The track\'s steps. <b>Hold it and the keys play notes</b> to choose what you will write.',PLAY:'Start and stop.',REC:'Held with PLAY: record live. Tapped while stopped on Steps: enter notes one by one.'};
const ctl=n=>/^w/.test(n)?['White key '+n.slice(1),'On Steps: step '+n.slice(1)+' of the bar. On Arrange: scene '+n.slice(1)+'. While you hold <k>SEQ</k>, or on sound pages: the note '+'FGABCDE'[(+n.slice(1)-1)%7]+'.']:/^b/.test(n)?['Black key '+n.slice(1),'On T1: picks the '+['kick','snare','hat','open hat','clap','low tom','high tom','conga','shaker','string','FM sound'][+n.slice(1)-1]+'. '+(+n.slice(1)<9?'On Arrange and Mix: mutes track '+n.slice(1)+'.':'')+' On synth tracks: a black note.']:[n,CTL[n]];
const ANAT=[[-5,5,'Track, button and page: T1, SEQ, Steps.'],[105,5,'Scene and tempo. "unsaved" shows when there are changes.'],[-5,14,'The sound a key press will write.'],[-5,39,'The 16 steps. White key 5 is cell 5. The bright cell is playing.'],[105,62,'Where you are: track, pattern, scene. The dots are pages, so turn <k>SELECT</k>.'],[-5,76,'Four values, one for each of <k>KNOB 1</k> to <k>KNOB 4</k>.'],[-5,93,'What the controls do here. Read this line whenever you are lost.']];
const IDEAS={
 sizes(){const r=(v,h,t)=>'<div class="lv">'+v+'<p><b>'+h+'</b> '+t+'</p></div>',c=TC[0];
  return '<div class="lvs">'+r('<span class="cells one"><i style="background:'+c+'"></i></span>','Step','One slot in time. It holds a note, a chord or a drum hit.')
  +r(cells([0,7,10],c),'Pattern','16 steps make a bar, and a pattern loops. This one is just the kick.')
  +r('<span class="lane"><b style="background:'+c+'">T1</b>'+cells([0,2,4,6,7,8,10,12,14],c)+'</span>','Track','One instrument with its own sound and 8 patterns. You have 8 tracks.')
  +r('<span class="stack">'+TC.map((c,i)=>'<b style="background:'+c+(i>4||i==2?';opacity:.3':'')+'"></b>').join('')+'</span>','Scene','All tracks at one moment: who plays which pattern, and who is silent.')
  +r('<span class="blocks">'+SECT.map(s=>'<b style="flex:'+s[2]+'">S'+s[1]+'</b>').join('')+'</span>','Song','Scenes in a row, each for a number of bars.')+'</div>'
  +'<div class="acts">'+hb('beat','▶ A pattern')+hb('tune','▶ A scene')+hb('song','▶ The song')+'</div>'},
 jobs(){return '<div class="jobs">'+PARTS.map(([n,w,c],i)=>'<div><p><b style="color:'+c+'">'+n+'</b> '+w+'</p>'+rollSvg(i,c)+'</div>').join('')+'</div><p class="cap">Four bars of the song you will build. Left to right is time, up is higher.</p><div class="acts">'+hb('beat','▶ Drums')+hb('bass','▶ + bass')+hb('cond','▶ + chords')+hb('tune','▶ + melody')+'</div>'},
 shape(){return '<div class="map" id="map"><div class="mh">'+SECT.map(s=>'<b style="flex:'+s[2]+'">'+s[0]+'<small>S'+s[1]+', '+s[2]+' bars</small></b>').join('')+'</div>'+PARTS.map(([n,,c],i)=>'<div class="ml"><span>'+n+'</span>'+SECT.map(s=>'<i style="flex:'+s[2]+(s[3][i]?';background:'+c:'')+'"></i>').join('')+'</div>').join('')+'<div class="ml en"><span>Energy</span>'+SECT.map((s,i)=>'<i style="flex:'+s[2]+'"><u style="height:'+[35,65,100,35][i]+'%"></u></i>').join('')+'</div><em id="head"></em></div><p class="cap">Nothing here is new material. The same four loops come and go, and that alone makes a song.</p><div class="acts">'+hb('song','▶ Play the finished song (48 s)')+'</div>'},
 panel(){return '<div id="tour">'+panel([],null,null,true)+'</div><p id="ctl" class="ctl" aria-live="polite">Tap any knob, button or key.</p><ol class="rule"><li><b>Which track?</b> <span class="k">ALGORITHM</span></li><li><b>Which topic?</b> A button, such as <span class="k">EDIT</span> or <span class="k">FX</span></li><li><b>Which page?</b> <span class="k">SELECT</span></li><li><b>Which sound or effect?</b> <span class="k">PRESETS</span></li><li><b>How much?</b> <span class="k">KNOB 1</span> to <span class="k">KNOB 4</span></li></ol>'},
 screen(){return '<div class="anat"><div class="shot" style="'+bg(['start/x-screens.png',0,2])+'">'+ANAT.map(([x,y],i)=>'<b style="left:'+x+'%;top:'+y+'%">'+(i+1)+'</b>').join('')+'</div><ol>'+ANAT.map(a=>'<li>'+kk(a[2])+'</li>').join('')+'</ol></div>'},
 moves(){return '<div class="g3"><div><h4>Press</h4><p>A quick tap opens a page or writes a step.</p></div><div><h4>Hold, then press</h4><p>Keep the first one down. Holding <span class="k">SEQ</span> turns the steps into a piano.</p></div><div><h4>Turn</h4><p>Slow for fine steps, fast for big jumps.</p></div></div>'
  +panel([['h',['SEQ'],null],['c',['w5','w7','w9'],null],['t',['KNOB 1'],1]],null,[0,0])
  +'<p class="cap">In the lessons, amber is what to use, numbers are the order, and a blue dot is a light that is on.</p>'
  +'<div class="two"><div class="shot sm" style="'+bg(['start/x-screens.png',1,2])+'"></div><ul><li><b>Lost?</b> Hold any button for a second and it explains itself.</li><li><b>Mistake?</b> Hold <span class="k">HOME</span>, press <span class="k">REC</span> to undo.</li><li><b>Stuck note?</b> Hold <span class="k">SEL</span>, press <span class="k">PLAY</span>.</li><li><b>In a list?</b> <span class="k">HOME</span> goes back.</li></ul></div>'}
};
const bg=([f,i,n])=>'background-image:url('+f+');background-position:0 '+(n>1?i/(n-1)*100:0)+'%';

/* ---------- the lessons ---------- */
let at=0,mv=0,sdone=[];try{sdone=JSON.parse(localStorage.getItem('loom8-start'))||[];at=Math.max(0,START.findIndex(l=>l.id==localStorage.getItem('loom8-start-at')))}catch(e){}
const keep=()=>{try{localStorage.setItem('loom8-start',JSON.stringify(sdone));localStorage.setItem('loom8-start-at',START[at].id)}catch(e){}};
const shotOf=(l,i)=>['start/'+l.id+'.png',i,l.m.length];
function stage(){const l=START[at],m=l.m[mv],n=l.m.length,sh=shotOf(l,mv);
  el('#sp').innerHTML=panel(m.c,sh,m.l);
  el('#sshot').style.cssText=bg(sh);
  el('#stext').innerHTML='<b class="n">'+(mv+1)+' of '+n+'</b> '+kk(m.t);
  document.querySelectorAll('#sdots button').forEach((b,i)=>{b.className=i==mv?'on':i<mv?'was':'';b.setAttribute('aria-current',i==mv?'step':'false')});
  document.querySelectorAll('#sall li').forEach((b,i)=>b.classList.toggle('on',i==mv));
  nav2()}
function nav2(){const l=START[at],end=!l.m||mv==l.m.length-1;
  el('#sback').disabled=at==0&&mv==0;el('#snext').textContent=!end?'Next':at==START.length-1?'Done':'Next lesson'}
function lesson(i,m,scroll){hush();at=Math.max(0,Math.min(START.length-1,i));const l=START[at];mv=l.m?(m<0?l.m.length-1:m||0):0;keep();
  const c=el('#scard'),d=sdone.includes(l.id);
  c.innerHTML='<h2><em>'+(d?'✓':at+1)+'</em>'+l.t+'</h2><div class="goal"><p><b>You\'ll get:</b> '+l.g+'</p><p><b>Why:</b> '+kk(l.w)+'</p></div>'
   +(l.m?'<div id="sp"></div><div class="row2"><button id="sshot" class="shot" aria-label="The LOOM-8 screen after this move. Tap to enlarge"></button><p id="stext" aria-live="polite"></p></div><div id="sdots">'+l.m.map((_,i)=>'<button aria-label="Move '+(i+1)+'"></button>').join('')+'</div>'
     :IDEAS[l.idea]())
   +(l.n?'<p class="note">'+kk(l.n)+'</p>':'');
  const pic=l.m&&new Image();if(pic)pic.src='start/'+l.id+'.png';
  el('#shear').innerHTML=l.s?hb(l.id,'▶ Hear it'):'';
  el('#sall').innerHTML=l.m?'<summary>All '+l.m.length+' moves</summary><ol>'+l.m.map(m=>'<li>'+kk(m.t)+'</li>').join('')+'</ol>':'';el('#sall').hidden=!l.m;
  el('#sjump').value=at;el('#scount').textContent=sdone.length+' of '+START.length+' done';el('#sbar i').style.width=sdone.length/START.length*100+'%';
  if(l.m)stage();else nav2();
  if(scroll){const y=el('#v-start').getBoundingClientRect().top+scrollY-document.querySelector('nav').offsetHeight;if(scrollY>y)scrollTo(0,y)}}
function step(d){const l=START[at];
  if(d>0){if(l.m&&mv<l.m.length-1){mv++;stage()}else{if(!sdone.includes(l.id))sdone.push(l.id);keep();lesson(at+1,0,true)}}
  else if(l.m&&mv>0){mv--;stage()}else if(at>0)lesson(at-1,-1,true)}
const sj=el('#sjump');let grp=null;
START.forEach((l,i)=>{if(!grp||grp.label!=l.p){grp=document.createElement('optgroup');grp.label=l.p;sj.append(grp)}grp.append(new Option((i+1)+'. '+l.t,i))});
sj.onchange=()=>lesson(+sj.value,0,true);
el('#snext').onclick=()=>step(1);el('#sback').onclick=()=>step(-1);
el('#v-start').addEventListener('click',e=>{const b=e.target.closest('[data-snd]');
  if(b)return hear(b,b.dataset.snd,b.dataset.snd=='song'&&el('#map')?t=>{const h=el('#head');if(!h)return;h.style.opacity=t<0?0:1;h.style.setProperty('--at',Math.min(1,Math.max(0,t)/48))}:null);
  const dots=e.target.closest('#sdots button');if(dots){mv=[...dots.parentNode.children].indexOf(dots);return stage()}
  const li=e.target.closest('#sall li');if(li){mv=[...li.parentNode.children].indexOf(li);stage();return el('#sp').scrollIntoView({block:'nearest'})}
  if(e.target.closest('#sshot'))return el('.row2').classList.toggle('big');
  const c=e.target.closest('[data-ctl]');if(c)tour(c.dataset.ctl)});
function tour(n){const [h,t]=ctl(n);el('#tour').innerHTML=panel([['p',[n],null]].map(a=>KNOBS[n]?['t',[n],0]:a),null,null,true);el('#ctl').innerHTML='<b>'+h.replace('-','−')+'.</b> '+kk(t)}
el('#v-start').addEventListener('keydown',e=>{const c=e.target.closest('[data-ctl]');if(c&&(e.key=='Enter'||e.key==' ')){e.preventDefault();const n=c.dataset.ctl;tour(n);document.querySelector('[data-ctl="'+n+'"]').focus()}});
addEventListener('keydown',e=>{if(!el('#v-start').classList.contains('on')||/SELECT|INPUT/.test(e.target.tagName))return;if(e.key=='ArrowRight')step(1);if(e.key=='ArrowLeft')step(-1)});
/* leaving the tab, or starting a browser sketch elsewhere, stops the recording */
document.querySelector('nav').addEventListener('click',hush);document.addEventListener('click',e=>{if(e.target.closest('#v-song .hear,#v-feat .hear'))hush()},true);
lesson(at,0);
})();
