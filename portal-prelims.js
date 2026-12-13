/* Arka portal · ABHYUDAYA Prelims Crucible 2027
   Today · Schedule · Tests (online exam) · Reports · Daily report · Ranking, and a mentor view.
   Load AFTER portal-multibatch.js:  <script src="portal-prelims.js"></script> */
(function(){
var PL={},C={days:null,byD:{},tests:{},hist:{},daily:{},lb:{}},X=null;
var CL={ok:"#1e8449",bad:"#D91E2E",skip:"#b9a98a",navy:"#082F6B",teal:"#0E7C7B",gold:"#E3A008",ink:"#1d140a",mu:"#6b5a40"};
var KIND={daily:"Daily GS MCQs",ca:"Current affairs",csat_daily:"Daily CSAT",sectional:"Sectional",flt:"Full-length",pyq:"PYQ paper",practice:"Practice"};
function ist(){return new Date(Date.now()+330*6e4)}
function todayI(){return ist().toISOString().slice(0,10)}
function addD(iso,n){var d=new Date(iso+"T00:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function dLong(iso){var d=new Date(iso+"T00:00:00");return d.toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"})}
function dShort(iso){var d=new Date(iso+"T00:00:00");return d.toLocaleDateString("en-IN",{day:"numeric",month:"short"})}
function tShort(ts){return new Date(ts).toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit"})}
function pct(a,b){return b?Math.round(a/b*1000)/10:0}
function num(x){x=Number(x);return Math.round(x*100)/100}
function rpc(n,a){return db.rpc(n,a||{}).then(function(r){if(r.error)throw r.error;return r.data})}
function sr(el){setTimeout(function(){(el||document).querySelectorAll(".pl-scroll").forEach(function(e){if(e.querySelector(".pl-line"))e.scrollLeft=e.scrollWidth})},0)}
function nl(t){return esc(t||"").replace(/\n/g,"<br>")}
var START="2027-01-05",EXAM="2027-05-23";

function loadDays(){if(C.days)return Promise.resolve(C.days);return db.from("pl_days").select("*").order("d").then(function(r){if(r.error)throw r.error;C.days=r.data||[];if(C.days.length){START=C.days[0].d;EXAM=C.days[C.days.length-1].d}C.byD={};C.days.forEach(function(x){C.byD[x.d]=x});return C.days})}
function dayNo(iso){if(!C.days)return 0;var n=0;for(var i=0;i<C.days.length;i++){if(C.days[i].d>iso)break;n++}return n}

/* ---------------- small charts (inline SVG) ---------------- */
function donut(parts,label){var tot=parts.reduce(function(s,p){return s+p[1]},0)||1,a=-Math.PI/2,R=64,r=40,cx=80,cy=80,g='<svg viewBox="0 0 160 160" class="pl-donut" role="img" aria-label="'+esc(label)+'">';
parts.forEach(function(p){if(!p[1])return;var f=p[1]/tot,b=a+f*2*Math.PI;if(f>=0.9999){g+='<circle cx="80" cy="80" r="52" fill="none" stroke="'+p[2]+'" stroke-width="24"/>';a=b;return}
var L=f>0.5?1:0,x1=cx+R*Math.cos(a),y1=cy+R*Math.sin(a),x2=cx+R*Math.cos(b),y2=cy+R*Math.sin(b),x3=cx+r*Math.cos(b),y3=cy+r*Math.sin(b),x4=cx+r*Math.cos(a),y4=cy+r*Math.sin(a);
g+='<path d="M'+x1+' '+y1+'A'+R+' '+R+' 0 '+L+' 1 '+x2+' '+y2+'L'+x3+' '+y3+'A'+r+' '+r+' 0 '+L+' 0 '+x4+' '+y4+'Z" fill="'+p[2]+'" stroke="#fff" stroke-width="2"><title>'+esc(p[0]+": "+p[1])+'</title></path>';a=b});
return g+'<text x="80" y="80" text-anchor="middle" class="pl-dn">'+esc(label)+'</text><text x="80" y="98" text-anchor="middle" class="pl-ds">accuracy</text></svg>'}
function legendRow(parts){return'<div class="pl-leg">'+parts.map(function(p){return'<span><i style="background:'+p[2]+'"></i>'+esc(p[0])+' <b>'+p[1]+'</b></span>'}).join("")+'</div>'}
function lineChart(pts,opt){opt=opt||{};if(!pts.length)return'<p class="pl-empty">'+(opt.empty||"No data yet.")+'</p>';
var n=pts.length,W=Math.max(640,n*58),H=250,L=40,R=24,T=18,B=54,iw=W-L-R,ih=H-T-B,max=opt.max||100;
function x(i){return L+(n===1?iw/2:i*iw/(n-1))}function y(v){return T+ih-Math.max(0,Math.min(max,v))/max*ih}
var g='<svg viewBox="0 0 '+W+' '+H+'" class="pl-line" role="img" aria-label="'+esc(opt.label||"Trend")+'">';
[0,.25,.5,.75,1].forEach(function(f){var v=max*f;g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="'+(f?"#efe4cf":"#c9b897")+'"/><text x="'+(L-7)+'" y="'+(y(v)+4)+'" text-anchor="end" class="pl-t">'+Math.round(v)+(opt.unit||"")+'</text>'});
if(opt.target!=null)g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(opt.target)+'" y2="'+y(opt.target)+'" stroke="'+CL.gold+'" stroke-dasharray="6 4"/><text x="'+(W-R)+'" y="'+(y(opt.target)-5)+'" text-anchor="end" class="pl-t" style="fill:#9a6b00">target '+opt.target+(opt.unit||"")+'</text>';
if(pts.some(function(p){return p.b!=null}))g+='<polyline fill="none" stroke="'+CL.teal+'" stroke-width="2" stroke-dasharray="5 5" points="'+pts.map(function(p,i){return p.b==null?"":x(i)+","+y(p.b)}).filter(Boolean).join(" ")+'"/>';
g+='<polyline fill="none" stroke="'+CL.navy+'" stroke-width="2.6" stroke-linejoin="round" points="'+pts.map(function(p,i){return x(i)+","+y(p.v)}).join(" ")+'"/>';
pts.forEach(function(p,i){g+='<circle cx="'+x(i)+'" cy="'+y(p.v)+'" r="'+(p.hi?7:5)+'" fill="'+(p.hi?CL.gold:CL.bad)+'" stroke="#fff" stroke-width="2"><title>'+esc(p.t||p.l)+': '+p.v+(opt.unit||"")+'</title></circle><text x="'+x(i)+'" y="'+(y(p.v)-11)+'" text-anchor="middle" class="pl-v">'+Math.round(p.v)+'</text>'
+'<text x="'+x(i)+'" y="'+(H-B+18)+'" text-anchor="middle" class="pl-t">'+esc(p.l)+'</text>'+(p.l2?'<text x="'+x(i)+'" y="'+(H-B+32)+'" text-anchor="middle" class="pl-t" style="font-size:10px">'+esc(p.l2)+'</text>':'')});
return'<div class="pl-scroll">'+g+'</svg></div>'+(opt.note?'<p class="pn-note">'+opt.note+'</p>':'')}
function stackBars(rows){/* rows: [label, ok, bad, skip] */var max=Math.max.apply(null,rows.map(function(r){return r[1]+r[2]+r[3]}).concat([1]));
return'<div class="pl-sb">'+rows.map(function(r){var t=r[1]+r[2]+r[3],acc=r[1]+r[2]?Math.round(r[1]/(r[1]+r[2])*100):null;
return'<div class="pl-sbr"><span class="pl-sbl">'+esc(r[0])+'</span><span class="pl-sbb" style="width:'+(t/max*100)+'%">'+[[r[1],CL.ok,"right"],[r[2],CL.bad,"wrong"],[r[3],CL.skip,"skipped"]].map(function(s){return s[0]?'<i style="flex:'+s[0]+';background:'+s[1]+'" title="'+s[0]+' '+s[2]+'">'+s[0]+'</i>':''}).join("")+'</span><span class="pl-sba">'+(acc==null?"–":acc+"%")+'</span></div>'}).join("")+'</div>'}

/* ---------------- shell ---------------- */
function hero(bid,extra){var b=BATCHES[bid]||{},t=todayI(),pre=t<START,dn=dayNo(t),dp=Math.round((new Date(EXAM)-new Date(t))/864e5);
return'<div class="mb-hero slim"><div class="mb-band"></div><div class="mb-in">'+FISH+'<h1>'+esc(b.name||"Abhyudaya")+'</h1><p class="sub">'+(/abhyudaya/i.test(b.name||"")?"Prelims Crucible 2027":"Abhyudaya · Prelims Crucible 2027")+(MT?' · Mentor: <b>'+esc(MT.full_name)+'</b>'+(MT.phone?' ('+esc(MT.phone)+')':''):'')+'</p>'
+'<div class="stats"><div><b>'+(pre?"—":"Day "+Math.min(dn,139))+'</b><span>'+(pre?"Classes begin "+dShort(START):"of 139 in the plan")+'</span></div><div><b>'+Math.max(0,dp)+'</b><span>days to Prelims ('+dShort(EXAM)+')</span></div>'+(extra||"")+'</div></div><div class="mb-band"></div></div>'}
var TABS=[["today","Today"],["schedule","Schedule"],["tests","Tests"],["reports","My reports"],["daily","Daily report"],["rank","Ranking"]];
function tabs(bid,cur){return'<div class="tabs btabs">'+TABS.map(function(x){return'<button type="button" data-plt="'+x[0]+'" aria-pressed="'+(cur===x[0]||(cur[0]==="r"&&/^r\d/.test(cur)&&x[0]==="reports"))+'">'+x[1]+'</button>'}).join("")+'</div>'}
function wire(bid){document.querySelectorAll("[data-plt]").forEach(function(x){x.onclick=function(){go("#b-"+bid+"-"+x.dataset.plt)}});var k=$("bkH");if(k)k.onclick=function(e){e.preventDefault();go("#")};if(typeof wirePV==="function")wirePV()}
PL.render=function(bid,tab){tab=tab||"today";if(tab==="tasks")tab="today";var head=(typeof pvTabs==="function"?pvTabs():"")+'<p style="margin:0 0 10px"><a href="#" class="back" id="bkH">← All my batches</a></p>';
H(head+hero(bid,'<div><b id="plTok">…</b><span>tokens earned</span></div><div><b id="plRk">…</b><span>your rank in the class</span></div>')+tabs(bid,tab)+'<div id="plV"><div class="card">Loading…</div></div>');wire(bid);
loadDays().then(function(){fillTop(bid);if(tab==="today")return vToday(bid);if(tab==="schedule")return vSchedule(bid);if(tab==="tests")return vTests(bid);if(tab==="reports")return vReports(bid);if(tab==="daily")return vDaily(bid,null,$("plV"));if(tab==="rank")return vRank(bid);var m=tab.match(/^r(\d+)$/);if(m)return vReport(bid,+m[1],null,$("plV"))})
.catch(function(e){$("plV").innerHTML='<div class="card msg err">'+esc(e.message)+(/pl_|relation|function/.test(e.message)?' · Ask Arka Academy to finish setting up the Abhyudaya tests.':'')+'</div>'})};
function fillTop(bid){rpc("pl_leaderboard",{p_batch:+bid}).then(function(lb){C.lb[bid]=lb;var me=lb.filter(function(x){return x.me})[0];if($("plTok"))$("plTok").textContent=me?me.tokens:0;if($("plRk"))$("plRk").textContent=me?"#"+me.rank+" of "+lb.length:"–"}).catch(function(){if($("plTok"))$("plTok").textContent="–";if($("plRk"))$("plRk").textContent="–"})}
PL.card=function(bid){var b=BATCHES[bid]||{};if(!C.days)loadDays().then(function(){var e=$("plCard"+bid);if(e)e.innerHTML=cardMeta()}).catch(function(){});
return'<a class="bcard" href="#b-'+bid+'"><span class="bk">Abhyudaya · Prelims 2027</span><b>'+esc(b.name||"Prelims batch")+'</b>'+(MT?'<small>Mentor: <strong>'+esc(MT.full_name)+'</strong>'+(MT.phone?' · '+esc(MT.phone):'')+'</small>':'')
+'<span class="bmeta" id="plCard'+bid+'">'+(C.days?cardMeta():"&nbsp;")+'</span><span class="go">Open batch →</span></a>'};
function cardMeta(){var t=todayI(),pre=t<START,day=C.byD[t];return pre?"Classes begin on <b>"+esc(dLong(START))+"</b>":(day?(day.info.a_topic?"Today: "+esc(day.info.a_subj+" · "+day.info.a_topic+" | "+day.info.b_subj+" · "+day.info.b_topic):"Today: "+esc(day.info.note||day.kind)):"The plan is complete")}

/* ---------------- TODAY ---------------- */
var SLOTS=function(r){var i=r.info||{},L=[];
if(r.has_ca)L.push({k:"ca",t:r.ca_time||"8:00–9:00 AM",h:"Current affairs class + 20 questions",s:i.ca,ci:1,w:/PM/.test(r.ca_time)?"7:15–8:45 PM":"7:45–9:30 AM"});
if(r.has_csat)L.push({k:"csat",t:"10:00–11:30 AM",h:"CSAT class + 20 questions · Siddharth Sir",s:i.csat,ci:1,w:"9:45–11:45 AM"});
if(r.has_lecture)L.push({k:"lecture",t:"10:00 AM–6:00 PM",h:"Saturday live lecture and revision",s:r.kind==="saturday"?(i.note||"").replace(/^Live lecture \+ revision \(10 AM – 6 PM\): /,""):null,ci:1,w:"9:45 AM–6:15 PM"});
if(i.a_topic)L.push({k:"task_a",t:"12:00–3:00 PM",h:"Subject A · "+i.a_subj+" · "+i.a_fac,s:"<b>"+esc(i.a_topic)+"</b> — "+esc(i.a_detail),tick:1,raw:1});
if(i.b_topic)L.push({k:"task_b",t:"3:00–6:00 PM",h:"Subject B · "+i.b_subj+" · "+i.b_fac,s:"<b>"+esc(i.b_topic)+"</b> — "+esc(i.b_detail),tick:1,raw:1});
if(!i.a_topic&&r.task_a)L.push({k:"task_a",t:"Day",h:"Revision",s:r.task_a.replace(/^Revision: /,""),tick:1});
if(!i.b_topic&&r.task_b)L.push({k:"task_b",t:"Evening",h:"PYQ practice",s:r.task_b.replace(/^Solve: /,""),tick:1});
if(i.a_topic)L.push({k:"mcq",t:"6:00–7:00 PM",h:"30 MCQs on today’s topics",s:"Write the daily test below, then fill your daily log"});
if(r.has_pyq)L.push({k:"pyq",t:"8:00–10:00 PM",h:"PYQ discussion · Rishi Sir",s:i.pyq,ci:1,w:"7:45–10:15 PM"});
return L};
function vToday(bid,day){var t=day||todayI(),r=C.byD[t],v=$("plV");
if(!r){var nx=t<START?START:null;r=nx?C.byD[nx]:null;
if(!r){v.innerHTML='<div class="card mb-card"><h2>Today</h2><p class="lead">The Abhyudaya plan ran from 5 January to 23 May 2027.</p></div>';return}
v.innerHTML='<div class="card mb-card pl-pre"><h2>Classes begin on '+esc(new Date(START+"T00:00:00").toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"}))+'</h2><p class="lead">'+Math.round((new Date(START)-new Date(todayI()))/864e5)+' days to go. Here is what Day 1 looks like, so you can prepare.</p>'+dayCard(r,null,true)+'<p class="pn-note">Apply for UPSC CSE 2027 before <b>2 February 2027</b> (notification 13 January).</p></div>';return}
Promise.all([rpc("pl_my_tests",{p_batch:+bid}),rpc("pl_daily_report",{p_batch:+bid})]).then(function(x){C.tests[bid]=x[0];C.daily[bid]=x[1];var dr=x[1].filter(function(z){return z.d===t})[0]||{},log=dr.log||{};
var tt=x[0].filter(function(z){return z.test_date===t});
v.innerHTML='<div class="card mb-card"><h2>'+esc(new Date(t+"T00:00:00").toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"}))+'</h2><p class="lead">'+esc((r.info||{}).phase||"")+' · Week '+((r.info||{}).week||"")+' · Day '+dayNo(t)+' of 139</p>'
+dayCard(r,log,false,tt,bid)+'<div class="pl-today-perf">'+perfLine(dr)+'</div>'
+(r.kind!=="holiday"&&r.kind!=="exam"?'<label for="plNote" style="margin-top:14px">Daily log · what did I get wrong today? (one line)</label><span class="inl"><input id="plNote" maxlength="500" value="'+esc(log.note||"")+'" placeholder="e.g. Confused Article 32 and 226 writs"><button class="btn s" id="plNoteS">Save</button></span>':'')
+'<div id="plTM"></div></div>'+tomorrow(t);
wireDay(bid,t)}).catch(function(e){v.innerHTML='<div class="card msg err">'+esc(e.message)+'</div>'})}
function dayCard(r,log,preview,tests,bid){var i=r.info||{},h="";log=log||{};
if(r.kind==="holiday"||r.kind==="exam")return'<div class="pl-note big">'+esc(i.note)+'</div>';
if(i.note&&(r.kind==="flt"||r.kind==="sunday"||r.kind==="revision"||/Sectional/.test(i.note)))h+='<div class="pl-note">'+esc(i.note)+'</div>';
h+='<ul class="pl-tl">'+SLOTS(r).map(function(s){var done=!!log[s.k];
var act=preview?"":s.ci?(done?'<span class="chip ok">✓ Attended</span>':'<button class="btn s p" data-ci="'+s.k+'">Check in</button><small class="muted">open '+s.w+'</small>'):s.tick?'<label class="pl-tk"><input type="checkbox" data-tk="'+s.k+'"'+(done?" checked":"")+'> Studied</label>':"";
return'<li class="'+(done?"done":"")+'"><span class="pl-tm">'+esc(s.t)+'</span><span><b>'+esc(s.h)+'</b>'+(s.s?'<br><small>'+(s.raw?s.s:esc(s.s))+'</small>':'')+'</span><span class="pl-act">'+act+'</span></li>'}).join("")+'</ul>';
var lst=tests||[];if(!preview&&(i.tests||[]).length||lst.length){h+='<p class="subj">Tests today</p>';
if(lst.length)h+=lst.map(function(t){return testRow(t,bid)}).join("");
else h+=(i.tests||[]).map(function(t){return'<div class="pl-trow"><span><b>'+esc(t.code)+' · '+esc(t.paper)+'</b><br><small>'+esc(t.about)+' · '+esc(t.format)+'</small></span><span class="chip">Will open on time</span></div>'}).join("")}
return h}
function perfLine(dr){if(!dr||dr.perf==null)return'<p class="pn-note">Today’s tokens appear once your first class starts.</p>';
return'<div class="pl-perf"><div><b>'+dr.done+'/'+dr.expected+'</b><span>checklist done</span></div><div><b>'+(dr.n_tests?Math.round(dr.test_pct)+"%":"—")+'</b><span>today’s test score</span></div><div><b>'+Math.round(dr.perf)+'%</b><span>performance so far</span></div><div><b>'+tokensHtml(dr.tokens)+'</b><span>tokens today</span></div></div>'}
function tokensHtml(n){n=n||0;var s="";for(var i=0;i<4;i++)s+='<i class="tok'+(i<n?" on":"")+'"></i>';return'<span class="toks" title="'+n+' of 4">'+s+'</span>'}
function tomorrow(t){var n=addD(t,1),r=C.byD[n];if(!r)return"";var i=r.info||{};
return'<div class="card mb-card"><h2>Tomorrow · '+esc(dLong(n))+'</h2><p class="lead">'+(r.kind==="holiday"||r.kind==="exam"?esc(i.note):i.a_topic?'<b>'+esc(i.a_subj)+'</b>: '+esc(i.a_topic)+' · <b>'+esc(i.b_subj)+'</b>: '+esc(i.b_topic):esc(i.note||""))+((i.tests||[]).length?' · Tests: '+i.tests.map(function(x){return esc(x.code+" "+x.paper)}).join(", "):'')+'</p></div>'}
function wireDay(bid,t){document.querySelectorAll("[data-ci]").forEach(function(b){b.onclick=function(){b.disabled=true;rpc("pl_checkin",{p_kind:b.dataset.ci}).then(function(){vToday(bid);fillTop(bid)}).catch(function(e){b.disabled=false;msg("plTM",e.message)})}});
document.querySelectorAll("[data-tk]").forEach(function(c){c.onchange=function(){rpc("pl_tick",{p_day:t,p_item:c.dataset.tk,p_value:c.checked}).then(function(){vToday(bid);fillTop(bid)}).catch(function(e){c.checked=!c.checked;msg("plTM",e.message)})}});
if($("plNoteS"))$("plNoteS").onclick=function(){var b=this;b.disabled=true;rpc("pl_tick",{p_day:t,p_item:"note",p_value:null,p_note:$("plNote").value.trim()}).then(function(){b.textContent="Saved ✓";b.disabled=false}).catch(function(e){b.disabled=false;msg("plTM",e.message)})};
wireTests(bid)}

/* ---------------- SCHEDULE ---------------- */
function vSchedule(bid){var t=todayI(),wk={},order=[];C.days.forEach(function(r){var w=(r.info||{}).week||0;if(!wk[w]){wk[w]=[];order.push(w)}wk[w].push(r)});
var teach=C.days.filter(function(r){return r.kind==="teach"}),past=teach.filter(function(r){return r.d<=t}).length,cur=(C.byD[t]||{}).info;cur=cur?cur.week:(t<START?1:order[order.length-1]);
var h='<div class="card mb-card"><h2>The Abhyudaya plan, day by day</h2><p class="lead">5 January – 23 May 2027 · every syllabus topic on a fixed day, then five revisions and 15 full-length test days.</p>'
+'<div class="pl-prog"><div class="bar"><i style="width:'+pct(past,teach.length)+'%"></i></div><small>Syllabus: <b>'+past+' of '+teach.length+'</b> teaching days done ('+Math.round(pct(past,teach.length))+'%)</small></div>'
+'<div class="tabs" id="plSF"><button type="button" data-sf="all" aria-pressed="true">Whole plan</button><button type="button" data-sf="tests" aria-pressed="false">Tests only</button></div><div id="plSL">';
order.forEach(function(w){var rs=wk[w],a=rs[0].d,b=rs[rs.length-1].d,open=w===cur;
h+='<details class="pl-wk"'+(open?" open":"")+'><summary><b>Week '+w+'</b> · '+esc(dShort(a))+' – '+esc(dShort(b))+' <small>'+esc((rs[0].info||{}).phase||"")+'</small></summary>'+rs.map(function(r){var i=r.info||{},cls=r.d<t?"past":r.d===t?"now":"";
var body=r.kind==="teach"?'<span><b>'+esc(i.a_subj)+'</b> · '+esc(i.a_topic)+'<br><b>'+esc(i.b_subj)+'</b> · '+esc(i.b_topic)+'</span>':'<span>'+esc(i.note||r.kind)+(r.task_b?'<br><small>'+esc(r.task_b.replace(/^Solve: /,"PYQ: "))+'</small>':'')+'</span>';
return'<div class="pl-day '+cls+' k-'+r.kind+'" data-has-test="'+((i.tests||[]).length?1:0)+'"><span class="pl-dd">'+esc(dLong(r.d))+(r.d===t?' <em>today</em>':'')+'</span>'+body+'<span>'+(i.tests||[]).map(function(x){return'<span class="chip '+(/FLT/.test(x.code)?"w":"n")+'">'+esc(x.code+" "+x.paper)+'</span>'}).join(" ")+'</span></div>'}).join("")+'</details>'});
$("plV").innerHTML=h+'</div></div>';
$("plSF").onclick=function(e){var b=e.target.closest("[data-sf]");if(!b)return;[].forEach.call(this.children,function(x){x.setAttribute("aria-pressed",x===b)});var only=b.dataset.sf==="tests";
document.querySelectorAll(".pl-day").forEach(function(d){d.hidden=only&&d.dataset.hasTest!=="1"});document.querySelectorAll(".pl-wk").forEach(function(w){if(only)w.open=!!w.querySelector('.pl-day[data-has-test="1"]')})}}

/* ---------------- TESTS ---------------- */
function testRow(t,bid){var now=Date.now(),op=new Date(t.opens_at).getTime(),act,st;
if(t.submitted_at){st='<span class="chip ok">'+num(t.score)+' / '+num(t.max_score)+'</span>';act='<button class="btn s p" data-rep="'+t.id+'">Report</button>'}
else if(now<op){st='<span class="chip">Opens '+esc(dShort(t.test_date))+', '+tShort(t.opens_at)+'</span>';act=''}
else if(t.started_at){st='<span class="chip w">In progress</span>';act='<button class="btn s p" data-go="'+t.id+'">Resume</button>'}
else{var late=now>op+48*36e5;st='<span class="chip '+(late?"bad-chip":"n")+'">'+(late?"Missed · write it now":"Open now")+'</span>';act='<button class="btn s p" data-go="'+t.id+'">Start test</button>'}
return'<div class="pl-trow"><span><b>'+esc(t.code)+'</b> · '+esc(t.paper)+' · '+esc(KIND[t.kind]||t.kind)+'<br><small>'+esc(t.title)+' · '+t.n_q+' Qs · '+t.duration_min+' min · +'+num(t.marks_correct)+' / −'+num(t.marks_wrong)+'</small></span><span class="pl-act">'+st+act+'</span></div>'}
function wireTests(bid){document.querySelectorAll("[data-go]").forEach(function(b){b.onclick=function(){exam(bid,+b.dataset.go)}});document.querySelectorAll("[data-rep]").forEach(function(b){b.onclick=function(){go("#b-"+bid+"-r"+b.dataset.rep)}})}
var TF="all";
function vTests(bid){rpc("pl_my_tests",{p_batch:+bid}).then(function(ts){C.tests[bid]=ts;var now=Date.now();
function f(t){return TF==="all"||(TF==="CSAT"?t.paper==="CSAT":TF==="GS"?t.paper==="GS":t.kind===TF)}
var L=ts.filter(f),open=L.filter(function(t){return!t.submitted_at&&new Date(t.opens_at)<=now}),up=L.filter(function(t){return new Date(t.opens_at)>now}),done=L.filter(function(t){return t.submitted_at}).reverse();
var h='<div class="card mb-card"><h2>Tests</h2><p class="lead">Sectional tests, daily questions and full-length GS + CSAT papers. Your report opens as soon as you submit.</p><div class="tabs" id="plTF">'+[["all","All"],["GS","GS"],["CSAT","CSAT"],["sectional","Sectional"],["flt","Full-length"],["daily","Daily"]].map(function(x){return'<button type="button" data-tf="'+x[0]+'" aria-pressed="'+(TF===x[0])+'">'+x[1]+'</button>'}).join("")+'</div>';
h+='<p class="subj">To write now ('+open.length+')</p>'+(open.length?open.map(function(t){return testRow(t,bid)}).join(""):'<p class="pl-empty">Nothing waiting. Well done.</p>');
h+='<p class="subj">Coming up ('+up.length+')</p>'+(up.length?up.slice(0,12).map(function(t){return testRow(t,bid)}).join(""):'<p class="pl-empty">New tests appear here as Arka Academy adds them.</p>');
h+='<p class="subj">Completed ('+done.length+')</p>'+(done.length?done.map(function(t){return testRow(t,bid)}).join(""):'<p class="pl-empty">Your completed tests and reports will be listed here.</p>');
$("plV").innerHTML=h+'</div>';wireTests(bid);$("plTF").onclick=function(e){var b=e.target.closest("[data-tf]");if(b){TF=b.dataset.tf;vTests(bid)}}}).catch(function(e){$("plV").innerHTML='<div class="card msg err">'+esc(e.message)+'</div>'})}

/* ---------------- EXAM SCREEN ---------------- */
function exam(bid,tid){var ov=document.createElement("div");ov.id="plx";ov.innerHTML='<div class="plx-in"><p>Opening the test…</p></div>';document.body.appendChild(ov);document.body.style.overflow="hidden";
rpc("pl_start",{p_test:tid}).then(function(d){if(d.submitted){close();return go("#b-"+bid+"-r"+tid)}
var key="plx-"+tid+"-"+ME.id,local={};try{local=JSON.parse(localStorage.getItem(key)||"{}")}catch(x){}
var R=Object.assign({},d.responses||{},local.r||{}),Q=d.questions,N=Q.length,cur=Math.min(local.c||0,N-1),hasHi=Q.some(function(q){return q.q_hi}),lang=local.l||(hasHi&&/hi/.test(navigator.language)?"hi":"en");
var skew=new Date(d.now).getTime()-Date.now(),endAt=new Date(d.started_at).getTime()+d.test.duration_min*6e4,tm=null,sv=null,dirty=false,busy=false;
X={tid:tid};
function rq(q){return R[q.id]||(R[q.id]={a:null,e:[],m:false})}
function persist(){try{localStorage.setItem(key,JSON.stringify({r:R,c:cur,l:lang}))}catch(x){}dirty=true}
function txt(q){var hi=lang==="hi"&&q.q_hi;return{q:hi?q.q_hi:(q.q_en||q.q_hi),o:hi&&q.opts_hi?q.opts_hi:(q.opts_en||q.opts_hi||[])}}
function draw(){var q=Q[cur],r=rq(q),t=txt(q),ans=Object.keys(R).filter(function(k){return R[k].a!=null}).length;
ov.innerHTML='<div class="plx-top"><div><b>'+esc(d.test.code)+'</b> · '+esc(d.test.paper)+'<br><small>'+esc(d.test.title)+'</small></div><div class="plx-timer" id="plxT">--:--</div><div class="plx-tools">'
+(hasHi?'<span class="plx-lang"><button type="button" data-lg="en" aria-pressed="'+(lang==="en")+'">English</button><button type="button" data-lg="hi" aria-pressed="'+(lang==="hi")+'">हिन्दी</button></span>':'')+'<button type="button" class="btn s p" id="plxS">Submit</button></div></div>'
+'<div class="plx-body"><div class="plx-q"><p class="plx-n">Question '+(cur+1)+' of '+N+' <small>· +'+num(d.test.marks_correct)+' / −'+num(d.test.marks_wrong)+'</small></p><div class="plx-text">'+nl(t.q)+'</div>'+(q.image_url?'<img class="plx-img" src="'+esc(q.image_url)+'" alt="Question figure">':'')
+'<div class="plx-opts">'+t.o.map(function(o,i){var el=r.e.indexOf(i)>-1,sel=r.a===i;return'<div class="plx-o'+(sel?" sel":"")+(el?" elim":"")+'"><button type="button" class="plx-ob" data-op="'+i+'"><span class="plx-l">'+"ABCD"[i]+'</span><span>'+nl(o)+'</span></button><button type="button" class="plx-x" data-el="'+i+'" title="'+(el?"Bring back this option":"Strike out (eliminate) this option")+'" aria-label="'+(el?"Restore":"Eliminate")+' option '+"ABCD"[i]+'">'+(el?"↺":"✕")+'</button></div>'}).join("")+'</div>'
+'<p class="plx-hint">Tap an option to answer. Use <b>✕</b> to strike out options you have ruled out: your report shows how well your eliminations work.</p>'
+'<div class="plx-nav"><button type="button" class="btn" id="plxP"'+(cur?"":" disabled")+'>← Previous</button><button type="button" class="btn" id="plxM">'+(r.m?"★ Marked":"☆ Mark for review")+'</button><button type="button" class="btn" id="plxC"'+(r.a==null?" disabled":"")+'>Clear answer</button><button type="button" class="btn p" id="plxN">'+(cur<N-1?"Save & next →":"Review & submit")+'</button></div></div>'
+'<div class="plx-pal"><p><b>'+ans+'</b> answered · <b>'+(N-ans)+'</b> left</p><div class="plx-grid">'+Q.map(function(z,i){var x=R[z.id]||{};return'<button type="button" data-q="'+i+'" class="'+(x.a!=null?"a ":"")+(x.m?"m ":"")+(i===cur?"c":"")+'">'+(i+1)+'</button>'}).join("")+'</div><div class="pl-leg small"><span><i style="background:#1e8449"></i>Answered</span><span><i style="background:#7b3fa1"></i>Marked</span><span><i style="background:#fff;border:1px solid #b9a98a"></i>Not answered</span></div></div></div>';
tick();
ov.querySelectorAll("[data-op]").forEach(function(b){b.onclick=function(){var i=+b.dataset.op;r.a=r.a===i?null:i;var p=r.e.indexOf(i);if(p>-1)r.e.splice(p,1);persist();draw()}});
ov.querySelectorAll("[data-el]").forEach(function(b){b.onclick=function(){var i=+b.dataset.el,p=r.e.indexOf(i);if(p>-1)r.e.splice(p,1);else{r.e.push(i);if(r.a===i)r.a=null}persist();draw()}});
ov.querySelectorAll("[data-lg]").forEach(function(b){b.onclick=function(){lang=b.dataset.lg;persist();draw()}});
ov.querySelectorAll("[data-q]").forEach(function(b){b.onclick=function(){cur=+b.dataset.q;persist();draw()}});
$("plxP").onclick=function(){cur--;persist();draw()};$("plxN").onclick=function(){if(cur<N-1){cur++;persist();draw()}else confirmSubmit()};
$("plxM").onclick=function(){r.m=!r.m;persist();draw()};$("plxC").onclick=function(){r.a=null;persist();draw()};$("plxS").onclick=confirmSubmit}
function left(){return endAt-(Date.now()+skew)}
function tick(){var ms=left(),el=$("plxT");if(!el)return;if(ms<=0){el.textContent="00:00";return submit(true)}var s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),ss=s%60;
el.textContent=(h?h+":":"")+("0"+m).slice(-2)+":"+("0"+ss).slice(-2);el.className="plx-timer"+(ms<5*6e4?" low":"")}
function confirmSubmit(){var ans=Q.filter(function(q){return R[q.id]&&R[q.id].a!=null}).length,mk=Q.filter(function(q){return R[q.id]&&R[q.id].m}).length;
var box=document.createElement("div");box.className="plx-confirm";box.innerHTML='<div><h2>Submit the test?</h2><p><b>'+ans+'</b> answered · <b>'+(N-ans)+'</b> not answered'+(mk?' · <b>'+mk+'</b> marked for review':'')+'</p><p class="pn-note">You cannot change answers after submitting.</p><p><button type="button" class="btn" id="plxK">Keep writing</button> <button type="button" class="btn p" id="plxY">Submit now</button></p></div>';
ov.appendChild(box);$("plxK").onclick=function(){box.remove()};$("plxY").onclick=function(){this.disabled=true;submit(false)}}
function submit(auto){if(busy)return;busy=true;clearInterval(tm);clearInterval(sv);var c=ov.querySelector(".plx-confirm");if(c)c.remove();
ov.insertAdjacentHTML("beforeend",'<div class="plx-confirm"><div><h2>'+(auto?"Time is up":"Submitting…")+'</h2><p>Saving your answers and preparing your report.</p></div></div>');
rpc("pl_submit",{p_test:tid,p_responses:R,p_lang:lang}).then(function(){try{localStorage.removeItem(key)}catch(x){}close();go("#b-"+bid+"-r"+tid)})
.catch(function(e){busy=false;ov.querySelector(".plx-confirm:last-child").innerHTML='<div><h2>Could not submit</h2><p>'+esc(e.message)+'</p><p>Your answers are kept on this device. Check your internet and try again.</p><p><button type="button" class="btn p" id="plxR">Try again</button></p></div>';$("plxR").onclick=function(){this.closest(".plx-confirm").remove();submit(auto)}})}
function close(){clearInterval(tm);clearInterval(sv);window.removeEventListener("beforeunload",warn);document.removeEventListener("visibilitychange",flush);ov.remove();document.body.style.overflow="";X=null}
function flush(){if(dirty&&!busy){dirty=false;rpc("pl_save",{p_test:tid,p_responses:R}).catch(function(){dirty=true})}}
function warn(e){e.preventDefault();e.returnValue=""}
window.addEventListener("beforeunload",warn);document.addEventListener("visibilitychange",flush);
tm=setInterval(tick,1000);sv=setInterval(flush,20000);draw()})
.catch(function(e){ov.innerHTML='<div class="plx-in"><h2>Could not open the test</h2><p>'+esc(e.message)+'</p><p><button class="btn p" id="plxB">Back</button></p></div>';$("plxB").onclick=function(){ov.remove();document.body.style.overflow=""}})}

/* ---------------- REPORT ---------------- */
function analyse(rep){var A=rep.attempt.responses||{},qs=rep.questions,mc=Number(rep.test.marks_correct),mw=Number(rep.test.marks_wrong);
var out={ok:0,bad:0,skip:0,subj:{},diff:{easy:[0,0,0],medium:[0,0,0],hard:[0,0,0]},elim:[[0,0],[0,0],[0,0],[0,0]],hardRight:{},easyWrong:{},rows:[]};
qs.forEach(function(q){var r=A[q.id]||{},a=(typeof r.a==="number")?r.a:null,e=(r.e||[]).filter(function(i){return i!==q.answer||a===q.answer}),st=a==null?"skip":a===q.answer?"ok":"bad",s=q.subject||"Other",df=q.difficulty||"medium";
out[st]++;(out.subj[s]=out.subj[s]||[0,0,0])[st==="ok"?0:st==="bad"?1:2]++;out.diff[df][st==="ok"?0:st==="bad"?1:2]++;
var ne=Math.min(3,(r.e||[]).length);if(a!=null){out.elim[ne][0]++;if(st==="ok")out.elim[ne][1]++}
if(st==="ok"&&df==="hard")(out.hardRight[s]=out.hardRight[s]||[]).push(q);if(st==="bad"&&df==="easy")(out.easyWrong[s]=out.easyWrong[s]||[]).push(q);
out.rows.push({q:q,a:a,e:r.e||[],m:!!r.m,st:st,ne:ne})});
out.neg=out.bad*mw;out.plus=out.ok*mc;return out}
var RF="all";
function vReport(bid,tid,sid,el){el.innerHTML='<div class="card">Preparing the report…</div>';
Promise.all([rpc("pl_report",{p_test:tid,p_student:sid||null}),rpc("pl_history",{p_batch:+bid,p_student:sid||null})]).then(function(x){var rep=x[0],hist=x[1],T=rep.test,a=rep.attempt,b=rep.batch||{},A=analyse(rep);
var att=A.ok+A.bad,acc=att?Math.round(A.ok/att*100):0,lang=a.lang==="hi"?"hi":"en";
var h='<div class="card mb-card pl-rep"><p style="margin:0"><a href="#" class="back" id="plRB">← '+(sid?"Back":"All tests")+'</a></p><h2>'+esc(T.code)+' · '+esc(T.paper)+' · performance report</h2><p class="lead">'+esc(T.title)+' · '+esc(dLong(T.test_date))+' · submitted '+esc(new Date(a.submitted_at).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"}))+'</p>'
+'<div class="stats pl-rs"><div><b>'+num(a.score)+'</b><span>out of '+num(a.max_score)+' ('+Math.round(pct(Math.max(0,a.score),a.max_score))+'%)</span></div><div><b>'+acc+'%</b><span>accuracy ('+A.ok+' of '+att+' attempted)</span></div><div><b>#'+b.rank+'</b><span>rank of '+b.n+' · batch average '+num(b.avg)+'</span></div><div><b class="'+(A.neg?"down":"")+'">−'+num(A.neg)+'</b><span>marks lost to '+A.bad+' wrong answers</span></div></div></div>';
// 1. progress across tests
var same=hist.filter(function(z){return z.paper===T.paper});
h+='<div class="card mb-card"><h2>1. Your improvement, test by test ('+esc(T.paper)+')</h2><p class="lead">Score % in every '+esc(T.paper)+' test you have written, from your first to this one. Teal dashes: batch average.</p>'
+lineChart(same.map(function(z,i){return{v:pct(Math.max(0,z.score),z.max_score),b:z.batch_avg!=null?pct(Math.max(0,z.batch_avg),z.max_score):null,l:z.code,l2:dShort(z.test_date),t:z.code+" · "+num(z.score)+"/"+num(z.max_score),hi:z.test_id===T.id}}),{unit:"%",label:"Score trend",note:same.length>1?trendNote(same):"Write more tests to see your trend."})+'</div>';
// 2. this paper
var parts=[["Right",A.ok,CL.ok],["Wrong",A.bad,CL.bad],["Skipped",A.skip,CL.skip]];
h+='<div class="card mb-card"><h2>2. This paper at a glance</h2><div class="pl-2col"><div>'+donut(parts,acc+"%")+legendRow(parts)+'</div><div><table class="pl-mt"><tr><td>Marks earned (right answers)</td><td class="g">+'+num(A.plus)+'</td></tr><tr><td>Marks lost (wrong answers)</td><td class="r">−'+num(A.neg)+'</td></tr><tr><td><b>Net score</b></td><td><b>'+num(a.score)+'</b></td></tr><tr><td>Questions left</td><td>'+A.skip+'</td></tr><tr><td>Batch top score</td><td>'+num(b.top)+'</td></tr></table></div></div></div>';
// 3. elimination
var EL=["No option struck out (guess)","1 option struck out","2 options struck out","3 options struck out"];
h+='<div class="card mb-card"><h2>3. How your eliminations worked</h2><p class="lead">Questions you answered, grouped by how many options you struck out (✕) before answering.</p><div class="pl-elim">'+A.elim.map(function(e,i){var p=e[0]?Math.round(e[1]/e[0]*100):null,net=e[1]*Number(T.marks_correct)-(e[0]-e[1])*Number(T.marks_wrong);
return'<div class="pl-eb"><span class="pl-sbl">'+EL[i]+'</span><span class="pl-ebar"><i style="width:'+(p||0)+'%;background:'+(p==null?"#eee":p>=60?CL.ok:p>=34?CL.gold:CL.bad)+'"></i></span><span class="pl-sba">'+(e[0]?e[1]+"/"+e[0]+" right · "+p+"%":"–")+'</span><span class="pl-net '+(net<0?"r":"g")+'">'+(e[0]?(net>=0?"+":"")+num(net)+" marks":"")+'</span></div>'}).join("")+'</div>'+elimNote(A,T)+'</div>';
// 4. subject-wise
var subs=Object.keys(A.subj).sort(function(p,q){var x=A.subj[p],y=A.subj[q];return(y[0]+y[1]+y[2])-(x[0]+x[1]+x[2])});
h+='<div class="card mb-card"><h2>4. Subject-wise</h2><p class="lead">Right, wrong and skipped questions in each subject, with your accuracy on the right.</p>'+stackBars(subs.map(function(s){return[s].concat(A.subj[s])}))+legendRow([["Right","",CL.ok],["Wrong","",CL.bad],["Skipped","",CL.skip]]).replace(/<b><\/b>/g,"")+'</div>';
// 5. difficulty
var DF=["easy","medium","hard"];
h+='<div class="card mb-card"><h2>5. Easy, medium and hard questions</h2><p class="lead">Difficulty is set by Arka Academy, or worked out from how the whole batch answered.</p><table class="pl-dg"><tr><th></th><th>Right</th><th>Wrong</th><th>Skipped</th><th>Accuracy</th></tr>'+DF.map(function(k){var r=A.diff[k],t=r[0]+r[1];return'<tr><th>'+k[0].toUpperCase()+k.slice(1)+'</th><td class="g" style="--a:'+(r[0]/Math.max(1,r[0]+r[1]+r[2]))+'">'+r[0]+'</td><td class="r" style="--a:'+(r[1]/Math.max(1,r[0]+r[1]+r[2]))+'">'+r[1]+'</td><td>'+r[2]+'</td><td><b>'+(t?Math.round(r[0]/t*100)+"%":"–")+'</b></td></tr>'}).join("")+'</table>'
+'<div class="pl-2col"><div><p class="subj" style="color:#1e8449">Hard questions you got right</p>'+qGroups(A.hardRight,"None this time.")+'</div><div><p class="subj">Easy questions you got wrong · fix these first</p>'+qGroups(A.easyWrong,"None. Well done.")+'</div></div></div>';
// 6. review
h+='<div class="card mb-card"><h2>6. Question-by-question review</h2><div class="tabs" id="plRF">'+[["all","All "+A.rows.length],["bad","Wrong "+A.bad],["skip","Skipped "+A.skip],["guess","Guesses"],["m","Marked"]].map(function(z){return'<button type="button" data-rf="'+z[0]+'" aria-pressed="'+(RF===z[0])+'">'+z[1]+'</button>'}).join("")+'</div><div id="plRL"></div></div>';
el.innerHTML=h;sr(el);
function list(){var L=A.rows.filter(function(r){return RF==="all"||(RF==="guess"?r.a!=null&&r.ne===0:RF==="m"?r.m:r.st===RF)});
$("plRL").innerHTML=L.length?L.map(function(r){var q=r.q,hi=lang==="hi"&&q.q_hi,o=hi&&q.opts_hi?q.opts_hi:(q.opts_en||q.opts_hi||[]),ex=hi&&q.expl_hi?q.expl_hi:(q.expl_en||q.expl_hi);
return'<div class="pl-qr s-'+r.st+'"><p class="pl-qh"><b>Q'+q.qno+'</b> <span class="chip">'+esc(q.subject||"Other")+'</span> <span class="chip d-'+q.difficulty+'">'+esc(q.difficulty)+'</span>'+(q.batch_pct!=null?' <small class="muted">'+q.batch_pct+'% of the batch got it right</small>':'')+' <span class="pl-res '+r.st+'">'+(r.st==="ok"?"✓ Right":r.st==="bad"?"✗ Wrong":"– Skipped")+'</span></p>'
+'<div>'+nl(hi?q.q_hi:(q.q_en||q.q_hi))+'</div>'+(q.image_url?'<img class="plx-img" src="'+esc(q.image_url)+'" alt="">':'')+'<ol class="pl-ro" type="A">'+o.map(function(x,i){var c=i===q.answer?"ans":i===r.a?"mine":"";return'<li class="'+c+(r.e.indexOf(i)>-1?" el":"")+'">'+nl(x)+(i===q.answer?' <b>✓ correct</b>':i===r.a?' <b>your answer</b>':'')+(r.e.indexOf(i)>-1?' <small>(you struck this out)</small>':'')+'</li>'}).join("")+'</ol>'+(ex?'<p class="pl-ex"><b>Explanation:</b> '+nl(ex)+'</p>':'')+'</div>'}).join(""):'<p class="pl-empty">No questions in this group.</p>'}
list();$("plRF").onclick=function(e){var b=e.target.closest("[data-rf]");if(!b)return;RF=b.dataset.rf;[].forEach.call(this.children,function(x){x.setAttribute("aria-pressed",x===b)});list()};
$("plRB").onclick=function(e){e.preventDefault();if(sid){history.back()}else go("#b-"+bid+"-tests")}})
.catch(function(e){el.innerHTML='<div class="card msg err">'+esc(e.message)+'</div>'})}
function qGroups(g,empty){var ks=Object.keys(g);if(!ks.length)return'<p class="pl-empty">'+empty+'</p>';return ks.map(function(s){return'<p style="margin:6px 0 2px"><b>'+esc(s)+'</b>: '+g[s].map(function(q){return"Q"+q.qno}).join(", ")+'</p>'}).join("")}
function trendNote(L){var f=L[0],l=L[L.length-1],a=pct(Math.max(0,f.score),f.max_score),b=pct(Math.max(0,l.score),l.max_score),d=Math.round((b-a)*10)/10;
return'From '+esc(f.code)+' to '+esc(l.code)+': '+(d>=0?'<b style="color:#1e8449">up '+d+' points</b>':'<b style="color:#a3121f">down '+(-d)+' points</b>')+' across '+L.length+' tests.'}
function elimNote(A,T){var g=A.elim[0],two=A.elim[2],s=[];
if(two[0]>=3)s.push("When you struck out 2 options you were right <b>"+Math.round(two[1]/two[0]*100)+"%</b> of the time"+(two[1]/two[0]>=0.5?" — attempting such questions pays off.":" — be careful with these."));
if(g[0])s.push("Pure guesses: <b>"+g[1]+" of "+g[0]+"</b> right, net "+num(g[1]*Number(T.marks_correct)-(g[0]-g[1])*Number(T.marks_wrong))+" marks.");
return s.length?'<p class="pn-note">'+s.join(" ")+'</p>':'<p class="pn-note">Tip: in the next test, strike out options with ✕ before answering. This section will then show which guesses are worth taking.</p>'}

/* ---------------- MY REPORTS ---------------- */
function vReports(bid,sid,el){el=el||$("plV");rpc("pl_history",{p_batch:+bid,p_student:sid||null}).then(function(hist){
function chart(paper,kinds,title,target){var L=hist.filter(function(z){return z.paper===paper&&(!kinds||kinds.indexOf(z.kind)>-1)});
return'<h3 style="margin:16px 0 4px">'+title+' <small class="muted">('+L.length+' tests)</small></h3>'+lineChart(L.map(function(z){return{v:pct(Math.max(0,z.score),z.max_score),b:z.batch_avg!=null?pct(Math.max(0,z.batch_avg),z.max_score):null,l:z.code,l2:dShort(z.test_date),t:z.code+" · "+num(z.score)+"/"+num(z.max_score)}}),{unit:"%",target:target,empty:"No "+title.toLowerCase()+" written yet.",note:L.length>1?trendNote(L):""})}
var h='<div class="card mb-card"><h2>'+(sid?"Test reports":"My reports")+'</h2><p class="lead">How the score has moved from the first test to the latest. Teal dashes: batch average; gold dashes: the plan’s target.</p>'
+chart("GS",["sectional","pyq","practice"],"GS sectional tests",50)+chart("GS",["flt"],"GS full-length tests",50)+chart("CSAT",["flt","csat_daily","practice","pyq","sectional"],"CSAT",45)+chart("GS",["daily","ca"],"Daily GS and current-affairs questions",65)+'</div>';
h+='<div class="card mb-card"><h2>All tests written</h2>'+(hist.length?'<table><tr><th>Date</th><th>Test</th><th>Score</th><th class="hide-m">✓ / ✗ / –</th><th class="hide-m">Batch avg</th><th></th></tr>'+hist.slice().reverse().map(function(z){return'<tr><td>'+esc(dShort(z.test_date))+'</td><td><b>'+esc(z.code)+'</b> · '+esc(z.paper)+'<br><small>'+esc(KIND[z.kind]||z.kind)+'</small></td><td><b>'+num(z.score)+'</b> / '+num(z.max_score)+'</td><td class="hide-m">'+z.n_correct+' / '+z.n_wrong+' / '+z.n_skipped+'</td><td class="hide-m">'+(z.batch_avg!=null?num(z.batch_avg):"–")+'</td><td><button class="btn s" data-rp="'+z.test_id+'">Report</button></td></tr>'}).join("")+'</table>':'<p class="pl-empty">No tests written yet.</p>')+'</div>';
el.innerHTML=h;sr(el);el.querySelectorAll("[data-rp]").forEach(function(b){b.onclick=function(){if(sid)vReport(bid,+b.dataset.rp,sid,el);else go("#b-"+bid+"-r"+b.dataset.rp)}})})
.catch(function(e){el.innerHTML='<div class="card msg err">'+esc(e.message)+'</div>'})}

/* ---------------- DAILY REPORT + WEEKLY GRAPH ---------------- */
function vDaily(bid,sid,el){rpc("pl_daily_report",{p_batch:+bid,p_student:sid||null}).then(function(dr){
if(!dr.length){el.innerHTML='<div class="card mb-card"><h2>Daily report</h2><p class="lead">Your daily report starts on <b>Tuesday, 5 January 2027</b>, the first day of classes. Each day shows the classes attended, both study blocks, the day’s questions, PYQ discussion, a performance % and up to 4 tokens.</p>'+tokenRules()+'</div>';return}
var wk={},order=[];dr.forEach(function(z){var w=((C.byD[z.d]||{}).info||{}).week||Math.floor((new Date(z.d)-new Date(START))/6048e5)+1;if(!wk[w]){wk[w]={t:0,p:[],tp:[],n:0};order.push(w)}var W=wk[w];W.t+=z.tokens||0;if(z.perf!=null)W.p.push(+z.perf);if(z.n_tests)W.tp.push(+z.test_pct);W.n++});
var pts=order.map(function(w){var W=wk[w],av=W.p.length?W.p.reduce(function(a,b){return a+b},0)/W.p.length:0;return{v:Math.round(av),l:"Wk "+w,l2:W.t+" tokens",t:"Week "+w+": "+Math.round(av)+"% · "+W.t+" tokens"}});
var tot=dr.reduce(function(a,z){return a+(z.tokens||0)},0),max=dr.filter(function(z){return z.perf!=null}).length*4;
var h='<div class="card mb-card"><h2>Weekly improvement</h2><p class="lead">Average daily performance each week (half the checklist, half the day’s test scores). '+tot+' of '+max+' possible tokens so far.</p>'+lineChart(pts,{unit:"%",label:"Weekly performance",target:70,empty:"Your first week is in progress."})
+'<div class="pl-wkb">'+order.map(function(w){var W=wk[w];return'<div><span>Wk '+w+'</span><b>'+W.t+'</b><small>tokens</small><i style="height:'+Math.round(W.t/Math.max(1,W.n*4)*100)+'%"></i></div>'}).join("")+'</div></div>';
var I=function(z,k,has){var r=C.byD[z.d]||{};if(!has(r))return'<td class="na">·</td>';return'<td class="'+(z.log&&z.log[k]?"y":"n")+'">'+(z.log&&z.log[k]?"✓":"✗")+'</td>'};
h+='<div class="card mb-card"><h2>Daily report</h2>'+tokenRules()+'<div class="pl-scroll"><table class="pl-dr"><tr><th>Day</th><th title="Current affairs class">CA</th><th title="CSAT class">CSAT</th><th title="Saturday live lecture">Lecture</th><th title="Subject A / revision">Task A</th><th title="Subject B / PYQ practice">Task B</th><th title="PYQ discussion">PYQ</th><th>Tests</th><th>Perf.</th><th>Tokens</th></tr>'
+dr.slice().reverse().map(function(z){return'<tr class="'+(z.d===todayI()?"now":"")+'"><td><b>'+esc(dShort(z.d))+'</b>'+(z.log&&z.log.note?'<br><small title="'+esc(z.log.note)+'">📝 '+esc(z.log.note.slice(0,40))+'</small>':'')+'</td>'
+I(z,"ca",function(r){return r.has_ca})+I(z,"csat",function(r){return r.has_csat})+I(z,"lecture",function(r){return r.has_lecture})+I(z,"task_a",function(r){return r.task_a})+I(z,"task_b",function(r){return r.task_b})+I(z,"pyq",function(r){return r.has_pyq})
+'<td>'+(z.n_tests?Math.round(z.test_pct)+"%":"·")+'</td><td><b>'+(z.perf!=null?Math.round(z.perf)+"%":"·")+'</b></td><td>'+tokensHtml(z.tokens)+'</td></tr>'}).join("")+'</table></div></div>';
el.innerHTML=h;sr(el)}).catch(function(e){el.innerHTML='<div class="card msg err">'+esc(e.message)+'</div>'})}
function tokenRules(){return'<p class="pn-note">Each day: <b>90%+</b> → 4 tokens · <b>70%+</b> → 3 · <b>above 50%</b> → 2 · <b>above 30%</b> → 1 · otherwise 0. Performance = half your checklist (classes checked in, study blocks ticked) + half your score in that day’s tests. A test not written counts as 0.</p>'}

/* ---------------- RANKING ---------------- */
function vRank(bid,el){el=el||$("plV");rpc("pl_leaderboard",{p_batch:+bid}).then(function(lb){C.lb[bid]=lb;var me=lb.filter(function(x){return x.me})[0],n=lb.length;
var show=lb.filter(function(x,i){return i<10||(me&&Math.abs(x.rank-me.rank)<=2)}),h='<div class="card mb-card"><h2>Where you stand</h2>'
+(me?'<div class="pl-me"><div><b>#'+me.rank+'</b><span>of '+n+' students</span></div><div><b>'+me.tokens+'</b><span>tokens</span></div><div><b>'+(n>1?Math.round((n-me.rank)/(n-1)*100):100)+'%</b><span>of the class are behind you</span></div><div><b>'+(me.acc!=null?Math.round(me.acc)+"%":"–")+'</b><span>average test score</span></div></div>':'')
+'<p class="lead">Ranked by tokens; equal tokens are separated by average test score. Compare with your own last week first — then with the class.</p><table class="pl-lb"><tr><th>#</th><th>Student</th><th>Tokens</th><th class="hide-m">Avg test</th></tr>';
var last=0;show.forEach(function(x){if(x.rank>last+1&&last)h+='<tr class="gap"><td colspan="4">…</td></tr>';last=x.rank;h+='<tr class="'+(x.me?"me":"")+'"><td>'+(x.rank<=3?["🥇","🥈","🥉"][x.rank-1]:x.rank)+'</td><td>'+esc(x.name)+(x.me?" <b>(you)</b>":"")+'</td><td><b>'+x.tokens+'</b></td><td class="hide-m">'+(x.acc!=null?Math.round(x.acc)+"%":"–")+'</td></tr>'});
el.innerHTML=h+'</table>'+(lb.length?'':'<p class="pl-empty">The class ranking starts with the first day of classes on '+esc(dLong(START))+'.</p>')+tokenRules()+'</div>'}).catch(function(e){el.innerHTML='<div class="card msg err">'+esc(e.message)+'</div>'})}

/* ---------------- MENTOR / ADMIN ---------------- */
PL.mentor=function(el){var bids=MYB.filter(function(b){return(BATCHES[b]||{}).map_type==="prelims"});if(!bids.length){el.innerHTML='<div class="card">No Abhyudaya batch is linked to you.</div>';return}
var bid=bids[0];loadDays().then(function(){return Promise.all([rpc("pl_leaderboard",{p_batch:+bid}),db.from("pl_daily").select("*").eq("d",todayI())])}).then(function(x){var lb=x[0],today={};(x[1].data||[]).forEach(function(z){today[z.student_id]=z});
var mine={},r=C.byD[todayI()]||{};STUDENTS.forEach(function(s){mine[s.id]=s});
var L=lb.filter(function(z){return z.sid&&mine[z.sid]});
var keys=[["ca","CA",r.has_ca],["csat","CSAT",r.has_csat],["lecture","Lecture",r.has_lecture],["task_a","Task A",r.task_a],["task_b","Task B",r.task_b],["pyq","PYQ",r.has_pyq]].filter(function(k){return k[2]});
el.innerHTML='<div class="card"><h2>Abhyudaya · your students</h2><p style="color:var(--mu)">Today’s checklist, tokens and class rank. Open a student to see their daily report and test reports.</p>'
+(L.length?'<div class="pl-scroll"><table><tr><th>Rank</th><th>Student</th>'+keys.map(function(k){return'<th>'+k[1]+'</th>'}).join("")+'<th>Tokens</th><th>Avg test</th><th></th></tr>'+L.map(function(z){var t=today[z.sid]||{};return'<tr><td>#'+z.rank+'</td><td><b>'+esc(z.name)+'</b><br><small>'+esc((mine[z.sid]||{}).phone||"")+'</small></td>'+keys.map(function(k){return'<td class="'+(t[k[0]]?"g":"r")+'">'+(t[k[0]]?"✓":"✗")+'</td>'}).join("")+'<td><b>'+z.tokens+'</b></td><td>'+(z.acc!=null?Math.round(z.acc)+"%":"–")+'</td><td><button class="btn s" data-pls="'+z.sid+'">Open</button></td></tr>'}).join("")+'</table></div>':'<p>No Abhyudaya students are assigned to you yet.</p>')+'</div><div id="plMS"></div>';
el.querySelectorAll("[data-pls]").forEach(function(b){b.onclick=function(){var s=mine[b.dataset.pls],box=$("plMS");box.innerHTML='<div class="card"><h2>'+esc(s.full_name)+'</h2><div class="tabs"><button type="button" data-mv="d" aria-pressed="true">Daily report</button><button type="button" data-mv="t" aria-pressed="false">Test reports</button></div><div id="plMV"></div></div>';
var v=$("plMV");vDaily(bid,s.id,v);box.querySelectorAll("[data-mv]").forEach(function(t){t.onclick=function(){box.querySelectorAll("[data-mv]").forEach(function(z){z.setAttribute("aria-pressed",z===t)});if(t.dataset.mv==="d")vDaily(bid,s.id,v);else vReports(bid,s.id,v)}});box.scrollIntoView()}})})
.catch(function(e){el.innerHTML='<div class="card msg err">'+esc(e.message)+'</div>'})};
/* admin or mentor opening a report link from the admin page: portal.html#plr-<test>-<student> */
var _start=window.start;window.start=function(sess){var m=location.hash.match(/^#plr-(\d+)-([0-9a-f-]{36})$/);if(!m)return _start(sess);SESS=sess;
$("who").innerHTML='<small>'+esc(sess.user.email)+'</small>';H('<div id="plSR"></div>');
db.from("pl_tests").select("batch_id").eq("id",+m[1]).maybeSingle().then(function(r){if(!r.data)return H('<div class="card msg err">Test not found.</div>');loadDays().then(function(){vReport(r.data.batch_id,+m[1],m[2],$("plSR"))})})};
window.PL=PL;
})();
