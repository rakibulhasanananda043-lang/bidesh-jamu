{
const $=s=>document.querySelector(s);
const view=$('#view');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cut=(s,n)=>{s=String(s||'');return s.length>n?s.slice(0,n).replace(/\s+\S*$/,'')+'…':s};
const isUrl=s=>/^https?:\/\/\S+$/.test(s||'');
const urlsIn=s=>(String(s||'').match(/https?:\/\/[^\s;,<>"']+/g)||[]).map(u=>u.replace(/[.)\]]+$/,''));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];


/* ---------- icons: lucide paths, one size, 1.5 stroke ---------- */
const I=d=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ic={
 path:I('<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>'),
 explore:I('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'),
 deadlines:I('<path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"/><path d="M16 2v4M8 2v4M3 10h5"/><path d="M17.5 17.5 16 16.3V14"/><circle cx="16" cy="16" r="6"/>'),
 saved:I('<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>'),
 check:I('<path d="M20 6 9 17l-5-5"/>'),
 lock:I('<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'),
 play:I('<path d="M7 4l13 8-13 8z"/>'),
 flag:I('<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>'),
 book:I('<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>'),
 close:I('<path d="M18 6 6 18M6 6l12 12"/>'),
 back:I('<path d="m15 18-6-6 6-6"/>'),
 out:I('<path d="M7 7h10v10M7 17 17 7"/>'),
 sound:I('<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>'),
 mute:I('<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>'),
 reset:I('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'),
 arrow:I('<path d="M5 12h14M12 5l7 7-7 7"/>')
};
ic.heart=ic.saved;ic.heartO=ic.saved;
/* flat paper-boat mark, one colour */
const mark=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 15h19l-3.5 4.5H6z"/><path d="M12 3.5V15"/><path d="M12 4.5 18.5 13H12"/></svg>`;
/* the signature: an ink stamp for each finished stage */
const ROT=[-8,6,-4,9,-7,5,-10,7];
const stamp=(ui,date)=>`<svg class="stamp" viewBox="0 0 120 120" role="img" aria-label="Stage ${ui+1}, ${units[ui].t}, stamped ${date}"><circle cx="60" cy="60" r="55" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="60" cy="60" r="47" fill="none" stroke="currentColor" stroke-width="1"/><text x="60" y="44" text-anchor="middle" font-size="11" class="faint">Stage ${ui+1}</text><text x="60" y="66" text-anchor="middle" font-size="17" font-weight="600">${units[ui].t}</text><text x="60" y="84" text-anchor="middle" font-size="9.5" class="faint" style="font-family:var(--mono)">${date}</text></svg>`;
const slot=ui=>`<svg class="slot" viewBox="0 0 120 120" role="img" aria-label="Stage ${ui+1} not stamped yet"><circle cx="60" cy="60" r="47" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="3 5"/><text x="60" y="65" text-anchor="middle" font-size="14" fill="currentColor" style="font-family:var(--mono)">${ui+1}</text></svg>`;
const navLabel={path:'Path',explore:'Explore',deadlines:'Deadlines',saved:'Saved'};
$('#logo').innerHTML=mark+'Bidesh Jamu';
document.querySelectorAll('[data-v]').forEach(a=>a.innerHTML=ic[a.dataset.v]+'<span>'+navLabel[a.dataset.v]+'</span>');
$('#reset').innerHTML=ic.reset+'Start over';

/* ---------- state ---------- */
const KEY='bj-proto-v2';
let st={profile:null,done:[],xp:0,saved:[],stamps:{},week:{id:'',n:0},sound:true};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&typeof s==='object')st=Object.assign(st,s)}catch(e){}
{const arr=a=>Array.isArray(a)?a.filter(x=>typeof x==='string'):[];st.done=arr(st.done);st.saved=arr(st.saved);st.xp=Math.max(0,+st.xp||0);if(!st.stamps||typeof st.stamps!=='object')st.stamps={};if(!st.week||typeof st.week!=='object')st.week={id:'',n:0};st.week.n=+st.week.n||0;if(st.profile&&(typeof st.profile!=='object'||!Array.isArray(st.profile.regions)))st.profile=null;st.sound=st.sound!==false}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const today=(()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())})();
const weekId=(()=>{const d=new Date(today);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()})();
if(st.week.id!==weekId)st.week={id:weekId,n:0};
const parse=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const daysTo=s=>s?Math.round((parse(s)-today)/864e5):null;
const fmt=s=>parse(s).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const dayTxt=n=>n==null?'':n<0?'passed':n===0?'today':n===1?'1 day left':n+' days left';
const dayCls=n=>n==null?'':n<0?'gone':n<=21?'soon':'';

/* ---------- data ---------- */
const REG=[['USA','US','#2f8cff'],['Canada','CA','#ef4a2f'],['UK','UK','#1f3f99'],['Australia','AU','#0b7a55'],['Europe','EU','#5b4bdb'],['Japan','JP','#ef4a2f'],['South Korea','KR','#2f8cff'],['Singapore','SG','#bf321b'],['Hong Kong','HK','#d39e0c'],['China','CN','#bf321b']];
const D={u:[],s:[],o:[],src:[]};
const mine=x=>!st.profile||!st.profile.regions.length||st.profile.regions.includes(x.region);
const full=s=>/^full/i.test(s.coverage||'');
const bdOK=s=>/^yes/i.test(s.bdEligible||'');
const fullRide=u=>/^full/i.test(u.fullRide||'');
const needBlind=u=>/need-blind/i.test(u.aid||'');
const testOpt=u=>/optional/i.test((u.testPolicy||'')+' '+(u.sat||''));
const hscYes=u=>/^yes/i.test(u.hsc||'');
const isOpen=x=>x.deadlineDate&&daysTo(x.deadlineDate)>=0;
const ielts=u=>{const m=/IELTS[^0-9]{0,30}(\d(?:\.\d)?)/i.exec(u.ielts||'');return m?+m[1]:null};

/* ---------- path & lessons ---------- */
const units=[
 {t:'Explore',s:'Where to go, and why',c:'#0b7a55',cd:'#065c3f',l:['diy','glance','aid','fullrides']},
 {t:'Tests',s:'IELTS, Duolingo English Test, SAT',c:'#2f8cff',cd:'#1d68cc',l:['english','sat']},
 {t:'Shortlist',s:'Reach, target, safe',c:'#ef4a2f',cd:'#bf321b',l:['tiers','save5']},
 {t:'Documents',s:'Certificates, essays, letters',c:'#5b4bdb',cd:'#4234b0',l:['papers','essay','lor']},
 {t:'Apply',s:'Platforms, fees, deadlines',c:'#0b7a55',cd:'#065c3f',l:['waiver','drill']},
 {t:'Funding',s:'Aid forms and scholarships',c:'#d39e0c',cd:'#a77a00',l:['forms','openfunds']},
 {t:'Visa',s:'Admission papers to visa',c:'#2f8cff',cd:'#1d68cc',l:['visa']},
 {t:'Fly',s:'Pack, land, settle',c:'#ef4a2f',cd:'#bf321b',l:['depart']}
];
const allSteps=units.flatMap(u=>u.l);
const unitOf=id=>units.find(u=>u.l.includes(id));
const card=(tag,h,b,o={})=>({k:'card',tag,h,b,...o});
const quiz=(q,right,wrong,why)=>{wrong=[...new Set(wrong.filter(w=>w&&w!==right))];const o=shuffle([right,...wrong]);return{k:'quiz',q,o,a:o.indexOf(right),w:why}};

function regionsOrAll(){const r=st.profile&&st.profile.regions.length?st.profile.regions:REG.map(x=>x[0]);return r}
function regionLabel(){const r=st.profile?.regions||[];return r.length===0||r.length===REG.length?'all 10 regions':r.length<=2?r.join(' and '):r.length+' regions'}

const L={
 diy:{t:'Skip the middleman',make:()=>[
  card('Truth #1','You can apply yourself','Applications live online: <b>Common App</b> for the USA, <b>UCAS</b> for the UK, <b>OUAC</b> for Ontario. You make the account, you press submit. No agent needed.'),
  card('Truth #2','What an agent really does','Mostly: fill in forms, check papers and remind you of dates. Bidesh Jamu does the reminders. Each form takes about <b>one evening</b> once you know it.'),
  (()=>{const w=D.u.filter(u=>/waiv/i.test(u.fee||''));return card('Truth #3','Even the fee can be free',`<b>${w.length} of ${D.u.length}</b> universities in our data mention an application-fee waiver.`,{items:shuffle(w).slice(0,3).map(u=>({h:u.name,s:cut(u.fee,110)}))})})(),
  quiz('Who can submit your Common App?','You',['Only a registered agent','Only your school'],'You own your application. Your school uploads its parts, but you submit.')]},
 glance:{t:'Your countries at a glance',make:()=>{
  const steps=regionsOrAll().slice(0,4).map(r=>{const us=D.u.filter(u=>u.region===r),ss=D.s.filter(s=>s.region===r);
   const fo=ss.filter(s=>full(s)&&bdOK(s));const nx=ss.filter(isOpen).sort((a,b)=>a.deadlineDate.localeCompare(b.deadlineDate))[0];
   return card(r,`${us.length} universities, ${fo.length} full scholarships`,`${ss.filter(bdOK).length} of ${ss.length} scholarships here say Bangladeshis can apply.${nx?` Next scholarship deadline: <b>${esc(fmt(nx.deadlineDate))}</b> for ${esc(nx.name)}.`:''}`)});
  const r=pick(regionsOrAll().filter(r=>D.s.some(s=>s.region===r&&full(s)&&bdOK(s))&&D.s.filter(s=>s.region===r&&/^partial/i.test(s.coverage||'')).length>=2))||'USA';
  const f=pick(D.s.filter(s=>s.region===r&&full(s)&&bdOK(s))),p=shuffle(D.s.filter(s=>s.region===r&&/^partial/i.test(s.coverage||''))).slice(0,2);
  if(f&&p.length===2)steps.push(quiz(`Which ${r} scholarship is fully funded?`,f.name,p.map(x=>x.name),`${f.name}: ${cut(f.value,140)}`));
  return steps}},
 aid:{t:'Need vs merit aid',make:()=>{const nb=D.u.filter(needBlind);return[
  card('Two ways to get paid for','Need vs merit','<b>Need-based</b> aid depends on what your family can afford. <b>Merit</b> aid depends on grades, scores or talent.'),
  card('Worth knowing','Top colleges skip merit','Harvard, Yale, Princeton, MIT, Amherst and Bowdoin give <b>no merit scholarships</b>. A perfect SAT will not buy a discount there. Your family’s finances will.'),
  card('Big word','Need-blind',`Asking for aid does <b>not hurt</b> your chances. ${nb.length} universities in our data describe themselves as need-blind:`,{items:shuffle(nb).slice(0,3).map(u=>({h:u.name,s:cut(u.aid,120)}))}),
  quiz('Your SAT is 1500. Will Harvard give you a merit scholarship?','No, Harvard has no merit aid',['Yes, a big one','Only if you ask nicely'],'Harvard’s aid is 100% need-based. It looks at your family’s finances, not your score.'),
  quiz('What does need-blind mean?','Asking for aid won’t affect admission',['They give no aid','Only locals get aid'],'The admissions team decides without looking at whether you need money.')]}},
 fullrides:{t:'Full rides in your countries',make:()=>{
  const pool=D.s.filter(s=>mine(s)&&full(s)&&bdOK(s)&&isOpen(s)).sort((a,b)=>a.deadlineDate.localeCompare(b.deadlineDate));
  const steps=[card('Still open',`${pool.length} full scholarships you can still apply for`,`In ${esc(regionLabel())}, open to Bangladeshis, closing soonest first:`,{items:pool.slice(0,4).map(s=>({h:s.name,s:`${s.university||s.provider||''} · ${fmt(s.deadlineDate)} · ${dayTxt(daysTo(s.deadlineDate))}`}))})];
  const closed=D.s.filter(s=>s.name&&mine(s)&&full(s)&&s.deadlineDate&&daysTo(s.deadlineDate)<0);
  if(pool.length&&closed.length>=2){const o=pick(pool.slice(0,8)),c=shuffle(closed).slice(0,2);steps.push(quiz('Which of these can you still apply for?',o.name,c.map(x=>x.name),`${o.name} closes on ${fmt(o.deadlineDate)}. The other two have passed for this cycle.`))}
  steps.push(card('Pro tip','Deadlines come early','Big full rides often close <b>months before</b> the normal application deadline. Check the scholarship date, not just the university date.'));
  return steps}},
 english:{t:'Which English test?',make:()=>{
  const us=D.u.filter(u=>mine(u)&&ielts(u));const steps=[
  card('The basics','IELTS, TOEFL or Duolingo English Test','Most universities accept more than one test. Each sets an <b>overall score</b> and often a <b>minimum per band</b>. Always read the university’s own page.'),
  card('In your countries','Typical IELTS bars',`Here is what ${us.length} universities in ${esc(regionLabel())} ask for:`,{items:shuffle(us).slice(0,4).map(u=>({h:u.name,s:cut(u.ielts,120)}))})];
  const tri=[];for(const u of shuffle(us)){if(!tri.some(t=>ielts(t)===ielts(u)))tri.push(u);if(tri.length===3)break}
  if(tri.length===3){tri.sort((a,b)=>ielts(b)-ielts(a));steps.push(quiz('Which of these asks for the highest IELTS score?',tri[0].name,[tri[1].name,tri[2].name],`${tri[0].name} asks for IELTS ${ielts(tri[0])}; ${tri[1].name} ${ielts(tri[1])}; ${tri[2].name} ${ielts(tri[2])}.`))}
  return steps}},
 sat:{t:'Do I need the SAT?',make:()=>{
  const us=D.u.filter(u=>mine(u)&&(u.sat||u.testPolicy));const n=us.filter(testOpt).length;
  const opts=shuffle([n,Math.max(0,n-3-(n>>2)),n+4+(n>>2)]);return[
  card('Depends on the country','SAT is mostly an American thing','US colleges may require it, make it optional, or ignore it. Many other countries judge you on <b>HSC results</b> instead, sometimes with a foundation year.'),
  card('In your countries','Test-optional is common',`${us.length} universities in ${esc(regionLabel())} list a test policy. Some examples:`,{items:shuffle(us).slice(0,3).map(u=>({h:u.name,s:cut(u.testPolicy||u.sat,110)}))}),
  {k:'quiz',q:`How many of those ${us.length} universities mention “optional” in their test policy?`,o:opts.map(String),a:opts.indexOf(n),w:`${n} of ${us.length} mention test-optional. Optional still means a strong score can help.`}]}},
 tiers:{t:'Build a balanced list',make:()=>[
  card('Three kinds','Reach, target, safe','<b>Reach</b>: a long shot for anyone. <b>Target</b>: your results sit in their usual range. <b>Safe</b>: you are above their range <b>and</b> they fund internationals.'),
  card('The balance','Spread your bets','A common mix is 3–4 reach, 4–5 target and 2–3 safe. Fewer, better applications beat 20 rushed ones.'),
  quiz('You would surely get in, but they give internationals no aid. Is that “safe” if you need full funding?','No, it is not safe',['Yes, admission is all that matters','Only if it is famous'],'If you cannot afford to go, an admission is not a safe option.')]},
 save5:{t:'Save 5 universities',task:{need:5,go:'explore',h:'Save 5 universities',b:'Open Explore, tap the heart on universities you like, and come back. Your shortlist builds your deadline list.'}},
 papers:{t:'Your core papers',make:()=>{const h=D.u.filter(u=>mine(u)&&u.hsc);return[
  card('Gather once','The documents nearly everyone asks for','Passport, <b>SSC and HSC</b> certificates and mark sheets, English test results, and a photo. Keep clean scans in one folder.'),
  card('Check each one','Is HSC accepted?',`Not every university takes HSC alone. Here is what some in ${esc(regionLabel())} say:`,{items:shuffle(h).slice(0,4).map(u=>({h:u.name,s:cut(u.hsc,120)}))}),
  quiz('Should you send the same document list everywhere?','No, check each university’s list',['Yes, they all want the same','Only send what your agent says'],'Requirements differ. Some want attested copies, some accept uploads first.')]}},
 essay:{t:'An essay that sounds like you',make:()=>[
  card('Rule 1','One true story','Pick one real moment from your life in Bangladesh and show what it taught you. Specific beats impressive.'),
  card('Rule 2','Show, don’t list','Do not repeat your CV. Show how you think. Use details only you could write.'),
  card('Rule 3','Your words only','Get feedback from teachers or seniors, but never submit an essay someone else wrote. Universities notice.'),
  quiz('What makes a strong personal essay?','One specific, true story',['A list of every award','A famous quote and big words'],'Admissions officers remember stories, not lists.')]},
 lor:{t:'Getting great recommendations',make:()=>{const e=D.u.filter(u=>mine(u)&&u.essays);return[
  card('Who to ask','Teachers who know you','US colleges often want a counselor plus two teachers. Pick teachers who saw you work, not just the most senior.'),
  card('When','Ask 6–8 weeks early','Give them a short note: your goals, your best work in their class, and the deadline.'),
  card('Real requirements','What universities ask for',`From ${esc(regionLabel())}:`,{items:shuffle(e).slice(0,3).map(u=>({h:u.name,s:cut(u.essays,120)}))}),
  quiz('When should you ask for a recommendation?','6–8 weeks before the deadline',['The night before','After you submit'],'Teachers write better letters when they have time.')]}},
 waiver:{t:'Platforms and fee waivers',make:()=>{const p=D.u.filter(u=>mine(u)&&u.platform);const cnt={};p.forEach(u=>{const k=/common app/i.test(u.platform)?'Common App':/ucas/i.test(u.platform)?'UCAS':/ouac/i.test(u.platform)?'OUAC':'Own portal or other';cnt[k]=(cnt[k]||0)+1});
  const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]);const w=D.u.filter(u=>mine(u)&&/waiv/i.test(u.fee||''));return[
  card('Where you apply','Application platforms',`For ${esc(regionLabel())}:`,{items:top.map(([k,v])=>({h:k,s:v+' universities'}))}),
  card('Save money','Fee waivers',`${w.length} universities here mention a fee waiver. Ask for it before you pay.`,{items:shuffle(w).slice(0,3).map(u=>({h:u.name,s:cut(u.fee,110)}))}),
  top.length>1?quiz(`Which platform do most universities in ${regionLabel()} use?`,top[0][0],top.slice(1,3).map(x=>x[0]).concat(top.length<3?['Email to the rector']:[]),`${top[0][1]} of them use ${top[0][0]}.`):card('Tip','One account, many applications','A shared platform lets one set of documents go to many universities.')]}},
 drill:{t:'Deadline drill',make:()=>{const us=D.u.filter(u=>mine(u)&&isOpen(u));const steps=[card('Why it matters','Deadlines are not flexible','A day late usually means next year. Put every date in your calendar the day you shortlist.')];
  for(let k=0;k<2;k++){const tri=[];for(const u of shuffle(us)){if(!tri.some(t=>t.deadlineDate===u.deadlineDate))tri.push(u);if(tri.length===3)break}
   if(tri.length===3){tri.sort((a,b)=>a.deadlineDate.localeCompare(b.deadlineDate));steps.push(quiz('Which application deadline comes first?',tri[0].name,[tri[1].name,tri[2].name],tri.map(t=>`${t.name}: ${fmt(t.deadlineDate)}`).join('. ')+'.'))}}
  return steps}},
 forms:{t:'Aid forms',make:()=>{const f=D.u.filter(u=>mine(u)&&u.aidForm);const css=f.filter(u=>/css/i.test(u.aidForm)).length;return[
  card('Paperwork','How you ask for money',`<b>CSS Profile</b> is the main US aid form. Some use <b>ISFAA</b> or their own form. In ${esc(regionLabel())}, ${css} of ${f.length} universities mention the CSS Profile.`,{items:shuffle(f).slice(0,3).map(u=>({h:u.name,s:cut(u.aidForm,110)}))}),
  quiz('Which form does Princeton use instead of the CSS Profile?','Princeton Financial Aid Application',['FAFSA','ISFAA'],'Princeton uses its own form, the PFAA.')]}},
 openfunds:{t:'Scholarships still open',make:()=>{const o=D.s.filter(s=>mine(s)&&bdOK(s)&&isOpen(s)).sort((a,b)=>a.deadlineDate.localeCompare(b.deadlineDate));
  const need=D.s.filter(s=>mine(s)&&/^need/i.test(s.type||'')),merit=D.s.filter(s=>mine(s)&&/^merit$/i.test(s.type||''));const steps=[
  card('Open now',`${o.length} scholarships open to Bangladeshis`,`In ${esc(regionLabel())}, closing soonest first:`,{items:o.slice(0,4).map(s=>({h:s.name,s:`${s.coverage||''} · ${fmt(s.deadlineDate)} · ${dayTxt(daysTo(s.deadlineDate))}`}))})];
  if(need.length&&merit.length>=2){const n=pick(need);steps.push(quiz('Which of these is need-based?',n.name,shuffle(merit).slice(0,2).map(x=>x.name),`${n.name} is need-based: ${cut(n.value,120)}`))}
  return steps}},
 visa:{t:'From admission to visa',make:()=>[
  card('The key paper','Each country has one','After you accept an offer, the university sends a document for your visa: <b>I-20</b> (USA), <b>CAS</b> (UK), <b>Letter of Acceptance</b> (Canada), <b>CoE</b> (Australia).'),
  card('Money proof','Show you can pay','Visas usually need proof of funds: your scholarship letter and bank statements covering the rest.'),
  card('Interview','Be clear and honest','Know your course, why this university, how you will pay, and your plans after study.'),
  quiz('What does a UK university give you for the student visa?','A CAS',['An I-20','A CoE'],'UK universities issue a Confirmation of Acceptance for Studies (CAS).')]},
 depart:{t:'Pre-departure checklist',make:()=>[
  card('Before you fly','The checklist','Passport valid for your whole stay, visa, tickets, housing confirmed, money card, health insurance, and copies of every document in the cloud.'),
  card('First week','Land softly','Find the international office, set up a bank account and phone, and join the Bangladeshi student association.'),
  quiz('Where should copies of your documents be?','In the cloud and in your bag',['Only at home','Nowhere, originals are enough'],'If a bag goes missing, cloud copies save you.')]}
};
const titleOf=id=>L[id].t;
const nextStep=()=>allSteps.find(id=>!st.done.includes(id));
const ready=()=>Math.round(st.done.length/allSteps.length*100);

/* ---------- sound ---------- */
let ac;
function tone(kind){if(!st.sound)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const seq=kind==='ok'?[660,880]:kind==='bad'?[300,220]:[523,659,784,1046];
 seq.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,ac.currentTime+i*.09);g.gain.exponentialRampToValueAtTime(.15,ac.currentTime+i*.09+.02);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+i*.09+.16);o.connect(g).connect(ac.destination);o.start(ac.currentTime+i*.09);o.stop(ac.currentTime+i*.09+.18)})}catch(e){}}
const sndBtn=()=>{$('#snd').innerHTML=(st.sound?ic.sound+'Sound on':ic.mute+'Sound off')};sndBtn();
$('#snd').onclick=()=>{st.sound=!st.sound;save();sndBtn()};

/* ---------- ui helpers ---------- */
st.stamps=st.stamps||{};
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2400)};
function openModal(html){$('#sheet').innerHTML=html;$('#modal').hidden=false;const c=$('#sheet [data-close]');if(c)c.focus()}
function closeModal(){$('#modal').hidden=true}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal'||e.target.closest('[data-close]'))closeModal()});
addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
const goal=()=>st.profile?.goal||3;
const isoToday=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
const stageDone=ui=>units[ui].l.every(id=>st.done.includes(id));
const cap1=s=>s?s[0].toUpperCase()+s.slice(1):s;
function allDeadlines(){
 const out=[];
 D.u.forEach(u=>{if(u.deadlineDate)out.push({t:'Apply',n:u.name,sub:u.region,d:u.deadlineDate,ref:['u',u.id]});if(u.aidDeadlineDate&&u.aidDeadlineDate!==u.deadlineDate)out.push({t:'Aid',n:u.name,sub:u.region,d:u.aidDeadlineDate,ref:['u',u.id]})});
 D.s.forEach((s,i)=>{if(s.deadlineDate)out.push({t:'Scholarship',n:s.name,sub:(s.university||s.provider||'')+' · '+s.region,d:s.deadlineDate,ref:['s',i],region:s.region});});
 D.o.forEach((o,i)=>{if(o.deadlineDate)out.push({t:'Opportunity',n:o.name,sub:(o.university||'')+' · '+o.region,d:o.deadlineDate,ref:['o',i],region:o.region});});
 return out.map(x=>(x.region=x.region||x.sub,x.days=daysTo(x.d),x)).sort((a,b)=>a.d.localeCompare(b.d));
}
let DL=[];
const savedIds=()=>new Set(st.saved);
function nextDeadline(){const sv=savedIds();const up=DL.filter(x=>x.days>=0);return up.find(x=>x.ref[0]==='u'&&sv.has(x.ref[1]))||up.find(x=>x.t==='Apply'&&mine({region:x.region}))}
const kindName={Apply:'Application',Aid:'Financial aid',Scholarship:'Scholarship',Opportunity:'Programme'};
const lrow=x=>`<button class="lrow" data-open="${x.ref[0]}" data-i="${esc(x.ref[1])}"><div class="d ${x.days<=21?'soon':''}">${x.days===0?'Today':x.days}<small>${x.days===0?'closes':x.days===1?'day':'days'}</small></div><div><h3 style="font-weight:500">${esc(x.n)}</h3><div class="m">${kindName[x.t]} · ${esc(x.sub)}</div></div><div class="r">${esc(fmt(x.d))}</div></button>`;
function passportHTML(){return `<div class="passport">${units.map((u,ui)=>st.stamps[ui]?`<div style="transform:rotate(${ROT[ui]}deg)">${stamp(ui,fmt(st.stamps[ui]))}</div>`:slot(ui)).join('')}</div>`}

function statsHTML(){
 const nd=nextDeadline(),stamped=Object.keys(st.stamps).length;
 return `<div class="box"><p class="lbl">Passport</p>${passportHTML()}<p class="t2" style="font-size:14px"><span class="num">${stamped}</span> of 8 stages stamped · <span class="num">${st.done.length}</span> of ${allSteps.length} steps</p></div>
 ${nd?`<div class="box"><p class="lbl">${st.saved.length?'Next saved deadline':'Next deadline'}</p><p class="num" style="font-size:40px;font-weight:500;line-height:1;letter-spacing:-.02em;${nd.days<=21?'color:var(--neg)':''}">${nd.days}<span style="font:400 15px var(--sans);color:var(--t3);letter-spacing:0"> days</span></p><p style="font-weight:500;margin-top:12px">${esc(nd.n)}</p><p class="t3" style="font-size:13px">${kindName[nd.t]} · <span class="mono">${esc(fmt(nd.d))}</span></p></div>`:''}
 <div class="box"><p class="lbl">This week</p><div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px"><span><span class="num" style="font-size:20px">${st.week.n}</span><span class="t3"> of ${goal()} steps</span></span><span class="t3 num" style="font-size:13px">${st.xp} XP</span></div><div class="bar"><i style="width:${Math.min(100,st.week.n/goal()*100)}%"></i></div></div>
 <p class="note">${D.u.length} universities, ${D.s.length} scholarships and ${D.o.length} programmes from the founder's research sheets, checked 6 Dec 2026. Always confirm on the official site.</p>`;
}
function topHTML(){const nd=nextDeadline();return `<div class="top"><span><span class="num">${st.done.length}</span> of ${allSteps.length} steps</span><span><span class="num">${st.week.n}</span> of ${goal()} this week</span>${nd?`<span>Next deadline <span class="num" style="${nd.days<=21?'color:var(--neg)':''}">${nd.days} days</span> · ${esc(cut(nd.n,30))}</span>`:''}</div>`}

/* ---------- onboarding: one question per screen, Continue disabled until chosen ---------- */
let ob={step:-1,regions:[],now:null,want:null,goal:null,place:null};
const obSteps=[
 {say:'Where do you want to study?',sub:'Pick as many as you like',key:'regions',multi:true,opts:()=>REG.map(([n,c])=>({v:n,h:n,s:`${D.u.filter(u=>u.region===n).length} universities · ${D.s.filter(s=>s.region===n).length} scholarships`,code:c}))},
 {say:'Where are you right now?',key:'now',opts:()=>[{v:'hsc',h:'HSC candidate',s:'Exams coming up'},{v:'passed',h:'HSC passed',s:'Results in hand'},{v:'gap',h:'Gap year',s:'Took time off after HSC'},{v:'bach',h:'Finishing a bachelor’s',s:'Looking at a master’s'}]},
 {say:'What matters most to you?',key:'want',opts:()=>[{v:'full',h:'Full funding',s:'I can’t pay much myself'},{v:'cheap',h:'Low cost',s:'Affordable tuition and living'},{v:'top',h:'Top ranking',s:'The strongest name I can get'},{v:'work',h:'Work after study',s:'A path to a job abroad'}]},
 {say:'How many steps can you take each week?',sub:'A step takes about ten minutes',key:'goal',opts:()=>[{v:1,h:'1 step',s:'About 10 minutes a week'},{v:3,h:'3 steps',s:'About 30 minutes a week'},{v:5,h:'5 steps',s:'About an hour a week'},{v:7,h:'7 steps',s:'One step a day'}]},
 {say:'Do you already know the basics?',key:'place',opts:()=>[{v:'new',h:'I’m new to this',s:'Start from the first step'},{v:'check',h:'I know the basics',s:'Answer 3 questions to skip Stage 1'}]}
];
const ckI='<svg class="i ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
function renderLanding(){
 const soon=DL.filter(x=>x.t==='Scholarship'&&x.days>=0&&full(D.s[x.ref[1]])&&bdOK(D.s[x.ref[1]])).slice(0,6);
 const nd0=DL.find(x=>x.t==='Apply'&&x.days>=1);
 view.innerHTML=`<div class="landing"><nav class="lnav"><span class="logo" style="padding:0">${mark}Bidesh Jamu</span><a class="q skip" href="#explore">Browse the data</a></nav>
 <section class="hero"><div><h1>Study abroad from Bangladesh without paying an agent</h1>
 <p class="sub">A free guide that shows your next step, which universities fund international students and when each deadline closes. Built on research into ${D.u.length} universities and ${D.s.length} scholarships in 10 countries and regions.</p>
 <div class="acts"><button class="btn" id="go">Start your path ${ic.arrow}</button><a class="btn ghost skip" href="#explore">Browse universities</a></div></div>
 <div class="preview" aria-label="Preview of a path in progress">${stamp(0,fmt(isoToday))}
  <div class="pv-h"><span>Your path · Stage 2 of 8 · 4 of ${allSteps.length} steps</span></div>
  <div class="pv-b"><ul class="steps">
   <li><div class="step done" style="cursor:default"><span class="dot">${ic.check}</span><span><span class="ti" style="display:block">Full rides in your countries</span><span class="me">Done</span></span></div></li>
   <li class="curwrap"><div class="step cur" style="cursor:default"><span class="dot">${ic.play}</span><span><span class="ti" style="display:block">Which English test?</span><span class="me">Next · about 2 minutes</span></span><span class="btn sm" style="pointer-events:none">Start</span></div></li>
   <li><div class="step lock" style="cursor:default"><span class="dot">${ic.lock}</span><span><span class="ti" style="display:block">Do I need the SAT?</span><span class="me">Locked</span></span></div></li></ul>
  ${nd0?`<div class="dlfig"><div><p class="t3" style="font-size:13px">Next application deadline</p><p style="font-weight:500;margin-top:4px">${esc(nd0.n)}</p><p class="t3 mono" style="font-size:13px">${esc(fmt(nd0.d))}</p></div><div class="big" style="${nd0.days<=21?'color:var(--neg)':''}">${nd0.days}<span style="font:400 14px var(--sans);color:var(--t3)"> days</span></div></div>`:''}</div></div></section>
 <div class="statrow"><div><strong>${D.u.length}</strong><span>universities</span></div><div><strong>${D.s.length}</strong><span>scholarships</span></div><div><strong>${D.o.length}</strong><span>fellowships, grants and programmes</span></div><div><strong>10</strong><span>countries and regions</span></div></div>
 ${soon.length?`<section class="section"><h2>Full scholarships closing soon</h2><p>Fully funded, open to Bangladeshi applicants, nearest deadline first</p><div class="list">${soon.map(lrow).join('')}</div></section>`:''}
 <p class="note">Free and open source. Every fact links to its official page and shows when it was checked.</p></div>`;
 $('#go').onclick=()=>{ob.step=0;renderStart()};
 view.querySelectorAll('.skip').forEach(a=>a.onclick=e=>{e.preventDefault();st.profile={regions:[],now:null,want:null,goal:3};save();location.hash='explore';route()});
}
function renderStart(){
 document.body.classList.add('lesson-mode');
 if(ob.step<0)return renderLanding();
 if(ob.step===obSteps.length)return renderPlacement();
 const s=obSteps[ob.step],val=ob[s.key];
 const sel=v=>s.multi?val.includes(v):val===v;const ok=s.multi?val.length>0:val!=null;
 const fresh=ob.anim!==ob.step;ob.anim=ob.step;
 view.innerHTML=`<div class="flow"><div class="fhead"><button class="iconbtn" id="back" aria-label="Back">${ic.back}</button><div class="bar" role="progressbar" aria-valuenow="${ob.step+1}" aria-valuemin="0" aria-valuemax="${obSteps.length}"><i style="width:${(ob.step+1)/obSteps.length*100}%"></i></div><span class="num">${ob.step+1} / ${obSteps.length}</span></div>
 <div class="fbody${fresh?' enter':''}"><h1>${s.say}</h1>${s.sub?`<p class="lead" style="margin-top:4px">${s.sub}</p>`:''}
 <div class="opts" role="${s.multi?'group':'radiogroup'}">${s.opts().map((o,j)=>`<button class="opt ${sel(o.v)?'sel':''}" role="${s.multi?'checkbox':'radio'}" aria-checked="${sel(o.v)}" data-o="${o.v}"><span class="keycap">${o.code||j+1}</span><span class="tx"><b>${o.h}</b><span>${o.s}</span></span>${ckI}</button>`).join('')}</div></div>
 <div class="ffoot"><button class="btn" id="next" ${ok?'':'disabled'}>Continue</button></div></div>`;
 view.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{let v=b.dataset.o;if(s.key==='goal')v=+v;if(s.multi)ob.regions=val.includes(v)?val.filter(x=>x!==v):[...val,v];else ob[s.key]=v;renderStart()});
 $('#back').onclick=()=>{ob.step--;renderStart()};
 $('#next').onclick=()=>{ob.step++;if(ob.step===obSteps.length&&ob.place==='new')return finishOnboarding(false);renderStart()};
}
function quizBody(q,S,label){return `<p class="eyebrow">${label}</p><h1>${esc(q.q)}</h1><div class="opts" style="grid-template-columns:1fr">${q.o.map((o,j)=>{const cls=S.checked?(j===q.a?'right':S.pick===j?'wrong':''):S.pick===j?'sel':'';return `<button class="opt ${cls}" data-j="${j}" ${S.checked?'disabled':''}><span class="keycap">${j+1}</span><span class="tx"><b>${esc(o)}</b></span>${S.checked&&j===q.a?`<svg class="i" style="color:var(--pos)" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`:''}</button>`}).join('')}</div>`}
function quizFoot(q,S){if(!S.checked)return `<div class="ffoot"><span class="hint"><span class="keycap">1</span>–<span class="keycap">${q.o.length}</span> to choose, <span class="keycap">Enter</span> to check</span><button class="btn" id="chk" ${S.pick==null?'disabled':''}>Check</button></div>`;
 const ok=S.pick===q.a;return `<div class="ffoot ${ok?'ok':'bad'}"><div class="fb"><h3>${ok?'Correct':'Not quite'}</h3><p>${ok?'':'Answer: '+esc(q.o[q.a])+'. '}${esc(q.w)}</p></div><button class="btn" id="cont">Continue</button></div>`}
let PQ=null;
function renderPlacement(){
 if(!PQ)PQ={i:0,right:0,pick:null,checked:false,qs:[
  quiz('Can you apply to US colleges without an agent?','Yes, through the Common App yourself',['No, agents only','Only through your school'],'You create the account and submit it yourself.'),
  quiz('What does need-blind mean?','Asking for aid won’t affect admission',['They give no aid','Only locals get aid'],'Need-blind schools decide without looking at your finances.'),
  quiz('Which is merit aid?','A scholarship for top grades',['Aid based on family income','A student loan'],'Merit aid rewards achievement; need-based aid depends on income.')]};
 const q=PQ.qs[PQ.i];const fresh=PQ.shown!==PQ.i;PQ.shown=PQ.i;
 view.innerHTML=`<div class="flow"><div class="fhead"><button class="iconbtn" id="quit" aria-label="Back">${ic.back}</button><div class="bar"><i style="width:${PQ.i/3*100}%"></i></div><span class="num">${PQ.i+1} / 3</span></div>
 <div class="fbody${fresh?' enter':''}">${quizBody(q,PQ,'Placement check')}</div>${quizFoot(q,PQ)}</div>`;
 $('#quit').onclick=()=>{PQ=null;ob.step=obSteps.length-1;renderStart()};
 view.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{PQ.pick=+b.dataset.j;renderPlacement()});
 const c=$('#chk');if(c)c.onclick=()=>{PQ.checked=true;const ok=PQ.pick===q.a;if(ok)PQ.right++;tone(ok?'ok':'bad');renderPlacement()};
 const n=$('#cont');if(n)n.onclick=()=>{PQ.i++;PQ.pick=null;PQ.checked=false;if(PQ.i<3)return renderPlacement();const pass=PQ.right>=2;PQ=null;finishOnboarding(pass)};
}
function finishOnboarding(pass){
 st.profile={regions:ob.regions,now:ob.now,want:ob.want,goal:ob.goal||3};
 if(pass){units[0].l.forEach(id=>{if(!st.done.includes(id))st.done.push(id)});st.xp+=40;st.stamps[0]=isoToday}
 save();location.hash='path';route();
 setTimeout(()=>toast(pass?'Stage 1 stamped. You start at Stage 2':'Your path is ready'),200);
}

/* ---------- path ---------- */
function renderPath(){
 const nl=nextStep();const curU=nl?units.indexOf(unitOf(nl)):7;
 view.innerHTML=topHTML()+`<div class="pathwrap"><div class="pathhead"><div><h1>Your path</h1><p class="t2">${esc(cap1(regionLabel()))} · ${nl?`Stage ${curU+1} of 8`:'All stages stamped'}</p></div><div><span class="num">${st.done.length}</span><span class="t3"> of ${allSteps.length} steps</span><div class="bar"><i style="width:${ready()}%"></i></div></div></div>
 ${units.map((u,ui)=>`<section class="stage"><div class="stage-h"><div><p class="n">Stage ${ui+1}</p><h2>${u.t}</h2><p>${u.s}</p></div><div style="display:flex;align-items:flex-end;gap:16px"><button class="linkbtn" data-guide="${ui}">${ic.book}Guidebook</button>${st.stamps[ui]?stamp(ui,fmt(st.stamps[ui])):''}</div></div>
 <ul class="steps">${u.l.map(id=>{const done=st.done.includes(id),cur=id===nl,task=!!L[id].task;const cls=done?'done':cur?'cur':'lock';
  return `<li class="${cur?'curwrap':''}"><button class="step ${cls}" data-n="${id}"><span class="dot">${done?ic.check:cur?(task?ic.flag:ic.play):ic.lock}</span><span><span class="ti" style="display:block">${esc(titleOf(id))}</span><span class="me">${done?'Done · open again':cur?(task?'Task · save 5 universities in Explore':'Next · about 2 minutes'):'Locked'}</span></span>${cur?`<span class="btn sm">${task?'Open':'Start'}</span>`:''}</button></li>`}).join('')}</ul></section>`).join('')}
 <p class="note">Lessons are built from the research data for ${esc(regionLabel())}. Change your countries with Start over.</p></div>`;
 view.querySelectorAll('.step').forEach(b=>b.onclick=()=>{const id=b.dataset.n;if(id===nl||st.done.includes(id))openStep(id);else toast('Finish the steps above to unlock this one')});
 view.querySelectorAll('[data-guide]').forEach(b=>b.onclick=()=>guidebook(+b.dataset.guide));
 if(curU>0)setTimeout(()=>view.querySelector('.step.cur')?.scrollIntoView({block:'center'}),0);
}
function guidebook(ui){
 const u=units[ui],r=regionLabel();
 const facts={
  0:[`${D.u.filter(mine).length} universities and ${D.s.filter(mine).length} scholarships in ${r}.`,`${D.s.filter(s=>mine(s)&&full(s)&&bdOK(s)).length} full scholarships say Bangladeshis can apply.`],
  1:[`${D.u.filter(u=>mine(u)&&testOpt(u)).length} universities in ${r} mention test-optional.`,(()=>{const v=D.u.filter(mine).map(ielts).filter(Boolean);return v.length?`IELTS bars in ${r} range from ${Math.min(...v)} to ${Math.max(...v)}.`:'Check each university’s English test page.'})()],
  2:[`You have saved ${st.saved.length} universities.`,`${D.u.filter(u=>mine(u)&&fullRide(u)).length} universities in ${r} list a full-ride route.`],
  3:[`${D.u.filter(u=>mine(u)&&hscYes(u)).length} universities in ${r} clearly accept HSC.`],
  4:[`${DL.filter(x=>x.t==='Apply'&&x.days>=0&&mine({region:x.region})).length} application deadlines still ahead in ${r}.`],
  5:[`${D.s.filter(s=>mine(s)&&bdOK(s)&&isOpen(s)).length} scholarships open to Bangladeshis are still open in ${r}.`],
  6:['Your visa starts with one university document: I-20, CAS, LoA or CoE.'],
  7:['Keep copies of every document in the cloud before you fly.']}[ui]||[];
 openModal(`<div class="hd"><div><p class="eyebrow">Stage ${ui+1} guidebook</p><h2>${u.t}</h2></div><button class="iconbtn" data-close aria-label="Close">${ic.close}</button></div>
 <p class="t2">${u.s}</p><ul class="facts">${facts.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>
 <h3 style="margin:24px 0 8px">Steps in this stage</h3><ul class="facts" style="margin:0">${u.l.map(id=>`<li style="display:flex;justify-content:space-between;gap:12px"><span>${esc(titleOf(id))}</span><span class="t3">${st.done.includes(id)?'Done':'Not started'}</span></li>`).join('')}</ul>`);
}
function openStep(id){
 const s=L[id];
 if(s.task){const have=st.saved.length,need=s.task.need;
  if(have>=need&&!st.done.includes(id)){complete(id);tone('win');toast(`Task complete: ${have} universities saved`);return route()}
  return openModal(`<div class="hd"><div><p class="eyebrow">Task</p><h2>${s.task.h}</h2></div><button class="iconbtn" data-close aria-label="Close">${ic.close}</button></div><p class="t2">${s.task.b}</p><div style="display:flex;justify-content:space-between;margin:20px 0 8px;font-size:14px"><span class="t3">Saved</span><span class="num">${have} / ${need}</span></div><div class="bar"><i style="width:${Math.min(100,have/need*100)}%"></i></div><div style="display:flex;justify-content:flex-end;margin-top:24px"><a class="btn" href="#${s.task.go}" data-close>Go to Explore</a></div>`);
 }
 LS={id,i:0,pick:null,checked:false,right:0,steps:s.make()};const was=location.hash==='#lesson';location.hash='lesson';if(was)route();
}
function complete(id){if(!st.done.includes(id)){st.done.push(id);st.xp+=20;st.week.n++;const ui=units.indexOf(unitOf(id));if(stageDone(ui)&&!st.stamps[ui])st.stamps[ui]=isoToday;save()}}

/* ---------- lesson ---------- */
let LS=null;
function renderLesson(){
 if(!LS){location.hash='path';return}
 document.body.classList.add('lesson-mode');
 const steps=LS.steps;if(LS.i>=steps.length)return renderDone();
 const s=steps[LS.i];let body,foot;
 if(s.k==='card'){
  body=`<p class="eyebrow">${esc(s.tag)}</p><h1>${esc(s.h)}</h1><p class="lead">${s.b}</p>${s.items?`<ul class="items">${s.items.map(x=>`<li>${esc(x.h)}<span>${esc(x.s)}</span></li>`).join('')}</ul>`:''}`;
  foot=`<div class="ffoot"><span class="hint"><span class="keycap">Enter</span> to continue</span><button class="btn" id="cont">Continue</button></div>`;
 }else{
  const qn=steps.slice(0,LS.i+1).filter(x=>x.k==='quiz').length;
  body=quizBody(s,LS,`Question ${qn}`);foot=quizFoot(s,LS);
 }
 const fresh=LS.shown!==LS.i;LS.shown=LS.i;
 view.innerHTML=`<div class="flow"><div class="fhead"><button class="iconbtn" id="quit" aria-label="Close lesson">${ic.close}</button><div class="bar"><i style="width:${LS.i/steps.length*100}%"></i></div><span class="num">${LS.i+1} / ${steps.length}</span></div><div class="fbody${fresh?' enter':''}">${body}</div>${foot}</div>`;
 $('#quit').onclick=()=>{LS=null;location.hash='path'};
 view.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{LS.pick=+b.dataset.j;renderLesson()});
 const c=$('#chk');if(c)c.onclick=()=>{LS.checked=true;const ok=LS.pick===s.a;if(ok)LS.right++;tone(ok?'ok':'bad');renderLesson()};
 const n=$('#cont');if(n)n.onclick=()=>{LS.i++;LS.pick=null;LS.checked=false;renderLesson()};
}
function renderDone(){
 const first=!st.done.includes(LS.id),ui=units.indexOf(unitOf(LS.id)),had=!!st.stamps[ui];complete(LS.id);const fresh=!had&&st.stamps[ui];
 const q=LS.steps.filter(s=>s.k==='quiz').length;
 view.innerHTML=`<div class="flow"><div class="fhead"></div><div class="fbody donescr enter">${fresh?`${stamp(ui,fmt(st.stamps[ui]))}<p class="eyebrow">Stage ${ui+1} of 8 complete</p><h1>${units[ui].t} is stamped</h1>`:`<span class="check">${ic.check}</span><p class="eyebrow">Step complete</p><h1>${esc(titleOf(LS.id))}</h1>`}
 <div class="stats"><div><small>XP</small><strong>+${first?20:0}</strong></div><div><small>Quiz</small><strong>${LS.right}/${q}</strong></div><div><small>This week</small><strong>${st.week.n}/${goal()}</strong></div></div>
 <p class="t3" style="font-size:14px"><span class="num">${st.done.length}</span> of ${allSteps.length} steps done</p></div>
 <div class="ffoot"><button class="btn" id="cont">Continue</button></div></div>`;
 tone('win');
 $('#cont').onclick=()=>{LS=null;location.hash='path';if(st.week.n===goal())setTimeout(()=>toast('Weekly goal reached'),300)};
}

/* ---------- explore ---------- */
let ex={tab:'u',q:'',region:null,f:new Set(),n:24};
const TAB={u:'Universities',s:'Scholarships',o:'Opportunities',src:'Sources'};
const FIL={
 u:[['Full ride',fullRide],['Need-blind',needBlind],['Test-optional',testOpt],['HSC accepted',hscYes],['Deadline ahead',isOpen],['Saved',u=>st.saved.includes(u.id)]],
 s:[['Full',full],['Open to Bangladeshis',bdOK],['Still open',isOpen],['Need-based',s=>/need/i.test(s.type||'')],['Merit',s=>/merit/i.test(s.type||'')]],
 o:[['Fellowship',o=>/fellow/i.test(o.type||'')],['Grant',o=>/grant/i.test(o.type||'')],['Summer',o=>/summer/i.test(o.type||'')],['Incubator',o=>/incubat/i.test(o.type||'')],['Leadership',o=>/leader/i.test(o.type||'')],['Open to outsiders',o=>/external/i.test(o.who||'')]],
 src:[]
};
const hay={u:u=>[u.name,u.city,u.country,u.subject,u.namedScholarship,u.region].join(' '),s:s=>[s.name,s.university,s.provider,s.country,s.region].join(' '),o:o=>[o.name,o.university,o.type,o.region].join(' '),src:x=>[x.name,x.note,x.region].join(' ')};
function rows(){const src={u:D.u,s:D.s,o:D.o,src:D.src}[ex.tab];const q=ex.q.toLowerCase().trim();const reg=ex.region;
 const fs=FIL[ex.tab].filter(f=>ex.f.has(f[0]));
 return src.filter(x=>(!reg||(reg==='mine'?mine(x):x.region===reg))&&(!q||hay[ex.tab](x).toLowerCase().includes(q))&&fs.every(f=>f[1](x)))}
function heart(id){const on=st.saved.includes(id);return `<button class="iconbtn ${on?'on':''}" data-heart="${id}" aria-label="${on?'Remove from':'Save to'} shortlist" aria-pressed="${on}">${ic.saved}</button>`}
function itemHTML(x){
 const dd=x=>{const d=daysTo(x.deadlineDate);return d==null?`<span>${esc(cut(x.deadline,36))||'No date listed'}</span>`:d<0?`<span>${esc(fmt(x.deadlineDate))}</span><span>Passed</span>`:`<span>${esc(fmt(x.deadlineDate))}</span><b class="${d<=21?'soon':''}">${d} days</b>`};
 const head=(k,extra)=>`<div class="top2"><span class="k">${esc(x.region)} · ${esc(k)}</span>${extra||''}</div>`;
 if(ex.tab==='u')return `<div class="item" data-open="u" data-i="${esc(x.id)}" role="button" tabindex="0">${head(x.kind==='university'?'University':cap1(x.kind),heart(x.id))}<div><h3>${esc(x.name)}</h3><p class="meta">${esc(x.city)}</p></div>
  <div class="tagrow">${fullRide(x)?'<span class="t ok">Full ride route</span>':/^partial/i.test(x.fullRide||'')?'<span class="t">Partial aid</span>':''}${needBlind(x)?'<span class="t">Need-blind</span>':''}${testOpt(x)?'<span class="t">Test-optional</span>':''}${hscYes(x)?'<span class="t">HSC accepted</span>':''}</div>
  <p class="v">${esc(cut(x.cost,110))}</p><div class="row">${dd(x)}</div></div>`;
 if(ex.tab==='s')return `<div class="item" data-open="s" data-i="${D.s.indexOf(x)}" role="button" tabindex="0">${head('Scholarship')}<div><h3>${esc(x.name)}</h3><p class="meta">${esc(x.university||x.provider||'')}</p></div>
  <div class="tagrow">${full(x)?'<span class="t ok">Full</span>':'<span class="t">Partial</span>'}${x.type?`<span class="t">${esc(cut(x.type,22))}</span>`:''}${bdOK(x)?'<span class="t">Open to Bangladeshis</span>':/^no/i.test(x.bdEligible||'')?'<span class="t no">Not open to Bangladeshis</span>':''}</div>
  <p class="v">${esc(cut(x.value,120))}</p><div class="row">${dd(x)}</div></div>`;
 if(ex.tab==='o')return `<div class="item" data-open="o" data-i="${D.o.indexOf(x)}" role="button" tabindex="0">${head(cut(x.type||'Programme',24))}<div><h3>${esc(x.name)}</h3><p class="meta">${esc(x.university||'')}</p></div>
  ${/external/i.test(x.who||'')?'<div class="tagrow"><span class="t">Open to outsiders</span></div>':''}<p class="v">${esc(cut(x.funding,110))}</p><div class="row">${dd(x)}</div></div>`;
 return `<div class="item" style="cursor:default">${head('Source')}<h3>${esc(x.name)}</h3><p class="v">${esc(cut(x.note,160))}</p>${isUrl(x.url)?`<div class="links" style="margin-top:auto"><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">Open source ${ic.out}</a></div>`:''}</div>`;
}
function renderExplore(){
 if(ex.region===null)ex.region=st.profile&&st.profile.regions.length?'mine':'';
 view.innerHTML=topHTML()+`<div class="ph"><h1>Explore</h1><p>${D.u.length} universities, ${D.s.length} scholarships, ${D.o.length} programmes and ${D.src.length} sources across 10 regions. Open any card for every detail and its official links.</p></div>
 <div class="seg" role="tablist">${Object.entries(TAB).map(([k,v])=>`<button role="tab" aria-selected="${ex.tab===k}" class="${ex.tab===k?'on':''}" data-tab="${k}">${v}</button>`).join('')}</div>
 <div class="searchbox">${ic.explore}<input class="search" id="q" placeholder="Search" value="${esc(ex.q)}" aria-label="Search by name, university or city"></div>
 <div class="filters"><select class="chip" id="reg" aria-label="Region"><option value="">All regions</option>${st.profile&&st.profile.regions.length?`<option value="mine">My countries</option>`:''}${REG.map(r=>`<option value="${r[0]}">${r[0]}</option>`).join('')}</select>
 ${FIL[ex.tab].map(f=>`<button class="chip ${ex.f.has(f[0])?'on':''}" data-f="${esc(f[0])}" aria-pressed="${ex.f.has(f[0])}">${esc(f[0])}</button>`).join('')}</div>
 <p class="count" id="cnt"></p><div class="grid" id="list"></div><div class="more" id="more"></div>`;
 $('#reg').value=ex.region;
 const draw=()=>{const r=rows();$('#cnt').textContent=`${r.length} ${r.length===1?TAB[ex.tab].toLowerCase().replace(/ies$/,'y').replace(/s$/,''):TAB[ex.tab].toLowerCase()}`;
  $('#list').innerHTML=r.length?r.slice(0,ex.n).map(itemHTML).join(''):'<p class="t2">No matches. Try fewer filters.</p>';
  $('#more').innerHTML=r.length>ex.n?`<button class="btn ghost" id="mo">Show ${Math.min(48,r.length-ex.n)} more</button>`:'';
  const m=$('#mo');if(m)m.onclick=()=>{ex.n+=48;draw()}};
 draw();
 $('#q').oninput=e=>{ex.q=e.target.value;ex.n=24;draw()};
 $('#reg').onchange=e=>{ex.region=e.target.value;ex.n=24;draw()};
 view.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{ex.tab=b.dataset.tab;ex.f=new Set();ex.n=24;renderExplore()});
 view.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{const f=b.dataset.f;ex.f.has(f)?ex.f.delete(f):ex.f.add(f);b.classList.toggle('on');b.setAttribute('aria-pressed',ex.f.has(f));ex.n=24;draw()});
}
const U_F=[['country','Country'],['city','City'],['subjectCat','Subject area'],['type','Type'],['subject','Programme researched'],['cost','Cost per year'],['netCost','Family cost after aid'],['aid','Aid policy'],['fullRide','Full ride'],['namedScholarship','Main scholarship'],['allScholarships','All named scholarships'],['extraScholarships','Extra scholarships'],['scholarshipTypes','Scholarship types'],['avgAid','Aid to internationals'],['renewable','Aid renewable'],['aidForm','Aid form'],['deadline','Application deadline'],['aidDeadline','Aid deadline'],['early','Early options'],['platform','Application platform'],['fee','Application fee'],['hsc','HSC accepted'],['sat','SAT'],['testPolicy','Test policy'],['ielts','IELTS'],['english','Other English tests'],['essays','Essays and recommendations'],['interview','Interview'],['intlPct','International students'],['stem','STEM designated'],['fellowships','Fellowships'],['grants','Student grants'],['summer','Summer programmes'],['leadership','Leadership programmes'],['shortCourses','Short courses'],['entrepreneurship','Entrepreneurship centre'],['incubators','Incubators'],['contact','Admissions contact'],['notes','Notes and red flags'],['checked','Last checked']];
const U_L=[['admissions','Admissions'],['aidPage','Financial aid'],['intlPage','International students'],['npc','Net price calculator'],['subjectPage','Programme page'],['source','Verified source'],['oppSource','Opportunities source']];
const S_F=[['university','University'],['country','Country'],['provider','Provider'],['type','Type'],['value','Value'],['coverage','Full or partial'],['eligibility','Eligibility'],['bdEligible','Open to Bangladeshis'],['deadline','Deadline'],['separate','Separate application'],['notes','Notes'],['checked','Last checked']];
const S_L=[['link','Apply'],['source','Verified source']];
const O_F=[['university','University'],['type','Type'],['who','Who can join'],['funding','Funding or cost'],['deadline','Deadline'],['notes','Notes'],['checked','Last checked']];
const O_L=[['link','Official page'],['source','Verified source']];
let MORE=null;
const loadMore=()=>MORE||(MORE=fetch(document.querySelector('meta[name="bj-more"]').content).then(r=>{if(!r.ok)throw new Error('details '+r.status);return r.json()}).then(m=>{['u','s','o'].forEach(k=>m[k].forEach((x,i)=>D[k][i]&&Object.assign(D[k][i],x)))}).catch(e=>{MORE=null;throw e}));
function detail(kind,key){
 if(MORE&&MORE.done)return detailNow(kind,key);
 openModal(`<div class="hd"><p class="t2">Loading details</p><button class="iconbtn" data-close aria-label="Close">${ic.close}</button></div>`);
 loadMore().then(()=>{MORE.done=true;if(!$('#modal').hidden)detailNow(kind,key)}).catch(e=>openModal(`<div class="hd"><div><h2>Could not load the details</h2><p class="t2" style="margin-top:8px">${esc(e.message)}. Check your connection and try again.</p></div><button class="iconbtn" data-close aria-label="Close">${ic.close}</button></div>`));
}
function detailNow(kind,key){
 const x=kind==='u'?D.u.find(u=>u.id===key):kind==='s'?D.s[+key]:D.o[+key];if(!x)return;
 const [F,Lk]=kind==='u'?[U_F,U_L]:kind==='s'?[S_F,S_L]:[O_F,O_L];
 const d=daysTo(x.deadlineDate);
 const seen=new Set(),links=[];Lk.forEach(([k,l])=>{const us=urlsIn(x[k]).filter(u=>!seen.has(u));us.forEach((u,j)=>{seen.add(u);links.push([u,us.length>1?l+' '+(j+1):l])})});
 const textOnly=Lk.filter(([k])=>x[k]&&!urlsIn(x[k]).length);
 openModal(`<div class="hd"><div><p class="eyebrow">${{u:'University',s:'Scholarship',o:'Programme'}[kind]} · ${esc(x.region)}</p><h2>${esc(x.name)}</h2>${x.deadlineDate?`<p class="mono" style="margin-top:8px;font-size:14px;${d!=null&&d>=0&&d<=21?'color:var(--neg)':'color:var(--t2)'}">${esc(fmt(x.deadlineDate))} · ${dayTxt(d)}</p>`:''}</div><div style="display:flex;gap:8px">${kind==='u'?heart(x.id):''}<button class="iconbtn" data-close aria-label="Close">${ic.close}</button></div></div>
 ${links.length?`<div class="links">${links.map(([u,l])=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(l)} ${ic.out}</a>`).join('')}</div>`:''}
 <dl class="kv">${[...F,...textOnly].filter(([k])=>x[k]).map(([k,l])=>`<dt>${l}</dt><dd>${esc(x[k])}</dd>`).join('')}</dl>
 ${kind==='u'?relatedHTML(x):''}<p class="note">From the founder's research sheet. Always confirm on the official page.</p>`);
}
function relatedHTML(u){const s=D.s.map((x,i)=>[x,i]).filter(([x])=>x.university===u.name);const o=D.o.map((x,i)=>[x,i]).filter(([x])=>x.university===u.name);
 if(!s.length&&!o.length)return'';return `<h3 style="margin:24px 0 10px">Scholarships and programmes here <span class="t3 num" style="font-weight:400">${s.length+o.length}</span></h3><div class="links">${s.map(([x,i])=>`<a href="#" data-open="s" data-i="${i}">${esc(cut(x.name,50))}</a>`).join('')}${o.map(([x,i])=>`<a href="#" data-open="o" data-i="${i}">${esc(cut(x.name,50))}</a>`).join('')}</div>`}

/* ---------- deadlines ---------- */
let dl={scope:'mine',kinds:new Set(['Apply','Aid','Scholarship','Opportunity'])};
function renderDeadlines(){
 const sv=savedIds();
 const list=DL.filter(x=>x.days>=0&&dl.kinds.has(x.t)&&(dl.scope==='all'||(dl.scope==='saved'?x.ref[0]==='u'&&sv.has(x.ref[1]):mine({region:x.region}))));
 const groups=[];list.slice(0,120).forEach(x=>{const mm=parse(x.d).toLocaleDateString('en-GB',{month:'long',year:'numeric'});const g=groups[groups.length-1];if(g&&g.m===mm)g.r.push(x);else groups.push({m:mm,r:[x]})});
 view.innerHTML=topHTML()+`<div class="ph"><h1>Deadlines</h1><p>Counted from today. Red means three weeks or less.</p></div>
 <div class="seg">${[['mine','My countries'],['saved',`Saved · ${st.saved.length}`],['all','All regions']].map(([k,v])=>`<button class="${dl.scope===k?'on':''}" data-sc="${k}">${v}</button>`).join('')}</div>
 <div class="filters" style="margin-top:0">${['Apply','Aid','Scholarship','Opportunity'].map(k=>`<button class="chip ${dl.kinds.has(k)?'on':''}" data-k="${k}" aria-pressed="${dl.kinds.has(k)}">${kindName[k]}</button>`).join('')}</div>
 <p class="count">${list.length} upcoming${list.length>120?' · showing the next 120':''}</p>
 ${groups.map(g=>`<p class="month">${g.m}</p><div class="list">${g.r.map(lrow).join('')}</div>`).join('')||'<p class="t2">Nothing here yet. Save universities in Explore to fill this list.</p>'}`;
 view.querySelectorAll('[data-sc]').forEach(b=>b.onclick=()=>{dl.scope=b.dataset.sc;renderDeadlines()});
 view.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;dl.kinds.has(k)?dl.kinds.delete(k):dl.kinds.add(k);renderDeadlines()});
}

/* ---------- saved ---------- */
function renderSaved(){
 const us=st.saved.map(id=>D.u.find(u=>u.id===id)).filter(Boolean);
 view.innerHTML=topHTML()+`<div class="ph"><h1>Saved</h1><p>${us.length?`${us.length} ${us.length===1?'university':'universities'} on your shortlist. Their deadlines appear in Deadlines and in the sidebar.`:'Save universities from Explore with the bookmark button.'}</p></div>
 <div class="grid">${us.map(u=>{const p=ex.tab;ex.tab='u';const h=itemHTML(u);ex.tab=p;return h}).join('')}</div>${us.length?'':'<div style="margin-top:8px"><a class="btn" href="#explore">Explore universities</a></div>'}`;
}

/* ---------- router ---------- */
function route(){
 const h=location.hash.slice(1);
 document.body.classList.remove('lesson-mode');closeModal();
 if(!D.u.length)return;
 if(!st.profile&&h!=='explore')return renderStart();
 if(!st.profile)st.profile={regions:[],now:null,want:null,goal:3};
 const v=['explore','deadlines','saved','lesson'].includes(h)?h:'path';
 document.querySelectorAll('[data-v]').forEach(a=>a.classList.toggle('on',a.dataset.v===v));
 window.scrollTo(0,0);
 ({path:renderPath,explore:renderExplore,deadlines:renderDeadlines,saved:renderSaved,lesson:renderLesson})[v]();
 $('#rail').innerHTML=statsHTML();
}
document.addEventListener('click',e=>{
 const hb=e.target.closest('[data-heart]');
 if(hb){e.stopPropagation();const id=hb.dataset.heart;st.saved=st.saved.includes(id)?st.saved.filter(x=>x!==id):[...st.saved,id];save();
  const on=st.saved.includes(id);document.querySelectorAll(`[data-heart="${id}"]`).forEach(b=>{b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',(on?'Remove from':'Save to')+' shortlist')});
  toast(on?`Saved · ${st.saved.length} on your shortlist`:'Removed from shortlist');tone(on?'ok':'');$('#rail').innerHTML=statsHTML();
  if(on&&st.saved.length===5&&!st.done.includes('save5'))setTimeout(()=>toast('5 saved. The shortlist task on your path is ready'),1600);return}
 const op=e.target.closest('[data-open]');if(op){e.preventDefault();return detail(op.dataset.open,op.dataset.i)}
 const g=e.target.closest('[data-go]');if(g){closeModal();openStep(g.dataset.go)}
});
document.addEventListener('keydown',e=>{
 if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('.item[data-open]')){e.preventDefault();detail(e.target.dataset.open,e.target.dataset.i);return}
 if(!document.body.classList.contains('lesson-mode')||!$('#modal').hidden||e.metaKey||e.ctrlKey||e.altKey)return;
 if(/^[1-9]$/.test(e.key)){const o=view.querySelectorAll('.opt:not([disabled])')[+e.key-1];if(o){e.preventDefault();o.click()}return}
 if(e.key==='Enter'&&!e.target.closest?.('button,a,input,select')){const b=$('#cont')||$('#chk')||$('#next');if(b&&!b.disabled){e.preventDefault();b.click()}}
});
$('#reset').onclick=()=>{st={profile:null,done:[],xp:0,saved:[],stamps:{},week:{id:weekId,n:0},sound:st.sound};save();ob={step:-1,regions:[],now:null,want:null,goal:null,place:null};location.hash='';route()};
addEventListener('hashchange',route);


/* ---------- load data ---------- */
(async()=>{
 try{
  const r=await fetch(document.querySelector('meta[name="bj-data"]').content);
  if(!r.ok)throw new Error('data '+r.status);
  const d=await r.json();Object.assign(D,{u:d.u,s:d.s,o:d.o,src:d.src});
  const ids=new Set(D.u.map(u=>u.id));st.saved=st.saved.filter(id=>ids.has(id));
  units.forEach((u,ui)=>{if(stageDone(ui)&&!st.stamps[ui])st.stamps[ui]=isoToday});save();
  DL=allDeadlines();route();
  (window.requestIdleCallback||setTimeout)(()=>loadMore().then(()=>{MORE.done=true}).catch(()=>{}),{timeout:4000});
 }catch(err){view.innerHTML=`<div style="padding:40px"><h2>Could not load the data</h2><p class="t2" style="margin-top:10px">${esc(err.message)}. Check your connection and reload.</p></div>`}
})();
}
