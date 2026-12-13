/* Arka admin · Abhyudaya Prelims tests: create tests, upload questions from Excel (English + Hindi),
   see results. Load AFTER the main script in admin.html, with SheetJS before it:
   <script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"></script>
   <script src="admin-prelims.js"></script> */
(function(){
var PL_KINDS={daily:["Daily GS MCQs (6–7 PM)","GS","18:00",60,"DG"],ca:["Daily current affairs questions","GS","08:30",30,"CA"],csat_daily:["Daily CSAT questions","CSAT","11:00",30,"CS"],
sectional:["Sectional test","GS","12:00",60,"ST"],flt:["Full-length test","GS","09:30",120,"FLT"],pyq:["PYQ paper (timed)","GS","14:00",120,"PYQ"],practice:["Practice set","GS","18:00",60,"PR"]};
var MARKS={GS:[2,0.66],CSAT:[2.5,0.83]};
var PLD=[],PLT=[],PLF="all",editT=null,parsed=null,loaded=false;
function plBatches(){var sel=$("plB"),cur=sel.value;var bs=(window.BATS||[]).slice().sort(function(a,b){return(b.map_type==="prelims")-(a.map_type==="prelims")});
sel.innerHTML=bs.map(function(b){return'<option value="'+b.id+'">'+esc(b.name)+(b.map_type==="prelims"?" · Prelims":"")+'</option>'}).join("");if(cur)sel.value=cur}
function D(iso){return longDate(iso)}
function plLoad(){if(!window.BATS||!BATS.length){db.from("batches").select("*").order("id").then(function(r){if(r.error){$("plList").innerHTML='<p class="msg err">'+esc(r.error.message)+'</p>';return}if(!r.data||!r.data.length){$("plList").innerHTML='<p>Create the Abhyudaya batch first (Students &amp; batches tab, map “Prelims”).</p>';return}if(!window.BATS||!BATS.length)window.BATS=r.data;plLoad()});return}plBatches();
if(!loaded){loaded=true;db.from("pl_days").select("d,info").order("d").then(function(r){if(r.error){$("plList").innerHTML='<p class="msg err">'+esc(r.error.message)+'. Run supabase_abhyudaya.sql in Supabase first.</p>';return}PLD=r.data||[];
var o='<option value="">Choose a test from the Abhyudaya plan…</option>';PLD.forEach(function(x){(x.info.tests||[]).forEach(function(t,i){o+='<option value="'+x.d+'|'+i+'">'+esc(D(x.d)+" · "+t.code+" "+t.paper+" · "+t.about.slice(0,70))+'</option>'})});$("plFrom").innerHTML=o})}
plList()}
function plList(){var b=$("plB").value;if(!b)return;db.rpc("pl_admin_tests",{p_batch:+b}).then(function(r){if(r.error){$("plList").innerHTML='<p class="msg err">'+esc(r.error.message)+'. Run supabase_abhyudaya.sql in Supabase first.</p>';return}PLT=r.data||[];
var today=todayISO(),f={all:"All",up:"Upcoming",daily:"Daily",sectional:"Sectional",flt:"Full-length",pyq:"PYQ",draft:"Drafts"};
$("plF").innerHTML=Object.keys(f).map(function(k){return'<button type="button" data-plf="'+k+'" aria-pressed="'+(PLF===k)+'">'+f[k]+'</button>'}).join("");
var L=PLT.filter(function(t){return PLF==="all"||(PLF==="up"?t.test_date>=today:PLF==="draft"?!t.published:PLF==="daily"?/daily|^ca$/.test(t.kind):t.kind===PLF)});
$("plList").innerHTML=L.length?'<table><tr><th>Date</th><th>Test</th><th>Questions</th><th>Submitted</th><th>Status</th><th></th></tr>'+L.map(function(t){var op=new Date(t.opens_at);
return'<tr><td style="white-space:nowrap">'+esc(D(t.test_date))+'<br><small>'+op.toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit"})+' · '+t.duration_min+' min</small></td><td><b>'+esc(t.code)+'</b> · '+esc(t.paper)+'<br><small>'+esc(t.title)+'</small></td>'
+'<td>'+t.n_q+(t.n_q&&(t.n_q<20||t.n_q>100)?' <small style="color:#a3121f">(20–100?)</small>':'')+'</td><td>'+t.n_sub+(t.n_started>t.n_sub?' <small>(+'+(t.n_started-t.n_sub)+' writing)</small>':'')+'</td>'
+'<td><span class="pill'+(t.published?'':' no')+'">'+(t.published?'Live':'Draft')+'</span></td><td style="white-space:nowrap"><button type="button" class="btn s" data-plr="'+t.id+'">Results</button> <button type="button" class="btn s" data-plq="'+t.id+'">Questions</button> <button type="button" class="btn s" data-ple="'+t.id+'">Edit</button> <button type="button" class="btn s" data-pld="'+t.id+'" style="border-color:#a3121f;color:#a3121f">Delete</button></td></tr>'}).join("")+'</table>':'<p>No tests here yet. Add the first one above.</p>'})}
function setKind(k,keepCode){var K=PL_KINDS[k];if(!K)return;$("plPaper").value=K[1];$("plTime").value=K[2];$("plDur").value=K[3];setMarks();
if(!keepCode&&/^(daily|ca|csat_daily)$/.test(k)){var d=$("plDate").value||todayISO();$("plCode").value=K[4]+" "+D(d).replace(/ \d{4}$/,"");if(!$("plTitle").value||$("plTitle").dataset.auto)$("plTitle").value=K[0]+" · "+D(d);$("plTitle").dataset.auto=1}}
function setMarks(){var m=MARKS[$("plPaper").value];$("plMc").value=m[0];$("plMw").value=m[1]}
function fromPlan(v){var p=v.split("|"),day=PLD.filter(function(x){return x.d===p[0]})[0],t=day&&day.info.tests[+p[1]];if(!t)return;
$("plDate").value=day.d;$("plCode").value=t.code;$("plPaper").value=t.paper;$("plKind").value=/^FLT/.test(t.code)?"flt":"sectional";$("plTitle").value=t.about;delete $("plTitle").dataset.auto;
var m=String(t.format).match(/(\d+):(\d+)\s*–\s*(\d+):(\d+)\s*(AM|PM)/);if(m){var end=(+m[3]%12+(m[5]==="PM"?12:0))*60+ +m[4],s1=(+m[1]%12)*60+ +m[2],s2=s1+720,st=(s2<=end&&end-s2<end-s1)||s1>end?s2:s1;
$("plTime").value=("0"+Math.floor(st/60)).slice(-2)+":"+("0"+st%60).slice(-2);$("plDur").value=Math.max(10,end-st)}setMarks()}
/* ---------- Excel / CSV parsing ---------- */
function ansIdx(v){var s=String(v==null?"":v).trim().toUpperCase().replace(/[()\s.]/g,"");if(/^[A-D]$/.test(s))return"ABCD".indexOf(s);if(/^[1-4]$/.test(s))return +s-1;return -1}
function driveImg(u){u=String(u||"").trim();if(!u)return null;var m=u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/);return m?"https://lh3.googleusercontent.com/d/"+m[1]:u}
function parseFile(file){return file.arrayBuffer().then(function(buf){if(!window.XLSX)throw new Error("Could not load the Excel reader. Check your internet and reload the page.");
var wb=XLSX.read(buf,{type:"array"}),ws=wb.Sheets["Questions"]||wb.Sheets[wb.SheetNames[0]],rows=XLSX.utils.sheet_to_json(ws,{defval:"",raw:false});
var out=[],errs=[],warn=[],sample=0;rows.forEach(function(r0,i){var r={};Object.keys(r0).forEach(function(k){r[k.trim().toLowerCase().replace(/\s+/g,"_")]=String(r0[k]).trim()});
var qe=r.question_en||"",qh=r.question_hi||"";if(!qe&&!qh&&!r.answer)return;var line="Row "+(i+2)+": ";
if(/YOUR_FILE_ID|Consider the following statements about the Preamble|Harappan sites is located in Gujarat/.test(qe+r.image_url))sample++;
var oe=["option_a_en","option_b_en","option_c_en","option_d_en"].map(function(k){return r[k]||""}),oh=["option_a_hi","option_b_hi","option_c_hi","option_d_hi"].map(function(k){return r[k]||""});
var a=ansIdx(r.answer);if(!qe&&!qh)errs.push(line+"the question is empty");if(qe&&oe.some(function(x){return!x}))errs.push(line+"an English option is empty");
if(!qe&&qh&&oh.some(function(x){return!x}))errs.push(line+"a Hindi option is empty");if(qh&&oh.some(function(x){return!x})&&qe)warn.push(line+"Hindi options incomplete, Hindi readers will see English options");
if(a<0)errs.push(line+'answer must be A, B, C or D (found "'+(r.answer||"")+'")');var dif=(r.difficulty||"").toLowerCase();if(dif&&!/^(easy|medium|hard)$/.test(dif)){warn.push(line+'difficulty "'+r.difficulty+'" ignored');dif=""}
if(!r.subject)warn.push(line+"no subject (it will show as “Other” in the subject-wise report)");
out.push({qno:+r.qno||out.length+1,q_en:qe||null,opts_en:qe?oe:null,q_hi:qh||null,opts_hi:qh&&oh.every(Boolean)?oh:null,answer:a,subject:r.subject||null,topic:r.topic||null,difficulty:dif||null,expl_en:r.explanation_en||null,expl_hi:r.explanation_hi||null,image_url:driveImg(r.image_url)})});
if(sample)warn.unshift(sample+" of the template’s sample questions are still in the sheet. Delete them if they are not part of this test.");
if(!out.length)errs.push("No questions found. Keep the heading row exactly as in the template.");
if(out.length&&(out.length<20||out.length>100))warn.push(out.length+" questions: tests are usually 20–100 questions.");
return{q:out,errs:errs,warn:warn}})}
function preview(p){var subs={};p.q.forEach(function(x){var s=x.subject||"Other";subs[s]=(subs[s]||0)+1});var hi=p.q.filter(function(x){return x.q_hi}).length;
return'<div class="msg '+(p.errs.length?"err":"ok")+'">'+(p.errs.length?"Fix these before saving:<br>"+p.errs.slice(0,15).map(esc).join("<br>")+(p.errs.length>15?"<br>…and "+(p.errs.length-15)+" more":""):"✓ "+p.q.length+" questions ready · "+hi+" with Hindi")+'</div>'
+(p.warn.length?'<p class="hint" style="color:#8a5a00">'+p.warn.slice(0,8).map(esc).join("<br>")+'</p>':'')
+'<p class="hint">By subject: '+Object.keys(subs).map(function(s){return esc(s)+" "+subs[s]}).join(" · ")+'</p>'
+(p.q[0]?'<div class="prev" style="min-height:0"><b>Q'+p.q[0].qno+'.</b> '+esc(p.q[0].q_en||p.q[0].q_hi).replace(/\n/g,"<br>")+'<ol type="A">'+(p.q[0].opts_en||p.q[0].opts_hi).map(function(o,i){return'<li'+(i===p.q[0].answer?' style="color:#1e7a43;font-weight:700"':'')+'>'+esc(o)+'</li>'}).join("")+'</ol></div>':'')}
/* ---------- form ---------- */
function reset(){editT=null;parsed=null;$("plForm").reset();$("plH").textContent="Add a test";$("plSave").textContent="Save test";$("plPrev").innerHTML="";$("plFH").textContent="Fill the questions in the Excel template, then choose the file here.";
$("plDate").value=todayISO();$("plKind").value="daily";setKind("daily");msg("plMsg","")}
function init(){if(!$("tab-pl"))return;
$("plKind").innerHTML=Object.keys(PL_KINDS).map(function(k){return'<option value="'+k+'">'+PL_KINDS[k][0]+'</option>'}).join("");
document.querySelector('[data-tab="pl"]').addEventListener("click",function(){if(window.db)plLoad()});
$("plB").onchange=plList;$("plKind").onchange=function(){setKind(this.value)};$("plPaper").onchange=setMarks;$("plDate").onchange=function(){if(/daily|^ca$/.test($("plKind").value))setKind($("plKind").value)};
$("plTitle").oninput=function(){delete this.dataset.auto};$("plFrom").onchange=function(){if(this.value)fromPlan(this.value)};
$("plF").onclick=function(e){var b=e.target.closest("[data-plf]");if(b){PLF=b.dataset.plf;plList()}};
$("plFile").onchange=function(){var f=this.files[0];parsed=null;if(!f){$("plPrev").innerHTML="";return}$("plPrev").innerHTML='<p class="hint">Reading the file…</p>';
parseFile(f).then(function(p){parsed=p;$("plPrev").innerHTML=preview(p)}).catch(function(e){$("plPrev").innerHTML='<div class="msg err">'+esc(e.message)+'</div>'})};
$("plNew").onclick=reset;
$("plForm").onsubmit=function(e){e.preventDefault();var b=+$("plB").value,code=$("plCode").value.trim(),title=$("plTitle").value.trim(),date=$("plDate").value,time=$("plTime").value;
if(!b||!code||!title||!date||!time)return msg("plMsg","Fill in batch, code, title, date and opening time.");
if(parsed&&parsed.errs.length)return msg("plMsg","The question file has problems. Fix them and choose the file again.");
if(!editT&&!parsed)return msg("plMsg","Choose the question file (Excel or CSV).");
var row={batch_id:b,code:code,kind:$("plKind").value,paper:$("plPaper").value,title:title,test_date:date,opens_at:new Date(date+"T"+time+":00+05:30").toISOString(),
duration_min:+$("plDur").value||60,marks_correct:+$("plMc").value,marks_wrong:+$("plMw").value,published:$("plPub").checked};
var btn=$("plSave"),ed=editT;btn.disabled=true;msg("plMsg","Saving…",true);
var step=ed?db.from("pl_tests").update(row).eq("id",ed.id).select().single():db.from("pl_tests").insert(row).select().single();
step.then(function(r){if(r.error)throw r.error;var tid=r.data.id;if(!parsed)return{tid:tid};
if(ed&&ed.n_started>0)throw new Error("Students have already started this test, so its questions cannot be replaced. The other changes were saved.");
return(ed?db.from("pl_questions").delete().eq("test_id",tid):Promise.resolve({})).then(function(d){if(d&&d.error)throw d.error;
return db.from("pl_questions").insert(parsed.q.map(function(q){q.test_id=tid;return q}))}).then(function(i){if(i.error){if(!ed)db.from("pl_tests").delete().eq("id",tid);throw i.error}return{tid:tid}})})
.then(function(){var n=parsed?parsed.q.length:null;reset();msg("plMsg",(ed?"Saved ":"Added ")+code+(n?" with "+n+" questions.":"."),true);plList()})
.catch(function(err){msg("plMsg",(err&&err.message)||String(err));plList()}).finally(function(){btn.disabled=false})};
$("plList").onclick=function(e){var bt=e.target.closest("button");if(!bt)return;var id=bt.dataset.plr||bt.dataset.plq||bt.dataset.ple||bt.dataset.pld,t=PLT.filter(function(x){return String(x.id)===id})[0];if(!t)return;
if(bt.dataset.pld){if(prompt('Delete "'+t.code+'"? Its questions and all '+t.n_sub+' submitted answer sheets are deleted too. Type DELETE to confirm.')!=="DELETE")return;
db.from("pl_tests").delete().eq("id",t.id).then(function(r){r.error?msg("plMsg",r.error.message):(msg("plMsg","Deleted "+t.code+".",true),plList(),$("plRes").hidden=true)});return}
if(bt.dataset.ple){editT=t;var op=new Date(t.opens_at),ist=new Date(op.getTime()+330*6e4).toISOString();$("plH").textContent="Edit: "+t.code;$("plSave").textContent="Save changes";
$("plKind").value=t.kind;$("plPaper").value=t.paper;$("plCode").value=t.code;$("plTitle").value=t.title;$("plDate").value=t.test_date;$("plTime").value=ist.slice(11,16);$("plDur").value=t.duration_min;$("plMc").value=t.marks_correct;$("plMw").value=t.marks_wrong;$("plPub").checked=t.published;
$("plFH").textContent=t.n_started?"Students have started this test: its questions can no longer be replaced.":"Choose a file only to replace all "+t.n_q+" questions.";$("plPrev").innerHTML="";parsed=null;$("plFile").value="";msg("plMsg","");$("plForm").scrollIntoView();return}
if(bt.dataset.plq){db.from("pl_questions").select("*").eq("test_id",t.id).order("qno").then(function(r){if(r.error)return msg("plMsg",r.error.message);
$("plRes").hidden=false;$("plRes").innerHTML='<h2>'+esc(t.code)+' · questions ('+r.data.length+')</h2>'+r.data.map(function(q){var o=q.opts_en||q.opts_hi||[];return'<div style="border-top:1px dashed var(--ln);padding:8px 0"><b>Q'+q.qno+'.</b> <small class="pill" style="background:#EAF2FF;color:#0B4FA8">'+esc(q.subject||"Other")+(q.difficulty?" · "+q.difficulty:"")+'</small><br>'+esc(q.q_en||"").replace(/\n/g,"<br>")+(q.q_hi?'<br><span style="color:#3B5278">'+esc(q.q_hi).replace(/\n/g,"<br>")+'</span>':'')+(q.image_url?'<br><img src="'+esc(q.image_url)+'" alt="" style="max-width:260px;margin-top:4px">':'')+'<ol type="A" style="margin:4px 0">'+o.map(function(x,i){return'<li'+(i===q.answer?' style="color:#1e7a43;font-weight:700"':'')+'>'+esc(x)+(i===q.answer?" ✓":"")+'</li>'}).join("")+'</ol></div>'}).join("");$("plRes").scrollIntoView()});return}
if(bt.dataset.plr){db.from("pl_attempts").select("student_id,started_at,submitted_at,score,max_score,n_correct,n_wrong,n_skipped,lang").eq("test_id",t.id).then(function(r){if(r.error)return msg("plMsg",r.error.message);
var name={};(window.PEOPLE||[]).forEach(function(p){name[p.id]=p.full_name});var L=r.data.filter(function(a){return a.submitted_at}).sort(function(a,b){return b.score-a.score}),wr=r.data.filter(function(a){return!a.submitted_at});
var avg=L.length?L.reduce(function(s,a){return s+Number(a.score)},0)/L.length:0;
$("plRes").hidden=false;$("plRes").innerHTML='<h2>'+esc(t.code)+' · results</h2><p class="hint">'+L.length+' submitted'+(wr.length?' · '+wr.length+' still writing':'')+(L.length?' · average '+avg.toFixed(2)+' / '+L[0].max_score+' · top '+L[0].score:'')+'</p>'
+(L.length?'<table><tr><th>#</th><th>Student</th><th>Score</th><th>✓ / ✗ / –</th><th>Submitted</th><th></th></tr>'+L.map(function(a,i){return'<tr><td>'+(i+1)+'</td><td>'+esc(name[a.student_id]||a.student_id.slice(0,8))+'</td><td><b>'+a.score+'</b> / '+a.max_score+'</td><td>'+a.n_correct+' / '+a.n_wrong+' / '+a.n_skipped+'</td><td><small>'+new Date(a.submitted_at).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})+'</small></td><td><a class="btn s" href="portal.html#plr-'+t.id+'-'+a.student_id+'" target="_blank" rel="noopener">Report</a> <button type="button" class="btn s" data-plx="'+a.student_id+'">Let them retake</button></td></tr>'}).join("")+'</table>':'<p>No one has submitted yet.</p>');
$("plRes").onclick=function(ev){var x=ev.target.closest("[data-plx]");if(!x)return;if(!confirm("Delete this student’s answer sheet for "+t.code+" so they can write it again?"))return;db.from("pl_attempts").delete().eq("test_id",t.id).eq("student_id",x.dataset.plx).then(function(d){d.error?alert(d.error.message):(bt.click(),plList())})};$("plRes").scrollIntoView()})}};
reset()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
