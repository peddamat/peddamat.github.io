// Plays a guide built by guidekit: one move at a time, with the panel or page showing where to press.
// Everything it shows comes from guide-data.js (GUIDE).
const kit=(()=>{
const q=s=>document.querySelector(s),L=GUIDE.lessons,P=GUIDE.panel,C=P?P.controls:{};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const words=t=>t.replace(/<k>(.*?)<\/k>/g,(_,n)=>P?'<button class="k" data-find="'+n+'">'+n+'</button>':'<b class="k">'+n+'</b>');
const alias=n=>P&&P.alias&&P.alias[n]||n,said=n=>C[n]&&C[n].say||n;

/* ---------- pictures ---------- */
const T=(x,y,s,size,fill)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" text-anchor="middle" font-weight="700">'+esc(s)+'</text>';
/* one screen out of a strip: s is [file, top, width, height, height of the whole file], v an optional part of it */
const screen=(s,x,y,w,h,v)=>{const b=v||[0,0,s[2],s[3]];return '<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="'+b[0]+' '+(b[1]+s[1])+' '+b[2]+' '+b[3]+'"><image href="shots/'+s[0]+'" width="'+s[2]+'" height="'+s[4]+'"/></svg>'};
const say=a=>a.map(([k,ns,n])=>({p:'Press ',h:'Hold ',c:'Press together ',t:'Turn '}[k])+ns.map(said).join(', ')+(k=='t'?(n>0?' right':n<0?' left':''):'')).join('. ');
/* acts are [kind, names, n]: p press, h hold, c together, t turn (n: 1 right, -1 left, 0 either way) */
function panel(acts,s,lit,tap){
  acts=acts||[];lit=lit||[];const [vx,vy,vw,vh]=P.viewBox,on={},many=acts.length>1,rows={};
  acts.forEach(([k,ns,n],i)=>ns.forEach(x=>(on[x]=on[x]||[]).push({k,n,i:i+1})));
  const dim=acts.length?' opacity=".5"':'',put=(y,x,t,size)=>(rows[y]=rows[y]||[]).push({x,t,size});
  let o='<svg class="panel" viewBox="'+P.viewBox.join(' ')+'" role="img" aria-label="'+esc(P.name+' panel. '+(say(acts)||'Nothing highlighted'))+'">',top='';
  P.body.forEach(b=>o+='<rect x="'+b[0]+'" y="'+b[1]+'" width="'+b[2]+'" height="'+b[3]+'" rx="'+b[4]+'" fill="'+b[5]+'"/>');
  if(s&&P.screen)o+=screen(s,...P.screen);
  for(const n in C){const c=C[n],a=on[n],hit=tap?' data-ctl="'+n+'" tabindex="0" role="button" aria-label="'+esc(said(n))+'"':'',lab=c.label==null?n:c.label;
    if(c.type=='knob'){const {x,y,r}=c;
      o+='<g'+hit+(a?'':dim)+'><circle cx="'+x+'" cy="'+y+'" r="'+(r+5)+'" fill="#26282c"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" class="'+(a?'lit':'')+'" fill="#1f2124" stroke="#55585e" stroke-width="2"/>'+(a&&many?T(x,y+r*.4,a.map(e=>e.i).join(' '),a.length>1?r*.9:r*1.25,'var(--on)'):'<path d="M'+x+' '+(y-r*.8)+'v'+r*.44+'" stroke="'+(a?'var(--on)':'#e8e8ea')+'" stroke-width="4" stroke-linecap="round"/>')+(a?'':T(x,y-r-12,lab,vw*.019,'#e8e8ea'))+(tap?'<circle cx="'+x+'" cy="'+(y-8)+'" r="'+(r+22)+'" fill="transparent"/>':'')+'</g>';
      if(a){const d=a[0].n,z=d>0?1:-1,R=r*1.56;
        top+=d?'<g class="turn'+(d<0?' ccw':'')+'" style="transform-origin:'+x+'px '+y+'px"><path d="M'+(x-z*r*1.32)+' '+(y+r*.8)+'A'+R+' '+R+' 0 1 '+(d>0?1:0)+' '+(x+z*r*1.32)+' '+(y+r*.8)+'" class="ln" stroke-width="6"/><path d="M'+(x+z*r*1.84)+' '+(y+r*.56)+'L'+(x+z*r*1.2)+' '+(y+r*1.36)+'L'+(x+z*r*.88)+' '+(y+r*.4)+'Z" class="lit"/></g>':'<circle cx="'+x+'" cy="'+y+'" r="'+r*1.48+'" class="ln" stroke-width="6" stroke-dasharray="24 11"/>';
        put(c.tag||y-r*2,x,lab,vw*.024)}
    }else{const {x,y,w,h}=c,key=c.type=='key',light=c.tone=='light',rx=c.r!=null?c.r:key?w/2:9,mx=x+w/2;
      o+='<g'+hit+'><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" class="'+(a?'lit':'')+'" fill="'+(light?'#d9dadc':key?'#111214':'#2e3135')+'" stroke="#55585e" stroke-width="2"'+(a?'':dim)+'/>'+T(mx,key&&light?y+h-16:y+h/2+vw*.007,lab,key?vw*.025:Math.min(vw*.02,w*1.28/Math.max(2,lab.length)),a?'var(--on)':light?'#17181c':'#e8e8ea')+(lit.includes(n)?'<circle cx="'+(key?mx:x+w-8)+'" cy="'+(key?y+h*.19:y+8)+'" r="'+(key?8:6)+'" fill="'+(light||a?'#1899a6':'#7fdce6')+'"/>':'')+'</g>';
      if(a&&a.some(e=>e.k=='h'))top+='<rect class="hold ln" x="'+(x-5)+'" y="'+(y-5)+'" width="'+(w+10)+'" height="'+(h+10)+'" rx="'+(rx+5)+'" stroke-width="5"/>'}}
  acts.forEach(([k,ns,n],i)=>{const c=C[ns[0]];if(!c||c.type=='knob')return;const xs=ns.map(e=>C[e].x+C[e].w/2);
    put(c.tag||c.y-vh*.03,(Math.min(...xs)+Math.max(...xs))/2,(many?i+1+' ':'')+{p:'PRESS',h:'HOLD',c:'TOGETHER'}[k]+(n>1?' ×'+n:''),vw*.026)});
  /* labels that share a line are pushed apart, then back inside the edges */
  for(const y in rows){const r=rows[y].sort((a,b)=>a.x-b.x);let e=vx+8;r.forEach(t=>{t.w=t.t.length*t.size*.62+20;t.x=Math.max(t.x,e+t.w/2);e=t.x+t.w/2+6});
    e=vx+vw-8;for(let i=r.length-1;i>=0;i--){r[i].x=Math.min(r[i].x,e-r[i].w/2);e=r[i].x-r[i].w/2-6}
    r.forEach(t=>top+='<rect x="'+(t.x-t.w/2)+'" y="'+(y-t.size*.86)+'" width="'+t.w+'" height="'+t.size*1.22+'" rx="8" class="lit"/>'+T(t.x,+y+t.size*.08,t.t,t.size,'var(--on)'))}
  return o+top+'</svg>'}
/* a web page or app screen, with outlines on the things to press */
function page(m,whole){const s=m.s,v=!whole&&m.v||[0,0,s[2],s[3]],u=v[2]/390,b=m.b||[],many=b.length>1;
  return '<svg class="page" viewBox="'+v.join(' ')+'" role="img" aria-label="Screen for this step">'+screen(s,0,0,s[2],s[3])+b.map((r,i)=>{const p=4*u,[x,y,w,h]=[r[0]-p,r[1]-p,r[2]+2*p,r[3]+2*p],t=(many?i+1+' ':'')+(r[4]||''),z=13*u,tw=t.length*z*.6+12*u,ty=y-v[1]>z*1.9?y-z*1.65:y+h+4*u;
    return '<rect class="hold ln halo" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+8*u+'" stroke-width="'+7*u+'"/><rect class="ln" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+8*u+'" stroke-width="'+3*u+'"/>'+(t.trim()?'<rect class="lit" x="'+Math.min(x,v[0]+v[2]-tw)+'" y="'+ty+'" width="'+tw+'" height="'+z*1.45+'" rx="'+4*u+'"/>'+T(Math.min(x,v[0]+v[2]-tw)+tw/2,ty+z*1.08,t,z,'var(--on)'):'')}).join('')+'</svg>'}

/* ---------- sound ---------- */
let au=null,ab=null;
const face=(b,s)=>{if(b)b.textContent=s||b.dataset.l};
function hush(){if(au)au.pause();au=null;face(ab);ab=null}
function hear(b){
  if(ab===b&&au){if(au.paused){au.play();face(b,'❚❚ Pause')}else{au.pause();face(b,'▶ Resume')}return}
  hush();const me=au=new Audio('sound/'+b.dataset.snd+'.mp3');ab=b;face(b,'❚❚ Pause');
  me.onended=()=>{if(au===me)hush()};me.play().catch(()=>{if(au===me){hush();face(b,'Sound is blocked here')}})}

/* ---------- lessons ---------- */
let at=0,mv=0,done=[],whole=false;const key='guide-'+GUIDE.id;
try{const s=JSON.parse(localStorage.getItem(key))||{};done=s.done||[];at=Math.max(0,L.findIndex(l=>l.id==s.at))}catch(e){}
const keep=()=>{try{localStorage.setItem(key,JSON.stringify({at:L[at].id,done}))}catch(e){}};
function stage(){const l=L[at],m=l.m[mv];
  q('#pic').innerHTML=P?panel(m.c,m.s,m.l):m.s?page(m,whole):'';
  if(q('#shot'))q('#shot').innerHTML=P&&m.s?'<svg viewBox="0 0 '+m.s[2]+' '+m.s[3]+'">'+screen(m.s,0,0,m.s[2],m.s[3])+'</svg>':'';
  q('.row').classList.toggle('solo',!(P&&m.s));
  q('#say').innerHTML='<small>'+(mv+1)+' of '+l.m.length+'</small>'+words(m.t)+(m.v?' <button class="more" id="whole">'+(whole?'Zoom in':'Whole screen')+'</button>':'');
  const nt=q('.row .note');if(nt)nt.hidden=!!l.e&&mv<l.m.length-1;
  document.querySelectorAll('#dots button').forEach((b,i)=>{b.className=i==mv?'on':i<mv?'was':'';b.setAttribute('aria-current',i==mv?'step':'false')});
  document.querySelectorAll('#all li').forEach((b,i)=>b.classList.toggle('on',i==mv));foot()}
function foot(){const l=L[at],end=!l.m||mv==l.m.length-1;q('#back').disabled=!at&&!mv;q('#next').textContent=!end?'Next':at==L.length-1?'Finish':'Next lesson'}
function lesson(i,m,scroll){hush();whole=false;at=Math.max(0,Math.min(L.length-1,i));const l=L[at];mv=l.m?m<0?l.m.length-1:m||0:0;keep();
  const note=l.n?'<p class="note">'+words(l.n)+'</p>':'';
  q('#card').innerHTML='<div class="head"><h2><em>'+(done.includes(l.id)?'✓':at+1)+'</em> '+esc(l.t)+'</h2>'+(l.a?'<button class="hear" data-snd="'+l.id+'" data-l="▶ Hear it">▶ Hear it</button>':'')+'</div>'
   +'<p class="goal"><b>You’ll get:</b> '+words(l.g)+' <b>Why:</b> '+words(l.w)+'</p>'
   +(l.h?'<div class="idea">'+words(l.h)+'</div>':'')
   +(l.m?'<div id="pic"></div><div class="row"><button id="shot" aria-label="The screen after this move. Tap to enlarge"></button><div><p id="say" aria-live="polite"></p>'+note+'</div></div><div id="dots">'+l.m.map((_,i)=>'<button aria-label="Move '+(i+1)+'"></button>').join('')+'</div>':'')
   +(l.m?'':note);
  q('#all').innerHTML=l.m?'<h3>All '+l.m.length+' moves in this lesson</h3><ol>'+l.m.map(m=>'<li>'+words(m.t)+'</li>').join('')+'</ol>'+(l.e&&l.n?'<p>'+words(l.n)+'</p>':''):'';
  q('#jump').value=at;q('#count').textContent=done.length+' of '+L.length+' done';q('#bar i').style.width=done.length/L.length*100+'%';
  l.m?stage():foot();
  if(scroll)settle(true)}
/* the tabs slide out of the way during lessons, so the part of the bar that stays is shorter than the bar */
function kitNav(){const n=q('nav');return n.offsetHeight+(parseFloat(getComputedStyle(n).top)||0)}
/* slides the title away when a step needs the room, and comes back up when a new lesson starts lower down */
function settle(up){const t=q('main').getBoundingClientRect().top+scrollY-kitNav(),over=q('#card').getBoundingClientRect().bottom>innerHeight-q('#go').offsetHeight;if(up&&scrollY>t||scrollY<t&&over)scrollTo(0,t)}
const last=()=>at==L.length-1&&(!L[at].m||mv==L[at].m.length-1);
function step(d){const l=L[at];
  if(d>0){if(l.m&&mv<l.m.length-1){mv++;whole=false;stage();settle()}else{if(!done.includes(l.id))done.push(l.id);keep();lesson(last()?at:at+1,last()?-1:0,true)}}
  else if(l.m&&mv>0){mv--;whole=false;stage()}else if(at)lesson(at-1,-1,true)}

/* ---------- other tabs ---------- */
const about=n=>{const c=GUIDE.controls,num=/^(\D+)(\d+)$/.exec(n);return c[n]||num&&c[num[1]+'*']&&c[num[1]+'*'].replace(/#/g,num[2])||''};
function tour(n){n=alias(n);if(!C[n])return;q('#tour').innerHTML=panel([[C[n].type=='knob'?'t':'p',[n],C[n].type=='knob'?0:null]],null,null,true);q('#what').innerHTML='<b>'+esc(said(n))+'</b> '+(words(about(n))||'')}
function show(v){hush();const rf=v=='reference';q('#rjump').hidden=!rf;q('#jump').hidden=q('#count').hidden=rf;q('.pick').hidden=v=='find';document.querySelectorAll('nav [data-v]').forEach(b=>b.setAttribute('aria-selected',b.dataset.v==v));document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!=v);scrollTo(0,Math.min(scrollY,q('main').offsetTop-q('nav').offsetHeight));q('nav').classList.toggle('slim',v=='learn')}
if(P){q('#tour').innerHTML=panel([],null,null,true);q('#what').textContent='Tap any control to see what it does.';
  /* a pattern such as w* covers a run of controls; ones it covers are only shown when tapped */
  const G=GUIDE.controls,run=n=>{const a=Object.keys(C).filter(c=>/\d$/.test(c)&&c.replace(/\d+$/,'')==n.slice(0,-1)),t=said(a[0]||n);return a.length>1?t[0].toUpperCase()+t.slice(1)+' to '+a[a.length-1].match(/\d+$/):n};
  q('#list').innerHTML=Object.keys(G).filter(n=>n.endsWith('*')||!G[n.replace(/\d+$/,'')+'*']).map(n=>'<li><b>'+esc(n.endsWith('*')?run(n):said(n))+'</b> '+words(G[n].replace(/#/g,'N'))+'</li>').join('')}
else q('[data-v=controls]').remove();
if(GUIDE.ref.length){let g=null,o='',h='<option value="">Jump to…</option>';
  GUIDE.ref.forEach((r,i)=>{if(r.g&&r.g!=g){o+='<h2 class="grp" id="grp-'+i+'">'+esc(r.g)+'</h2>';h+=(g?'</optgroup>':'')+'<optgroup label="'+esc(r.g)+'">';g=r.g}h+='<option value="'+i+'">'+esc(r.h)+'</option>';o+='<article id="ref-'+i+'" data-ref="'+esc(r.id||'')+'"><h2>'+esc(r.h)+'</h2>'+words(r.html)+'</article>'});
  q('#rjump').innerHTML=h;q('#refs').innerHTML=o;if(GUIDE.reflabel)q('[data-v=reference]').textContent=GUIDE.reflabel;
  /* pictures from strips: data-pic is the same list a move's screen uses */
  document.querySelectorAll('#refs [data-pic]').forEach(b=>{const s=JSON.parse(b.dataset.pic);b.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 '+s[2]+' '+s[3]+'" role="img" aria-label="'+esc(b.dataset.cap||'')+'">'+screen(s,0,0,s[2],s[3])+'</svg>')});
  q('#rjump').onchange=e=>aim(e.target.value)}
else q('[data-v=reference]').remove();
if(document.querySelectorAll('nav [data-v]').length<2)q('.tabs').hidden=true;
q('#about').innerHTML=GUIDE.about;

/* articles off screen are not laid out yet, so aim again once the target is */
function aim(i,w){let t=q('#ref-'+i);if(!t)return;q('#rjump').value=i;if(w)t=[...t.querySelectorAll('h3,li>b,td')].find(x=>x.textContent==w)||t;let n=5;const f=()=>{t.scrollIntoView();if(--n)requestAnimationFrame(f)};f()}

/* ---------- find ---------- */
/* a target is 'lesson-id', 'lesson-id 3' (its third move), '#ref-id' or '#ref-id|Heading' */
function goTo(t){if(t[0]=='#'){const [r,w]=t.slice(1).split('|'),i=GUIDE.ref.findIndex(x=>x.id==r);show('reference');return aim(i,w)}
  const [id,m]=t.split(' ');show('learn');lesson(L.findIndex(l=>l.id==id),m?m-1:0,true)}
const bare=t=>{const d=document.createElement('i');d.innerHTML=(t||'').replace(/</g,' <');return d.textContent.replace(/\s+/g,' ').trim()};
let index=null;
function look(){index=[];L.forEach((l,i)=>{index.push({t:l.t,p:l.p,b:bare(l.g+' '+l.w+' '+(l.n||'')+' '+(l.h||'')),to:l.id,w:2});(l.m||[]).forEach((m,k)=>index.push({t:l.t,p:'Lesson '+(i+1)+', step '+(k+1),b:bare(m.t),to:l.id+' '+(k+1),w:0,l:i}))});
  GUIDE.ref.forEach((r,i)=>{const d=document.createElement('div');d.innerHTML=words(r.html);const top=[];let h='',a=[];const push=()=>{const b=a.join(' ').replace(/\s+/g,' ').trim();if(h)index.push({t:h,p:r.h,b,to:'#'+r.id+'|'+h,w:1.5});else top.push(b)};
    /* a setting has its own heading, or is a list item that starts in bold; a table row has its first cell */
    d.querySelectorAll('h3,p,li,tr').forEach(e=>{if(e.tagName=='H3'){push();h=e.textContent;a=[]}else if(e.tagName=='TR'){const c=e.cells;if(c.length>1)index.push({t:c[0].textContent,p:r.h,b:[...c].slice(1).map(x=>x.textContent).join(' '),to:'#'+r.id+'|'+c[0].textContent,w:1.2})}else{const f=e.tagName=='LI'&&e.firstChild;if(f&&f.tagName=='B')index.push({t:f.textContent,p:r.h+(h?', '+h:''),b:e.textContent.slice(f.textContent.length).trim(),to:'#'+r.id+'|'+f.textContent,w:1.3});a.push(e.textContent)}});push();
    index.push({t:r.h,p:r.g||'',b:top.join(' '),to:'#'+r.id,w:2})});
  (GUIDE.tasks||[]).forEach(g=>g.items.forEach(([t,to])=>index.push({t,p:g.h,b:'',to,w:2.5})));Object.entries(GUIDE.controls).forEach(([n,t])=>{if(C[n]&&!/^[wb]\d/.test(n))index.push({t:said(n),p:'Controls',b:bare(t),ctl:n,to:'',w:1})})}
function find(v){const ws=v.toLowerCase().split(/[^a-z0-9#+&!*/.-]+/).filter(Boolean),box=q('#hits');box.className=ws.length?'':'tasks';
  const row=(h,sub,to,ctl)=>'<li><button data-to="'+esc(to)+'"'+(ctl?' data-find="'+esc(ctl)+'"':'')+'><b>'+h+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</button></li>';
  if(!ws.length){box.innerHTML=(GUIDE.tasks||[]).map(g=>'<div><h2>'+esc(g.h)+'</h2><ul>'+g.items.map(([t,to])=>row(esc(t),'',to)).join('')+'</ul></div>').join('');return}
  if(!index)look();const rx=ws.map(w=>new RegExp('(^|[^a-z0-9])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i')),seen={},out=[];
  index.forEach(e=>{let s=e.w;for(const r of rx){const a=r.test(e.t),b=r.test(e.b),c=r.test(e.p);if(!a&&!b&&!c)return;s+=a?6:b?2:1;if(a&&e.t.length<v.length+8)s+=4}out.push([s,e])});
  out.sort((a,b)=>b[0]-a[0]);const top=out.filter(([,e])=>{const k=e.ctl||e.to.split(' ')[0]+(e.to[0]=='#'?e.t+e.p:'');return seen[k]?0:seen[k]=1}).slice(0,40);
  const mark=t=>{let h=esc(t);ws.forEach(w=>{h=h.replace(new RegExp('(^|[^a-z0-9&;])('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi'),'$1<mark>$2</mark>')});return h};
  const bit=b=>{let i=rx.map(r=>b.search(r)).filter(x=>x>=0).sort((a,b)=>a-b)[0]||0;i=i>50?b.lastIndexOf(' ',i-30)+1:0;return(i?'… ':'')+b.slice(i,i+130)+(b.length>i+130?' …':'')};
  box.innerHTML=top.length?'<ul>'+top.map(([,e])=>row(mark(e.t),[e.p&&esc(e.p),e.b&&mark(bit(e.b))].filter(Boolean).join('. '),e.to,e.ctl)).join('')+'</ul>':'<p>Nothing found. Try one word, or the name as the screen shows it.</p>'}
q('#q').oninput=e=>find(e.target.value);if(!GUIDE.ref.length&&!(GUIDE.tasks||[]).length&&L.length<12)q('[data-v=find]').remove();else find('');

/* ---------- larger pictures ---------- */
let zi=null;
function zoom(b){zi=b;const s=JSON.parse(b.dataset.pic),a=b.closest('article'),h=b.closest('.tiles'),n=h&&h.previousElementSibling&&h.parentNode.querySelector('h3')?[...a.querySelectorAll('h3')].filter(x=>x.compareDocumentPosition(h)&4).pop():null;
  q('#zoom span').innerHTML='<svg viewBox="0 0 '+s[2]+' '+s[3]+'">'+screen(s,0,0,s[2],s[3])+'</svg>';q('#zoom p').textContent=a.querySelector('h2').textContent+(b.classList.contains('bare')?'':(n?', '+n.textContent:'')+': '+b.dataset.cap);
  if(!q('#zoom').open)q('#zoom').showModal()}
function zstep(d){const all=[...zi.closest('article').querySelectorAll('[data-pic]')];zoom(all[(all.indexOf(zi)+d+all.length)%all.length])}

/* ---------- controls ---------- */
let group=null;L.forEach((l,i)=>{if(!group||group.label!=l.p){group=document.createElement('optgroup');group.label=l.p;q('#jump').append(group)}group.append(new Option(i+1+'. '+l.t,i))});
q('#jump').onchange=e=>{lesson(+e.target.value,0,true);if(q('#learn').hidden)show('learn')};
q('#next').onclick=()=>step(1);q('#back').onclick=()=>step(-1);
document.addEventListener('click',e=>{const f=s=>e.target.closest(s);let b;
  if(b=f('[data-snd]'))return hear(b);
  if(b=f('[data-z]')){const d=+b.dataset.z;return d?zstep(d):q('#zoom').close()}
  if(e.target.id=='zoom')return e.target.close();
  if(b=f('[data-pic]'))return zoom(b);
  if(b=f('nav [data-v]'))return show(b.dataset.v);
  if((b=f('[data-to]'))&&b.dataset.to)return goTo(b.dataset.to);
  if(b=f('[data-find]')){show('controls');return tour(b.dataset.find)}
  if(b=f('[data-ctl]'))return tour(b.dataset.ctl);
  if(f('#whole')||f('.page')&&L[at].m[mv].v){whole=!whole;return stage()}
  if(f('#shot'))return q('.row').classList.toggle('big');
  if(b=f('#dots button')||f('#all li')){mv=[...b.parentNode.children].indexOf(b);whole=false;stage();if(f('#all'))q('#card').scrollIntoView()}});
addEventListener('keydown',e=>{if(q('#zoom').open){if(e.key=='ArrowRight')zstep(1);if(e.key=='ArrowLeft')zstep(-1);return}const c=e.target.closest&&e.target.closest('[data-ctl]');
  if(c&&(e.key=='Enter'||e.key==' ')){e.preventDefault();const n=c.dataset.ctl;tour(n);return q('[data-ctl="'+n+'"]').focus()}
  if(q('#learn').hidden||/SELECT|INPUT/.test(e.target.tagName))return;if(e.key=='ArrowRight')step(1);if(e.key=='ArrowLeft')step(-1)});
lesson(at,0);
return{nav:kitNav,lesson:()=>L[at],move:()=>mv,last,go:lesson,settle};
})();
