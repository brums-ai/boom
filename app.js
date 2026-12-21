const $=(s,e=document)=>e.querySelector(s),esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const num=(v,d)=>v.toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});
const link=m=>(window.MGR||[]).includes(m)?`<a href="m-${m.toLowerCase()}.html">${esc(m)}</a>`:esc(m);
const FMT={t:esc,y:esc,m:link,i:v=>num(v,0),d1:v=>num(v,1),d2:v=>num(v,2),p0:v=>num(v*100,0)+"%",p1:v=>num(v*100,1)+"%",sg:v=>Math.abs(v)<.05?"0.0":(v>0?"+":"")+num(v,1),
 sd0:v=>(v>0?"+":"")+num(v,0),sd:v=>(v>0?"+":"")+num(v,2),res:v=>`<span class="${v[0]}">${esc(v)}</span>`,pos:v=>`<span class="pos ${esc(v)}">${esc(v)}</span>`};
const heat=(v,m)=>v?`background:rgba(${v>0?"76,195,138":"242,122,114"},${(Math.min(1,Math.abs(v)/m)*.5).toFixed(2)})`:"";
// One table component for the whole site. spec: cols[{t,f,p2,heat,l}], rows, filters[col], sort[col,dir], limit, hl[col,value,class], once[col,value]
function table(el,s){
  const f={},C=s.cols;let sort=s.sort||null,n=s.limit||50,q="";
  const opts=i=>{const v=[...new Set(s.rows.map(r=>r[i]).filter(x=>x!==""&&x!=null))];return typeof v[0]=="number"?v.sort((a,b)=>s.desc?.includes(i)?b-a:a-b):C[i].f=="m"?(window.MGR||[]).filter(m=>v.includes(m)):s.keep?.includes(i)?v:v.sort()};
  el.innerHTML=(s.filters||s.search?`<div class=filters>${(s.filters||[]).map(i=>`<label>${esc(s.names?.[i]||C[i].t)}<select data-i=${i}><option value="">All</option>${opts(i).map(o=>`<option>${esc(o)}</option>`).join("")}</select></label>`).join("")}${s.search?`<label>${esc(s.search)}<input type=search placeholder="Type a name"></label>`:""}<button class=clear hidden>Clear filters</button><span class=count aria-live=polite></span></div>`:"")+`<div class="wrap${s.tall?" tall":""}"><table><thead><tr>${C.map((c,i)=>`<th class="${s.nosort?"":"s "}${cls(c,i)}" ${s.nosort?"":`data-c=${i} tabindex=0`}>${esc(c.t)}</th>`).join("")}</tr></thead><tbody></tbody></table></div><button class=more hidden></button>`;
  function cls(c,i){return[(c.l||"m t pos".includes(c.f||"t")&&!c.c)?"l":"",c.c?"c":"",c.p2?"p2":"",i==(s.stick??0)?"stick":"",c.f=="m"?"m":""].filter(Boolean).join(" ")}
  const cc=C.map(cls);
  function draw(){
    const on=Object.keys(f).filter(i=>f[i]!=="");
    let r=s.rows.filter(x=>on.every(i=>String(x[i])==f[i])&&(!q||x.some(v=>typeof v=="string"&&v.toLowerCase().includes(q))));
    if(s.once&&!s.once.unless.some(i=>f[i])&&!q)r=r.filter(x=>x[s.once.col]==s.once.val);
    if(sort){const[i,d]=sort,e=x=>x===""||x==null||x=="-";r=[...r].sort((a,b)=>e(a[i])-e(b[i])||(typeof a[i]=="number"&&typeof b[i]=="number"?a[i]-b[i]:String(a[i]).localeCompare(String(b[i]),"en",{numeric:true}))*d)}
    $("tbody",el).innerHTML=r.slice(0,n).map(x=>`<tr class="${(s.hl||[]).filter(h=>x[h[0]]===h[1]).map(h=>h[2]).join(" ")}">${C.map((c,i)=>{const v=x[i];return`<td class="${cc[i]}"${c.heat&&typeof v=="number"?` style="${heat(v-(c.mid||0),c.heat)}"`:""}>${v===""||v==null?'<span class=dim>-</span>':typeof v=="string"&&!["m","res","pos"].includes(c.f)?esc(v):FMT[c.f||"t"](v)}</td>`}).join("")}</tr>`).join("")||`<tr><td colspan=${C.length} class=none>Nothing matches. Clear a filter to see more.</td></tr>`;
    const k=$(".count",el);if(k)k.textContent=num(r.length,0)+" "+(r.length==1?(s.unit||"row").replace(/s$/,""):(s.unit||"rows"));
    const b=$(".more",el);b.hidden=r.length<=n;b.textContent=`Show ${Math.min(100,r.length-n)} more of ${num(r.length-n,0)}`;
    const cl=$(".clear",el);if(cl)cl.hidden=!on.length&&!q;
    el.querySelectorAll("th.s").forEach(t=>{t.classList.toggle("up",!!sort&&sort[0]==t.dataset.c&&sort[1]>0);t.classList.toggle("dn",!!sort&&sort[0]==t.dataset.c&&sort[1]<0)});
  }
  const by=t=>{const i=+t.dataset.c,dir="m t pos res".includes(C[i].f||"t")?1:-1;sort=sort&&sort[0]==i?[i,-sort[1]]:[i,dir];draw()};
  el.addEventListener("click",e=>{const t=e.target.closest("th.s");if(t)by(t);else if(e.target.closest(".more")){n+=100;draw()}else if(e.target.closest(".clear")){el.querySelectorAll("select,input").forEach(x=>x.value="");Object.keys(f).forEach(k=>delete f[k]);q="";draw()}});
  el.addEventListener("keydown",e=>{if((e.key=="Enter"||e.key==" ")&&e.target.matches("th.s")){e.preventDefault();by(e.target)}});
  el.addEventListener("input",e=>{n=s.limit||50;if(e.target.matches("select"))f[e.target.dataset.i]=e.target.value;else if(e.target.matches("input"))q=e.target.value.trim().toLowerCase();else return;draw()});
  draw();return{set(i,v){const x=el.querySelector(`select[data-i="${i}"]`);if(x){x.value=v;f[i]=String(v);draw()}}};
}
const data=id=>JSON.parse(document.getElementById(id).textContent);
const fill=(sel,vals,v)=>{sel.innerHTML=vals.map(o=>`<option>${esc(o)}</option>`).join("");if(v!=null)sel.value=v};
const hash=()=>Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
const setHash=o=>history.replaceState(null,"","#"+new URLSearchParams(o));
document.querySelectorAll("[data-table]").forEach(e=>{e._t=table(e,data(e.dataset.table))});
$("#menu").onclick=e=>{const o=$("nav").classList.toggle("open");e.target.setAttribute("aria-expanded",o)};
const P={
 season(){const D=data("d"),s=$("#y"),ys=Object.keys(D).reverse();fill(s,ys,hash().y in D?hash().y:ys[0]);const go=()=>{const d=D[s.value];setHash({y:s.value});$("#line").textContent=d.line;table($("#t"),d.table);$("#po").innerHTML=d.post.map(w=>`<div><h3>${esc(w[0])}</h3><div class=games>${w[1].map(g=>`<div class=g><div><span>${link(g[0])}</span><span>${num(g[1],2)}</span></div><div class=x><span>${link(g[2])}</span><span>${num(g[3],2)}</span></div>${g[4]?`<small>${esc(g[4])}</small>`:""}</div>`).join("")}</div></div>`).join("")||"<p class=lead>The postseason has not started.</p>";
   const W=d.weeks,ws=$("#w"),n=W.length,pos=m=>W.map(w=>w[1].findIndex(r=>r[0]==m)+1),
   tm=W[n-1][1].map(r=>r[0]);table($("#wg"),{cols:[{t:"Manager",f:"m"},...W.map(w=>({t:"Wk "+w[0],f:"i",c:1}))],rows:tm.map(m=>[m,...pos(m)]),nosort:1});
   $("#wg").querySelectorAll("tbody tr").forEach(tr=>[...tr.children].slice(1).forEach(t=>{if(t.textContent=="1")t.style.cssText="background:var(--gold);color:#1a1405;font-weight:700"}));
   $("#wk").textContent=W[n-1][0]>=d.last?`From week ${d.last}, the playoff teams are listed first.${W[n-1][0]>d.last?" Later weeks count postseason games, and the final week is only in the results below.":""}`:"";
   fill(ws,W.map(w=>"Week "+w[0]).reverse());const wt=()=>{const w=W.find(x=>"Week "+x[0]==ws.value);table($("#wt"),{cols:[{t:"Rank",f:"i",c:1},{t:"Manager",f:"m"},{t:"Record",c:1},{t:"Points for",f:"d2"},{t:"Points against",f:"d2"},{t:"Moves",f:"i"}],rows:w[1].map((r,i)=>[i+1,r[0],r[1]+"-"+r[2],r[3],r[4],r[5]]),nosort:1,stick:1})};ws.onchange=wt;wt()};s.onchange=go;go()},
 pickem(){const D=data("d"),s=$("#y"),ys=Object.keys(D).reverse();fill(s,ys);const go=()=>{const[res,T]=D[s.value],o=res.map(r=>r[1]),k=Math.max(...o.map(m=>T[m].length)),pts=res.some(r=>r[2]!=="");
   table($("#t"),{cols:[{t:"Rank",f:"i",c:1},{t:"Manager",f:"m"},...(pts?[{t:"Points",f:"d2"}]:[])],rows:res.map(r=>pts?r:r.slice(0,2)),nosort:1,stick:1,hl:[[0,1,"gold"]]});
   table($("#r"),{cols:o.map(m=>({t:m})),rows:[...Array(k)].map((_,i)=>o.map(m=>T[m][i]||"")),nosort:1,stick:-1})};s.onchange=go;go()},
 rivals(){const G=data("g"),a=$("#a"),b=$("#b"),h=hash();fill(a,MGR,h.a||"Brum");fill(b,MGR,h.b||"Steve");const go=()=>{if(a.value==b.value)b.value=MGR.find(m=>m!=a.value&&G.some(g=>g[2]==a.value&&g[3]==m));setHash({a:a.value,b:b.value});
   const g=G.filter(x=>x[2]==a.value&&x[3]==b.value),o=$("#sum");if(!g.length){o.innerHTML=`<p class=lead>${esc(a.value)} and ${esc(b.value)} never played each other.</p>`;$("#t").innerHTML="";return}
   const w=g.filter(x=>x[4]=="Win").length,l=g.length-w,av=i=>g.reduce((s,x)=>s+x[i],0)/g.length,last=g[g.length-1][4];let run=0;while(run<g.length&&g[g.length-1-run][4]==last)run++;
   const big=[...g].sort((x,y)=>Math.abs(y[5]-y[6])-Math.abs(x[5]-x[6])),sc=x=>`${num(Math.max(x[5],x[6]),2)} to ${num(Math.min(x[5],x[6]),2)}, ${x[0]} week ${x[1]}`,wn=x=>x[4]=="Win"?a.value:b.value,pg=g.filter(x=>x[7]=="Playoffs"),c=big[big.length-1];
   o.innerHTML=`<h2 style="margin-top:8px">${w==l?`Dead even at ${w}-${l}`:`${esc(w>l?a.value:b.value)} leads ${Math.max(w,l)}-${Math.min(w,l)}`}</h2><div class=stats><div><b>${num(av(5),1)}</b><span>${esc(a.value)} average</span></div><div><b>${num(av(6),1)}</b><span>${esc(b.value)} average</span></div><div><b>${run}</b><span>straight for ${esc(last=="Win"?a.value:b.value)}</span></div><div><b>${pg.filter(x=>x[4]=="Win").length}-${pg.filter(x=>x[4]!="Win").length}</b><span>${esc(a.value)} in the playoffs</span></div></div><p class=lead>Biggest win: ${esc(wn(big[0]))}, ${sc(big[0])}. Closest: ${esc(wn(c))}, ${sc(c)}.</p>`;
   table($("#t"),{cols:[{t:"Year",f:"y",l:1},{t:"Week",f:"y"},{t:"Winner",f:"m"},{t:a.value,f:"d2"},{t:b.value,f:"d2"},{t:"Margin",f:"d2"},{t:"Type"}],rows:g.map(x=>[x[0],x[1],wn(x),x[5],x[6],Math.abs(x[5]-x[6]),x[7]]).reverse(),limit:60})};a.onchange=b.onchange=go;go()},
 draft(){const D=data("d"),s=$("#y"),ys=[...new Set(D.map(r=>r[0]))].sort((a,b)=>b-a);fill(s,ys,hash().y||ys[0]);const go=()=>{const r=D.filter(x=>x[0]==s.value),o=r.filter(x=>x[1]==1).sort((a,b)=>a[2]-b[2]).map(x=>x[3]);setHash({y:s.value});
   let h="<span></span>"+o.map(m=>`<div class=h>${link(m)}</div>`).join("");for(let k=1;k<=Math.max(...r.map(x=>x[1]));k++){h+=`<div class=r>${k}</div>`;const left=r.filter(x=>x[1]==k);o.forEach((m,i)=>{const p=left.filter(x=>x[3]==m);h+=p.length?`<div>${p.map(x=>`<div class="pk ${x[5]}"><b>${esc(x[4])}</b><small>${x[7]?(s.value==window.LIVE?`${x[5]}${x[7]} so far`:`Finished ${x[5]}${x[7]}`):esc(x[5])}${x[6]?" <u>Keeper</u>":""}</small></div>`).join("")}</div>`:"<div></div>"})}$("#board").innerHTML=h};s.onchange=go;go();
  const S=data("pos"),m=$("#pm");fill(m,Object.keys(S));const by=()=>{const[n,R]=S[m.value];table($("#pt"),{cols:[{t:"Round",f:"i",c:1},...["QB","RB","WR","TE","DEF","K"].map(t=>({t,f:"p0",heat:.9}))],rows:R.map(r=>{const k=r.slice(1).reduce((a,b)=>a+b,0);return[r[0],...r.slice(1).map(v=>k?v/k:"")]}),nosort:1});
   $("#pk").textContent=`${m.value=="Everyone"?n+" teams":n==1?"1 draft":n+" drafts"}. Average taken per team: `+["QB","RB","WR","TE","DEF","K"].map((t,i)=>t+" "+num(R.reduce((a,r)=>a+r[i+1],0)/n,1)).join(", ")+"."};m.onchange=by;by()},
 views(){const D=data("d"),s=$("#v"),h=hash().view;fill(s,Object.keys(D),h in D?h:null);const go=()=>{setHash({view:s.value});$("#vn").textContent=D[s.value][0];const e=$("#vt").cloneNode(false);$("#vt").replaceWith(e);table(e,D[s.value][1])};s.onchange=go;go()},
 recapnav(){const D=data("rn"),y=$("#ry"),w=$("#rw"),lab=v=>v=="Season"?"Season recap":"Week "+v,go=(a,b)=>location.href=`recap-${a}-${b=="Season"?"season":b}.html`;
  fill(y,Object.keys(D.index).sort((a,b)=>b-a),String(D.y));const weeks=v=>{w.innerHTML="";for(const x of D.index[v]){const o=document.createElement("option");o.value=x;o.textContent=lab(x);w.append(o)}};
  weeks(D.y);w.value=D.w;y.onchange=()=>{const v=D.index[y.value];go(y.value,v.includes("Season")?"Season":v[v.length-1])};w.onchange=()=>go(y.value,w.value)},
 awards(){const D=data("d"),y=$("#y"),w=$("#w"),ys=[...new Set(D.map(r=>r[0]))].sort((a,b)=>b-a);fill(y,ys);const ws=()=>{const v=[...new Set(D.filter(r=>r[0]==y.value).map(r=>r[1]))].sort((a,b)=>b-a);fill(w,v);go()},go=()=>{$("#aw").innerHTML=D.filter(r=>r[0]==y.value&&r[1]==w.value).map(r=>`<div><span>${esc(r[2])}</span><b>${link(r[3])}</b><em>${esc(r[4])}</em></div>`).join("")};y.onchange=ws;w.onchange=go;ws()},
 roster(){const D=data("d"),s=$("#y"),ys=Object.keys(D).reverse();fill(s,ys);const go=()=>table($("#t"),{cols:[{t:"Slot"},{t:"Player"},{t:"Finish at position",f:"i"},{t:"Round drafted",c:1}],rows:D[s.value],nosort:1,limit:40,stick:1});s.onchange=go;go()},
 swap(){const D=data("swd"),s=$("#y"),ys=Object.keys(D).reverse();fill(s,ys);const go=()=>{const[o,n,W]=D[s.value];table($("#sw"),{cols:[{t:"Team",f:"m"},...o.map(m=>({t:m,c:1})),{t:"Average",f:"d1"}],rows:o.map((a,i)=>[a,...W[i].map(w=>`${w}-${n-w}`),W[i].reduce((x,y)=>x+y,0)/o.length]),nosort:1});
   $("#sw").querySelectorAll("tbody tr").forEach((tr,i)=>W[i].forEach((w,j)=>{const t=tr.children[j+1];t.style.cssText=i==j?"outline:2px solid var(--gold);outline-offset:-3px;font-weight:600":heat(w-W[i][i],5)}))};s.onchange=go;go()},
 recs(){const q=$("#q");q.oninput=()=>{const v=q.value.trim().toLowerCase();document.querySelectorAll(".rec").forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(v));document.querySelectorAll("[data-sec]").forEach(s=>{s.hidden=![...s.querySelectorAll(".rec")].some(r=>!r.hidden);if(v)s.open=true})}}
};
(document.body.dataset.page||"").split(" ").forEach(k=>P[k]&&P[k]());
