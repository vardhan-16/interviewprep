{
const KEYS=Object.keys(SECS);
const CK=Object.keys(COS);
CK.forEach(c=>SECS[c]={name:COS[c].name,q:COS[c].q,co:1});
const TOP=KEYS.slice(),ALL=Object.keys(SECS);
const VIEWS=['home','practice','companies','mock','coding','progress','interview','about'];
const TITLES={home:'PrepSheet Placement Prep',practice:'Practice · PrepSheet',companies:'Companies · PrepSheet',mock:'Mock tests · PrepSheet',coding:'Coding round · PrepSheet',progress:'My progress · PrepSheet',interview:'HR interview · PrepSheet',about:'About · PrepSheet'};
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const S={sec:'quant',idx:{},ans:{},best:{},ts:0,hist:[],days:{}};
ALL.forEach(k=>S.idx[k]=0);
try{const d=JSON.parse(localStorage.getItem('prep-v1')||'null');if(d&&d.ans){Object.assign(S,d);ALL.forEach(k=>{if(S.idx[k]==null)S.idx[k]=0});if(typeof S.best!=='object'||!S.best)S.best={};if(!SECS[S.sec])S.sec='quant';if(!Array.isArray(S.hist))S.hist=[];if(!S.days||typeof S.days!=='object')S.days={}}}catch(e){}
const dkey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const save=()=>{try{localStorage.setItem('prep-v1',JSON.stringify(S))}catch(e){}};
window.claude?.hot?.snapshot?.(()=>S);
let mock=null,tick=null,mkey='mixed',view='home';
const tally=k=>{const q=SECS[k].q;let a=0,c=0;q.forEach((x,i)=>{const v=S.ans[k+'-'+i];if(v!=null){a++;if(v===x[2])c++}});return{a,c,t:q.length}};
const qhtml=t=>{const [h,...r]=t.split('\n');return `<p class="qtext">${esc(h)}</p>${r.length?`<pre class="qcode">${esc(r.join('\n'))}</pre>`:''}`};
const dots=n=>n?'<span class="dots" aria-label="'+['','sometimes','often','core'][n]+'">'+'●'.repeat(n)+'<i>'+'●'.repeat(3-n)+'</i></span>':'<span class="none" aria-label="not reported">–</span>';
const total=ALL.reduce((n,k)=>n+SECS[k].q.length,0);
const coreOf=c=>{const i=CK.indexOf(c);return MATRIX.filter(r=>r[1][i]===3).map(r=>r[0].split(/[:,]/)[0].toLowerCase())};

/* text size */
const applyTs=()=>{document.documentElement.classList.remove('t1','t2');if(S.ts)document.documentElement.classList.add('t'+S.ts);$('tsize').textContent=['A+','A++','A'][S.ts];$('tsize').setAttribute('aria-label','Text size: '+['normal','large','larger'][S.ts]+'. Change')};

/* hero art: an answer sheet being filled */
function hero(){
  const s=$('hero');let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  let b='';
  for(let c=0;c<2;c++)for(let r=0;r<10;r++){
    const x0=92+c*150,y=150+r*30,n=c*10+r,pick=Math.floor(rnd()*4),done=n<16;
    b+=`<rect x="${x0-34}" y="${y-2}" width="14" height="4" rx="2" fill="var(--line)"/>`;
    for(let j=0;j<4;j++){const f=done&&j===pick;b+=`<circle cx="${x0+j*27}" cy="${y}" r="9" fill="${f?'var(--pencil)':'none'}" stroke="${f?'var(--pencil)':'var(--red)'}" stroke-width="2"/>`}
  }
  s.innerHTML=`<defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4a4a"/><stop offset="1" stop-color="#1f1f1f"/></linearGradient></defs>
  <rect x="58" y="30" width="320" height="440" rx="8" fill="var(--line)" opacity=".55"/>
  <rect x="46" y="18" width="320" height="440" rx="8" fill="var(--card)" stroke="var(--line)" stroke-width="2"/>
  <rect x="46" y="18" width="320" height="92" rx="8" fill="var(--red)"/><rect x="46" y="96" width="320" height="14" fill="var(--red)"/>
  ${[0,1,2,3,4,5].map(i=>`<rect x="${70+i*44}" y="44" width="34" height="40" rx="4" fill="#fff" opacity=".92"/>`).join('')}
  <path d="M60 134H352" stroke="var(--line)" stroke-width="2"/>
  ${b}
  <g class="pen"><g transform="translate(278 343) rotate(-38)">
    <rect x="18" y="-11" width="190" height="22" rx="3" fill="url(#pg)"/><rect x="18" y="-11" width="190" height="6" rx="3" fill="#6a6a6a"/>
    <rect x="200" y="-11" width="22" height="22" rx="3" fill="#d9a2ad"/><rect x="196" y="-11" width="8" height="22" fill="#b9b9b9"/>
    <path d="M18 -11 L-14 0 L18 11Z" fill="#e8c79a"/><path d="M-4 -3.5 L-14 0 L-4 3.5Z" fill="#2b2b2b"/></g></g>`;
}

/* routing */
function route(){
  let h=location.hash.slice(1)||'home';
  if(SECS[h]){S.sec=h;h='practice'}
  if(!VIEWS.includes(h))h='home';
  const changed=h!==view;view=h;
  document.querySelectorAll('[data-view]').forEach(v=>v.hidden=v.dataset.view!==h);
  document.querySelectorAll('#links a').forEach(a=>{if(a.getAttribute('href')==='#'+h)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  document.title=TITLES[h];
  $('links').classList.remove('open');$('menu').setAttribute('aria-expanded','false');
  if(h==='practice')practice();
  if(h==='progress')progress();
  if(h==='mock'){if(SECS[S.sec].co&&!mock)mkey=S.sec;renderMock()}
  if(changed){window.scrollTo(0,0);$('content').focus({preventScroll:true})}
}
const go=h=>{if(location.hash.slice(1)===h)route();else location.hash=h};

/* practice */
function stats(){
  let a=0,c=0;ALL.forEach(k=>{const r=tally(k);a+=r.a;c+=r.c});
  $('stats').innerHTML=`<div class="stat"><b>${a}/${total}</b><span>attempted</span></div><div class="stat"><b>${a?Math.round(c/a*100):0}%</b><span>accuracy</span></div><div class="stat"><b>${Object.keys(S.best).length}</b><span>mocks taken</span></div>`;
}
function tabs(){
  const b=k=>`<button class="tab" role="tab" id="tab-${k}" data-k="${k}" aria-selected="${k===S.sec}">${esc(SECS[k].name)}</button>`;
  $('tabs').innerHTML=`<div class="tg"><span>Topics</span>${TOP.map(b).join('')}</div><div class="tg"><span>Companies</span>${CK.map(b).join('')}</div>`;
}
function card(){
  const k=S.sec,i=S.idx[k],q=SECS[k].q[i],v=S.ans[k+'-'+i],done=v!=null,L='ABCD';
  $('qcard').innerHTML=`<div class="qmeta"><span>${SECS[k].co?esc(COS[k].name)+': previous-year style':esc(SECS[k].name)}</span><span>Question ${i+1} of ${SECS[k].q.length}</span></div>
  ${qhtml(q[0])}
  <div class="opts">${q[1].map((o,j)=>{let c='';if(done){if(j===q[2])c='right';else if(j===v)c='wrong'}return `<button class="opt ${c}" data-j="${j}" ${done?'disabled':''} aria-label="Option ${L[j]}: ${esc(o)}${done&&j===q[2]?', correct answer':''}${done&&j===v&&j!==q[2]?', your answer':''}"><span class="bub" aria-hidden="true">${L[j]}</span><span>${esc(o)}</span></button>`}).join('')}</div>
  ${done?`<div class="ex"><b>${v===q[2]?'Correct.':'Not quite. Answer: '+L[q[2]]+'.'}</b> ${esc(q[3])}</div>`:''}
  <div class="qnav"><button class="btn" id="prev" ${i===0?'disabled':''}>Previous</button><button class="btn pri" id="next">${i===SECS[k].q.length-1?'Next set':'Next question'}</button>${done?'<button class="btn" id="retry">Try again</button>':''}</div>`;
}
function side(){
  const k=S.sec,r=tally(k);
  $('side').innerHTML=`<h3>Answer sheet</h3><p>${esc(SECS[k].name)}: ${r.c} correct of ${r.a} attempted</p>
  <div class="grid">${SECS[k].q.map((q,i)=>{const v=S.ans[k+'-'+i];const c=v==null?'':v===q[2]?'ok':'no';return `<button class="cell ${c} ${i===S.idx[k]?'cur':''}" data-i="${i}" aria-label="Question ${i+1}, ${c==='ok'?'correct':c==='no'?'wrong':'not answered'}"><i aria-hidden="true"></i>${i+1}</button>`}).join('')}</div>
  <div class="meter" aria-hidden="true"><div style="width:${r.a/r.t*100}%"></div></div><div class="note">${r.a} of ${r.t} done</div>
  <div class="key"><span class="k1">Correct</span><span class="k2">Wrong</span><span>Open</span></div>
  ${SECS[k].co?`<button class="btn pri" style="width:100%;margin-top:16px" id="gomock" data-mk="${k}">Take the ${esc(COS[k].name)} mock</button>`:''}`;
}
function company(){
  const k=S.sec,el=$('co-sec');
  if(!SECS[k].co){el.hidden=true;return}
  const c=COS[k];el.hidden=false;
  $('co').innerHTML=`<h2>${esc(c.name)}: syllabus and test pattern</h2><p class="lead">${esc(c.test)}. ${esc(c.note)}</p><div class="coact"><button class="btn pri" id="jumpq">Practise ${c.q.length} ${esc(c.name)} questions</button><button class="btn" id="gomock2" data-mk="${k}">Take the ${esc(c.name)} mock</button></div>
  <div class="cogrid"><div><h3>Reported test pattern</h3><div class="scroll"><table class="stack"><thead><tr><th>Section</th><th>Questions</th><th>Time</th></tr></thead><tbody>${c.rounds.map(r=>`<tr><td data-l="Section">${esc(r[0])}</td><td data-l="Questions">${esc(r[1])}</td><td data-l="Time">${esc(r[2])}</td></tr>`).join('')}</tbody></table></div>
  <h3 style="margin-top:24px">What previous drives emphasise</h3><ul class="fl">${c.focus.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>${c.extra?`<p class="ex">${esc(c.extra)}</p>`:''}</div>
  <div><h3>Syllabus</h3><dl class="syl">${c.syl.map(s=>`<dt>${esc(s[0])}</dt><dd>${esc(s[1])}</dd>`).join('')}</dl>
  ${probCard(c.prob,'Coding, '+c.name+' style')}</div></div>`;
}
function practice(){tabs();card();side();company();stats()}
const probCard=(p,tag)=>`<div class="pc" style="margin-top:20px"><span class="tag">${esc(tag)}</span><h3 style="margin-top:8px">${esc(p[0])}</h3><p>${esc(p[1])}</p><details><summary>Show Python solution</summary><button class="btn copy">Copy</button><pre><code>${esc(p[2])}</code></pre></details></div>`;

/* clicks */
document.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;
  const k=S.sec;
  if(t.id==='jumpq'){$('pq').scrollIntoView({behavior:'smooth'});return}
  if(t.id==='menu'){const o=$('links').classList.toggle('open');t.setAttribute('aria-expanded',o);return}
  if(t.id==='tsize'){S.ts=(S.ts+1)%3;save();applyTs();return}
  if(t.dataset.mk){mkey=t.dataset.mk;if(t.id==='gomock'||t.id==='gomock2'){mock=null;go('mock');startMock()}else{mock=null;clearInterval(tick);renderMock()}return}
  if(t.closest('#mockmain')||t.closest('#mockside')){mockClick(t);return}
  if(t.dataset.k){S.sec=t.dataset.k}
  else if(t.closest('#qcard')&&t.classList.contains('opt')){S.ans[k+'-'+S.idx[k]]=+t.dataset.j;const dk=dkey(new Date());S.days[dk]=(S.days[dk]||0)+1}
  else if(t.id==='prev'){S.idx[k]--}
  else if(t.id==='next'){if(S.idx[k]<SECS[k].q.length-1)S.idx[k]++;else S.sec=ALL[(ALL.indexOf(k)+1)%ALL.length]}
  else if(t.id==='retry'){delete S.ans[k+'-'+S.idx[k]]}
  else if(t.classList.contains('cell')){S.idx[k]=+t.dataset.i}
  else if(t.id==='reset'||t.id==='reset2'){if(t.dataset.sure){ALL.forEach(x=>S.idx[x]=0);S.ans={};S.best={};S.hist=[];S.days={};if(view==='progress')progress();delete t.dataset.sure;t.textContent='Progress cleared';save();return}else{t.dataset.sure=1;t.textContent='Click again to confirm';return}}
  else if(t.classList.contains('copy')){const c=t.parentNode.querySelector('code').textContent;try{navigator.clipboard.writeText(c).then(()=>{t.textContent='Copied'},()=>{t.textContent='Select and copy'})}catch(x){t.textContent='Select and copy'}return}
  else return;
  save();
  if(t.dataset.k||t.id==='next'){if(location.hash.slice(1)!==S.sec){try{history.replaceState(null,'','#'+S.sec)}catch(x){}}}
  practice();
  if(t.classList.contains('opt'))document.querySelector('#qcard .ex')?.setAttribute('tabindex','-1');
});

/* mocks */
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function startMock(){
  let qs,label;
  if(mkey==='mixed'){const p=[];TOP.forEach(k=>SECS[k].q.forEach((q,i)=>p.push([k,i])));qs=shuf(p).slice(0,15);label='Mixed mock'}
  else{const c=COS[mkey],p=[];c.mix.forEach(k=>SECS[k].q.forEach((q,i)=>p.push([k,i])));qs=shuf(c.q.map((q,i)=>[mkey,i]).concat(shuf(p).slice(0,4)));label=c.name+' mock'}
  mock={key:mkey,label,qs,a:{},i:0,end:Date.now()+15*60000,done:false};
  clearInterval(tick);tick=setInterval(()=>{if(Date.now()>=mock.end)finish();else timer()},1000);
  renderMock();
}
function timer(){const el=$('tm');if(!el||!mock)return;const s=Math.max(0,Math.round((mock.end-Date.now())/1000));el.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function finish(){
  clearInterval(tick);mock.done=true;
  mock.score=mock.qs.filter(([k,i],n)=>mock.a[n]===SECS[k].q[i][2]).length;
  const b=S.best[mock.key];if(b==null||mock.score>b)S.best[mock.key]=mock.score;
  const now=new Date();S.hist.push({k:mock.key,s:mock.score,t:mock.qs.length,d:dkey(now)});if(S.hist.length>60)S.hist.shift();
  const dk=dkey(now);S.days[dk]=(S.days[dk]||0)+Object.keys(mock.a).length;save();renderMock();
}
function mockClick(t){
  if(t.id==='mstart'){startMock();return}
  if(!mock)return;
  if(t.classList.contains('opt')&&!mock.done)mock.a[mock.i]=+t.dataset.j;
  else if(t.id==='mprev')mock.i--;
  else if(t.id==='mnext')mock.i++;
  else if(t.id==='msub'){finish();return}
  else if(t.dataset.m!=null)mock.i=+t.dataset.m;
  renderMock();
}
function renderMock(){
  const live=mock&&!mock.done;
  $('mockpick').innerHTML=['mixed',...CK].map(k=>{const n=k==='mixed'?'Mixed':COS[k].name,b=S.best[k];return `<button class="tab" data-mk="${k}" aria-pressed="${k===mkey}" ${live?'disabled':''}>${esc(n)}${b!=null?` · best ${b}`:''}</button>`}).join('');
  const N=mkey==='mixed'?15:12,nm=mkey==='mixed'?'Mixed':COS[mkey].name;
  if(!mock){
    const what=mkey==='mixed'?'15 random questions from all five topic sets':`all 8 ${nm} previous-year style questions plus 4 from the topics ${nm} tests, shuffled`;
    $('mockside').innerHTML=`<button class="btn pri" id="mstart">Start ${esc(nm)} mock</button>`;
    $('mockmain').innerHTML=`<div class="qcard" style="min-height:0"><h3>${esc(nm)} mock: ${N} questions, 15 minutes</h3><p>This mock has ${what}. Move between questions and change answers until time runs out or you submit. One mark each, no negative marking.</p><p class="note">Best scores are kept in this browser.</p></div>`;return}
  const T=mock.qs.length;
  if(mock.done){
    const by={};mock.qs.forEach(([k,i],n)=>{by[k]=by[k]||[0,0];by[k][1]++;if(mock.a[n]===SECS[k].q[i][2])by[k][0]++});
    const pc=mock.score/T;
    $('mockside').innerHTML=`<div class="timer" role="status">${mock.score}/${T}</div><p>${pc>=.8?'Excellent. You are ready for the real test.':pc>=.5?'Good. Review the misses and try again.':'Practise the weak sections, then retake.'}</p><button class="btn pri" id="mstart">Retake ${esc(mock.label.toLowerCase())}</button>`;
    $('mockmain').innerHTML=`<h3>${esc(mock.label)}: score by section</h3><div class="res">${Object.keys(by).map(k=>`<div class="row"><span>${esc(SECS[k].co?SECS[k].name+' (PYQ style)':SECS[k].name)}</span><div class="bar" aria-hidden="true"><div style="width:${by[k][0]/by[k][1]*100}%"></div></div><b>${by[k][0]}/${by[k][1]}</b></div>`).join('')}</div>
    <details style="margin-top:14px"><summary>Review all ${T} answers</summary>${mock.qs.map(([k,i],n)=>{const q=SECS[k].q[i],v=mock.a[n];return `<div class="pc" style="margin-top:10px"><span class="tag">${esc(SECS[k].name)}</span><div style="margin-top:8px">${qhtml(n+1+'. '+q[0])}</div><p><b style="color:${v===q[2]?'var(--ok)':'var(--red)'}">${v==null?'Not answered':v===q[2]?'Correct':'You chose: '+esc(q[1][v])}</b> · Answer: ${esc(q[1][q[2]])}</p><p class="note">${esc(q[3])}</p></div>`}).join('')}</details>`;
    return;
  }
  const [k,i]=mock.qs[mock.i],q=SECS[k].q[i],v=mock.a[mock.i];
  $('mockside').innerHTML=`<div class="timer" id="tm" aria-label="Time left"></div><p class="note">${esc(mock.label)} · ${Object.keys(mock.a).length} of ${T} answered</p><div class="grid">${mock.qs.map((_,n)=>`<button class="cell ${mock.a[n]!=null?'ok':''} ${n===mock.i?'cur':''}" data-m="${n}" aria-label="Question ${n+1}${mock.a[n]!=null?', answered':''}"><i aria-hidden="true"></i>${n+1}</button>`).join('')}</div>`;
  $('mockmain').innerHTML=`<div class="qcard" style="min-height:0" aria-live="polite"><div class="qmeta"><span>${esc(SECS[k].name)}</span><span>Question ${mock.i+1} of ${T}</span></div>${qhtml(q[0])}
  <div class="opts">${q[1].map((o,j)=>`<button class="opt ${v===j?'pick':''}" data-j="${j}" aria-pressed="${v===j}"><span class="bub" aria-hidden="true">${'ABCD'[j]}</span><span>${esc(o)}</span></button>`).join('')}</div>
  <div class="qnav"><button class="btn" id="mprev" ${mock.i===0?'disabled':''}>Previous</button>${mock.i<T-1?'<button class="btn" id="mnext">Next</button>':''}<button class="btn pri" id="msub">Submit test</button></div></div>`;
  timer();
}


/* progress dashboard */
let mro=null;
function progress(){
  let a=0,c=0;ALL.forEach(k=>{const r=tally(k);a+=r.a;c+=r.c});
  const acc=a?Math.round(c/a*100):0,H=S.hist,best=H.length?Math.max(...H.map(h=>Math.round(h.s/h.t*100))):null;
  const today=new Date(),dl=[];for(let i=27;i>=0;i--){const d=new Date(today.getFullYear(),today.getMonth(),today.getDate()-i);dl.push([dkey(d),d])}
  const active=dl.filter(([k])=>S.days[k]).length;
  let streak=0;for(let i=dl.length-1;i>=0;i--){if(S.days[dl[i][0]])streak++;else if(i===dl.length-1)continue;else break}
  const rows=ALL.map(k=>({k,...tally(k)}));
  const weak=rows.filter(r=>r.a>=3&&r.c/r.a<.6).sort((x,y)=>x.c/x.a-y.c/y.a);
  const fresh=rows.filter(r=>r.a===0);
  $('pghead').textContent=a?`${a} of ${total} answered, ${acc}% correct`:'Your progress starts with one answer';
  $('pgsub').textContent=a?(weak.length?`Weakest right now: ${weak.slice(0,2).map(r=>SECS[r.k].name).join(' and ')}. ${H.length?H.length+' mock'+(H.length>1?'s':'')+' taken so far.':'No mock taken yet.'}`:`No weak sections yet. ${H.length?H.length+' mock'+(H.length>1?'s':'')+' taken so far.':'Try a timed mock next.'}`):'Answer a few questions in Practice or sit a mock, and this page fills in.';
  $('kpis').innerHTML=[[a+'/'+total,'questions answered'],[acc+'%','accuracy'],[H.length,'mocks taken'],[best==null?'–':best+'%','best mock score'],[active+' / 28','days practised, '+streak+' day streak']].map(x=>`<div class="kpi"><b>${esc(x[0])}</b><span>${esc(x[1])}</span></div>`).join('');
  const row=r=>`<div class="srow"><a href="#${r.k}">${esc(SECS[r.k].name)}${r.a>=3&&r.c/r.a<.6?'<span class="rev">Revise</span>':''}</a><div class="tr" aria-hidden="true"><div class="at" style="width:${r.a/r.t*100}%"></div><div class="co" style="width:${r.c/r.t*100}%"></div></div><b>${r.c}/${r.a}<span class="note"> of ${r.t}</span></b></div>`;
  $('secrows').innerHTML=`<div class="sgh">Topics</div>${rows.filter(r=>!SECS[r.k].co).map(row).join('')}<div class="sgh">Companies (previous-year style)</div>${rows.filter(r=>SECS[r.k].co).map(row).join('')}`;
  $('days').innerHTML=dl.map(([k,d],i)=>{const n=S.days[k]||0,l=n?n<5?1:n<15?2:3:0;return `<i class="${l?'l'+l:''} ${i===dl.length-1?'today':''}" title="${d.toLocaleDateString(undefined,{day:'numeric',month:'short'})}: ${n} answered" aria-label="${d.toLocaleDateString(undefined,{day:'numeric',month:'short'})}, ${n} answered"></i>`}).join('');
  const nx=[];
  weak.slice(0,2).forEach(r=>nx.push([`#${r.k}`,'Revise '+SECS[r.k].name,`${r.c} of ${r.a} correct. Retry the misses and read each explanation.`]));
  fresh.slice(0,3-nx.length).forEach(r=>nx.push([`#${r.k}`,'Start '+SECS[r.k].name,`${r.t} questions you have not tried yet.`]));
  if(!H.length)nx.push(['#mock','Take your first mock','15 minutes, then a section-by-section score.']);
  else{const last=H[H.length-1];nx.push(['#mock','Beat your last mock',`Last: ${last.s}/${last.t} on the ${last.k==='mixed'?'mixed':COS[last.k].name} mock.`])}
  $('todo').innerHTML=nx.slice(0,4).map(n=>`<a class="pc" href="${n[0]}"><h3>${esc(n[1])}</h3><p>${esc(n[2])}</p><span class="go">Go</span></a>`).join('');
  $('mocklead').textContent=H.length?`Score as a percentage, oldest to newest. Last ${Math.min(H.length,20)} attempts.`:'No mocks yet. Your scores will appear here.';
  const sv=$('mchart');
  const draw=()=>{
    const W=sv.clientWidth,Ht=sv.clientHeight,P={l:48,r:16,t:16,b:30},hs=H.slice(-20);
    if(!W)return;
    let g='';[0,50,100].forEach(v=>{const y=P.t+(Ht-P.t-P.b)*(1-v/100);g+=`<line x1="${P.l}" x2="${W-P.r}" y1="${y}" y2="${y}" stroke="var(--line)" stroke-width="1"/><text x="${P.l-8}" y="${y+4}" text-anchor="end">${v}%</text>`});
    if(!hs.length){sv.innerHTML=g+`<text x="${(W+P.l)/2}" y="${Ht/2}" text-anchor="middle">Sit a mock to see your trend</text>`;return}
    const n=hs.length,X=i=>n===1?(P.l+W-P.r)/2:P.l+(W-P.l-P.r)*i/(n-1),Y=p=>P.t+(Ht-P.t-P.b)*(1-p/100);
    const pts=hs.map((h,i)=>[X(i),Y(h.s/h.t*100)]);
    g+=`<path d="M${pts.map(p=>p.join(' ')).join('L')}" fill="none" stroke="var(--red)" stroke-width="3" stroke-linejoin="round"/>`;
    g+=pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="var(--pencil)" stroke="var(--bg)" stroke-width="2"><title>${hs[i].d}: ${hs[i].s}/${hs[i].t}</title></circle>`).join('');
    const lp=pts[n-1],lh=hs[n-1];g+=`<text x="${Math.min(lp[0],W-P.r-40)}" y="${lp[1]-12}" text-anchor="middle" style="fill:var(--ink);font-weight:600">${Math.round(lh.s/lh.t*100)}%</text>`;
    g+=`<text x="${P.l}" y="${Ht-8}">${W<520?'':'Attempt '}1</text><text x="${W-P.r}" y="${Ht-8}" text-anchor="end">${W<520?'':'Attempt '}${n}</text>`;
    sv.innerHTML=g;
  };
  if(!mro){mro=new ResizeObserver(()=>{if(view==='progress')draw()});mro.observe(sv)}
  draw();
}

/* static renders */
const coCard=c=>`<a class="pc co-card" href="#${c}"><span class="tag">${esc(COS[c].test)}</span><h3>${esc(COS[c].name)}</h3><p class="core">Core: ${esc(coreOf(c).join(', '))}</p><span class="go">Syllabus, questions and mock</span></a>`;
if($('homecos'))$('homecos').innerHTML=CK.map(coCard).join('');
$('cocards').innerHTML=CK.map(coCard).join('');
$('fcos').innerHTML=CK.map(c=>`<li><a href="#${c}">${esc(COS[c].name)}</a></li>`).join('');
if($('facts'))$('facts').innerHTML=`<div><b>${total}</b><span>questions with explanations</span></div><div><b>${CK.length}</b><span>company syllabi</span></div><div><b>${CK.length+1}</b><span>timed mock tests</span></div><div><b>₹0</b><span>free, no sign-up</span></div>`;
$('matrix').innerHTML=`<thead><tr><th scope="col">Topic</th>${CK.map(c=>`<th scope="col"><a href="#${c}">${esc(COS[c].name)}</a></th>`).join('')}<th scope="col">Often or core</th></tr></thead><tbody>${MATRIX.map(r=>`<tr><th scope="row" style="font-weight:400">${esc(r[0])}</th>${r[1].map(n=>`<td>${dots(n)}</td>`).join('')}<td class="num">${r[1].filter(n=>n>=2).length}/6</td></tr>`).join('')}</tbody>`;
$('probs').innerHTML=PROBS.map(p=>probCard([p[0],p[2],p[3]],p[1]).replace('style="margin-top:20px"','')).join('');
$('coprobs').innerHTML=CK.map(c=>probCard(COS[c].prob,COS[c].name).replace('style="margin-top:20px"','')).join('');
$('hr').innerHTML=HR.map(h=>`<div class="pc"><h3>${esc(h[0])}</h3><details><summary>How to answer</summary><p>${esc(h[1])}</p></details></div>`).join('');


/* landing */
const trustN=ALL.reduce((n,k)=>n+SECS[k].q.length,0);

/* company strip + learning paths */
const chip=(c,dup)=>`<a class="cchip${dup?' dup':''}" href="#${c}" ${dup?'aria-hidden="true" tabindex="-1"':''}><b>${esc(COS[c].name)}</b><span>${esc(COS[c].test.split(/[(,]/)[0].trim())}</span></a>`;
$('mtrack').innerHTML=CK.map(c=>chip(c,0)).join('')+CK.map(c=>chip(c,1)).join('')+CK.map(c=>chip(c,1)).join('')+CK.map(c=>chip(c,1)).join('');
$('pathcos').innerHTML=CK.map(c=>`<a href="#${c}">${esc(COS[c].name)}</a>`).join('');
const cnt=ks=>ks.reduce((n,k)=>n+SECS[k].q.length,0);
$('pm-apt').textContent=cnt(['quant','logic','verbal'])+' questions · 3 sections';
$('pm-cs').textContent=cnt(['cs'])+' questions';
$('pm-code').textContent=cnt(['code'])+' questions · '+(PROBS.length+CK.length)+' coding problems';
$('pm-hr').textContent=HR.length+' HR questions · 4-week plan';

/* search */
const IDX=[];
CK.forEach(c=>{const o=COS[c];IDX.push({k:'Company',t:o.name,s:o.test,h:'#'+c,x:(o.name+' '+o.test).toLowerCase()});o.syl.forEach(sy=>sy[1].split(/,\s*/).forEach(tp=>IDX.push({k:'Syllabus',t:tp,s:o.name+' · '+sy[0],h:'#'+c,co:1,x:(tp+' '+o.name+' '+sy[0]).toLowerCase()})))});
TOP.forEach(k=>IDX.push({k:'Topic',t:SECS[k].name,s:SECS[k].q.length+' practice questions',h:'#'+k,x:SECS[k].name.toLowerCase()}));
ALL.forEach(k=>SECS[k].q.forEach((q,i)=>IDX.push({k:'Question',t:q[0].split('\n')[0],s:SECS[k].name,sec:k,i,x:(q[0]+' '+q[1].join(' ')+' '+SECS[k].name).toLowerCase()})));
PROBS.forEach(p=>IDX.push({k:'Coding',t:p[0],s:'Coding round · '+p[1],h:'#coding',x:(p[0]+' coding').toLowerCase()}));
CK.forEach(c=>IDX.push({k:'Coding',t:COS[c].prob[0],s:COS[c].name+' style',h:'#coding',x:(COS[c].prob[0]+' coding '+COS[c].name).toLowerCase()}));
[['Mock tests','Mixed and company-wise, 15 minutes','#mock','mock test timed exam'],['HR interview','Questions and answer structures','#interview','hr interview tell me about yourself'],['My progress','Accuracy, mocks, streak','#progress','progress dashboard score']].forEach(p=>IDX.push({k:'Page',t:p[0],s:p[1],h:p[2],x:(p[0]+' '+p[3]).toLowerCase()}));
const qi=$('q'),sr=$('sres');let hits=[],cur=-1;
const hl=(t,w)=>{let h=esc(t);w.forEach(x=>{if(x.length>1)h=h.replace(new RegExp('('+x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<mark>$1</mark>')});return h};
const rank={Company:0,Topic:1,Page:2,Syllabus:3,Coding:4,Question:5};
function search(){
  const v=qi.value.trim().toLowerCase();
  if(!v){sr.hidden=true;qi.setAttribute('aria-expanded','false');return}
  const w=v.split(/\s+/);
  const seen=new Set();
  hits=IDX.filter(e=>w.every(x=>e.x.includes(x))).sort((a,b)=>rank[a.k]-rank[b.k]||(a.t.toLowerCase().startsWith(w[0])?-1:0)-(b.t.toLowerCase().startsWith(w[0])?-1:0)).filter(e=>{const key=e.k+e.t+e.s;if(seen.has(key))return false;seen.add(key);return true}).slice(0,10);
  cur=hits.length?0:-1;
  sr.innerHTML=hits.length?hits.map((e,i)=>`<li role="option" id="so${i}" data-i="${i}" aria-selected="${i===cur}"><span class="k">${e.k}</span><span class="t">${hl(e.t,w)}<small>${esc(e.s)}</small></span></li>`).join(''):`<li class="empty" role="option" aria-disabled="true">No matches. Try a company name, a topic like "probability", or a word from a question.</li>`;
  sr.hidden=false;qi.setAttribute('aria-expanded','true');qi.setAttribute('aria-activedescendant',cur>=0?'so0':'');
}
function pick(i){
  const e=hits[i];if(!e)return;
  sr.hidden=true;qi.setAttribute('aria-expanded','false');qi.value='';qi.blur();
  if(e.k==='Question'){S.sec=e.sec;S.idx[e.sec]=e.i;save();if(location.hash.slice(1)===e.sec)route();else location.hash=e.sec;setTimeout(()=>$('pq').scrollIntoView(),60);return}
  go(e.h.slice(1));
}
const ph=()=>{qi.placeholder=matchMedia('(min-width:981px) and (max-width:1240px)').matches?'Search':'Search companies, topics, questions'};ph();addEventListener('resize',ph);
qi.addEventListener('input',search);
qi.addEventListener('focus',()=>{if(qi.value.trim())search()});
qi.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(!hits.length)return;e.preventDefault();cur=(cur+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length;sr.querySelectorAll('li').forEach((l,i)=>l.setAttribute('aria-selected',i===cur));qi.setAttribute('aria-activedescendant','so'+cur);$('so'+cur)?.scrollIntoView({block:'nearest'})}
  else if(e.key==='Enter'){e.preventDefault();pick(cur)}
  else if(e.key==='Escape'){sr.hidden=true;qi.setAttribute('aria-expanded','false')}
});
sr.addEventListener('mousedown',e=>{const li=e.target.closest('li[data-i]');if(li){e.preventDefault();pick(+li.dataset.i)}});
document.addEventListener('click',e=>{if(!e.target.closest('.srch')){sr.hidden=true;qi.setAttribute('aria-expanded','false')}});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();qi.focus()}});

$('trust').innerHTML=[`${trustN} questions with explanations`,'6 company syllabi','No sign-up','Works offline'].map(t=>`<li>${esc(t)}</li>`).join('');
if($('logos'))$('logos').innerHTML=CK.map(c=>`<a href="#${c}">${esc(COS[c].name)}</a>`).join('');
let demoPick=null;const DQ=SECS.tcs.q[1];
function demo(){
  const L='ABCD',done=demoPick!=null;
  $('demo').innerHTML=`<div class="qmeta"><span>TCS · previous-year style</span><span>Try it</span></div>${qhtml(DQ[0])}
  <div class="opts">${DQ[1].map((o,j)=>{let c='';if(done){if(j===DQ[2])c='right';else if(j===demoPick)c='wrong'}return `<button class="opt dopt ${c}" data-dj="${j}" ${done?'disabled':''}><span class="bub" aria-hidden="true">${L[j]}</span><span>${esc(o)}</span></button>`}).join('')}</div>
  ${done?`<div class="ex" role="status"><b>${demoPick===DQ[2]?'Correct.':'Not quite.'}</b> ${esc(DQ[3])} <a href="#tcs" style="font-weight:600">Try the full TCS set</a></div>`:'<p class="note" style="margin:12px 0 0">Pick an answer to see the explanation.</p>'}`;
}
demo();
document.addEventListener('click',e=>{const t=e.target.closest('.dopt');if(t){demoPick=+t.dataset.dj;demo()}});
if($('bx-sheet'))$('bx-sheet').innerHTML=Array.from({length:20},(_,i)=>`<i class="${[1,6,8,11,13,18].includes(i)?'f':[3,4,15].includes(i)?'o':''}"></i>`).join('');
if($('bx-mx'))$('bx-mx').innerHTML=MATRIX.slice(0,4).map(r=>`<div><span>${esc(r[0].split(':')[0])}</span>${dots(Math.max(...r[1]))}</div>`).join('');
const spark=(el,vals,h)=>{const W=el.clientWidth||300,H=h,P=6;const pts=vals.map((v,i)=>[P+(W-2*P)*i/(vals.length-1),H-P-(H-2*P)*v/100]);el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="M${pts.map(p=>p.join(' ')).join('L')}L${W-P} ${H}L${P} ${H}Z" fill="color-mix(in srgb,var(--red) 14%,transparent)"/><path d="M${pts.map(p=>p.join(' ')).join('L')}" fill="none" stroke="var(--red)" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`};
const SAMPLE=[40,47,45,58,62,60,71,78];
const drawLp=()=>{if(view!=='home')return;if($('bx-chart'))spark($('bx-chart'),SAMPLE,90);const s2=$('pvchart');if(s2)spark(s2,SAMPLE,120)};
$('pv').innerHTML=`<div class="pv-k"><div><b>78%</b><span>last mock</span></div><div><b>64/100</b><span>answered</span></div><div><b>12</b><span>day streak</span></div></div>
<div class="srow"><span>Quantitative</span><div class="tr"><div class="at" style="width:92%"></div><div class="co" style="width:75%"></div></div><b>9/11</b></div>
<div class="srow"><span>Logical <span class="rev">Revise</span></span><div class="tr"><div class="at" style="width:80%"></div><div class="co" style="width:40%"></div></div><b>4/8</b></div>
<div class="srow"><span>TCS</span><div class="tr"><div class="at" style="width:100%"></div><div class="co" style="width:88%"></div></div><b>7/8</b></div>
<div id="pvchart" style="height:120px;position:relative;margin-top:14px"></div>`;
const lro=new ResizeObserver(drawLp);lro.observe($('pv'));

applyTs();
window.addEventListener('hashchange',route);
route();

/* offline support on a real web address; skipped inside embedded viewers */
try{if('serviceWorker' in navigator&&location.protocol==='https:'&&window.top===window)navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
}
