{const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},DAY=864e5;
const utc=(y,m,d)=>new Date(Date.UTC(y,m,d)),iso=d=>d.toISOString().slice(0,10),plus=(d,n)=>new Date(+d+n*DAY);
const nth=(y,m,wd,n)=>{const f=utc(y,m,1);return plus(f,(wd-f.getUTCDay()+7)%7+(n-1)*7)},last=(y,m,wd)=>{const f=utc(y,m+1,0);return plus(f,-((f.getUTCDay()-wd+7)%7))};
const HOL=[["New Year’s Day",y=>utc(y,0,1)],["Mother’s Day",y=>nth(y,4,0,2)],["Memorial Day",y=>last(y,4,1)],["Father’s Day",y=>nth(y,5,0,3)],["July 4",y=>utc(y,6,4)],["Labor Day",y=>nth(y,8,1,1)],["Thanksgiving",y=>nth(y,10,4,4)],["Christmas Eve",y=>utc(y,11,24)],["Christmas Day",y=>utc(y,11,25)]];
// P: [{name,w}], start: "YYYY-MM-DD", weeks, on: set of holiday indexes. Returns turns sorted by date.
window.turns=(P,start,weeks,on)=>{const s=new Date(start+"T00:00:00Z"),end=plus(s,weeks*7),y0=s.getUTCFullYear(),H={},out=[];
for(let y=y0;y<=end.getUTCFullYear();y++)HOL.forEach(([n,f],i)=>{const d=f(y);if(on.has(i)&&d>=s&&d<end)H[iso(d)]={n,who:(i+y-y0)%P.length}});
const cur=P.map(()=>0),sum=P.reduce((a,p)=>a+p.w,0);
for(let d=plus(s,(6-s.getUTCDay()+7)%7);d<end;d=plus(d,7)){const a=H[iso(d)],b=H[iso(plus(d,1))];
if(a&&b&&a.who!==b.who){out.push({from:d,days:1,who:a.who,note:a.n,h:1,we:.5},{from:plus(d,1),days:1,who:b.who,note:b.n,h:1,we:.5});continue}
if(a||b){out.push({from:d,days:2,who:(a||b).who,note:[a&&a.n,b&&b.n].filter(Boolean).join(", "),h:(a?1:0)+(b?1:0),we:1});continue}
P.forEach((p,i)=>cur[i]+=p.w);const w=cur.indexOf(Math.max(...cur));cur[w]-=sum;out.push({from:d,days:2,who:w,note:"",h:0,we:1})}
for(const k in H){const d=new Date(k+"T00:00:00Z");if(d.getUTCDay()%6)out.push({from:d,days:1,who:H[k].who,note:H[k].n,h:1,we:0})}
return out.sort((a,b)=>a.from-b.from)};
const es=s=>s.replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,"),fold=l=>{const e=new TextEncoder();let o="",n=0;for(const c of l){const k=e.encode(c).length;if(n+k>74){o+="\r\n ";n=1}o+=c;n+=k}return o};
window.ics=(T,P,now=new Date())=>["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Wren & Keel//Visit schedule//EN","CALSCALE:GREGORIAN",...T.flatMap(t=>["BEGIN:VEVENT",`UID:${iso(t.from)}-${t.who}@wrenandkeel`,"DTSTAMP:"+now.toISOString().replace(/[-:]|\.\d+/g,""),"DTSTART;VALUE=DATE:"+iso(t.from).replace(/-/g,""),"DTEND;VALUE=DATE:"+iso(plus(t.from,t.days)).replace(/-/g,""),"SUMMARY:"+es(`${P[t.who].name} visits${t.note?` (${t.note})`:""}`),"TRANSP:TRANSPARENT","END:VEVENT"]),"END:VCALENDAR"].map(fold).join("\r\n")+"\r\n";
const f=document.querySelector("form"),list=$("people");let id=0,all=false,T=[],P=[];
const fmt=(d,o)=>d.toLocaleDateString("en-US",{timeZone:"UTC",...o}),when=t=>t.days==1?fmt(t.from,{weekday:"short",month:"short",day:"numeric"}):`${fmt(t.from,{month:"short",day:"numeric"})} to ${fmt(plus(t.from,1),t.from.getUTCMonth()==plus(t.from,1).getUTCMonth()?{day:"numeric"}:{month:"short",day:"numeric"})}`;
const add=(name="",w=1)=>{if(list.children.length>5)return;const r=el("div","p"),n=id++;const a=el("div","f"),la=el("label",0,"Name"),ia=el("input");ia.id="n"+n;la.htmlFor=ia.id;ia.name="name";ia.value=name;ia.maxLength=30;ia.autocomplete="off";a.append(la,ia);
const b=el("div","f"),lb=el("label",0,"Weekends"),s=el("select");s.id="w"+n;lb.htmlFor=s.id;s.name="w";[[2,"Twice as many"],[1,"A regular share"]].forEach(([v,t])=>{const o=el("option",0,t);o.value=v;s.append(o)});s.value=w;b.append(lb,s);
const x=el("button","rm","Remove");x.type="button";x.onclick=()=>{r.remove();draw();$("add").focus()};r.append(a,b,x);list.append(r)};
HOL.forEach(([n],i)=>{const l=el("label","keep"),c=el("input");c.type="checkbox";c.name="h";c.value=i;c.checked=true;l.append(c,n);$("hol").append(l)});
const draw=()=>{const rows=[...list.children];P=rows.map((r,i)=>({name:r.querySelector("input").value.trim()||"Person "+(i+1),w:+r.querySelector("select").value}));rows.forEach(r=>r.querySelector(".rm").hidden=rows.length<3);$("add").hidden=rows.length>5;
const on=new Set([...f.querySelectorAll("[name=h]:checked")].map(c=>+c.value)),v=$("start").value,ok=/^20\d\d-\d\d-\d\d$/.test(v);const o=$("out");o.replaceChildren();$("acts").hidden=!ok;if(!ok){o.append(el("p","big","Choose a start date."));T=[];return}
T=turns(P,v,+$("weeks").value,on);const next=T[0];o.append(el("p","big",`${P[next.who].name} goes first: ${when(next)}.`));
const c=el("table"),h=el("tr");["","Weekends","Holidays"].forEach(x=>{const t=el("th",0,x);t.scope="col";h.append(t)});c.append(h);P.forEach((p,i)=>{const r=el("tr"),t=el("th",0,p.name);t.scope="row";const m=T.filter(x=>x.who==i);r.append(t,el("td",0,String(m.reduce((a,x)=>a+x.we,0)).replace(".5","½").replace(/^0½/,"½")),el("td",0,m.reduce((a,x)=>a+x.h,0)));c.append(r)});o.append(c);
const l=el("ol","turnos");let mon="";T.forEach((t,i)=>{const M=fmt(t.from,{month:"long",year:"numeric"});const li=el("li",!all&&i>9?"mas":"");if(M!=mon){li.append(el("b","mes",M));mon=M}const q=el("div");q.append(el("span",0,when(t)),el("strong",0,P[t.who].name));if(t.note)q.append(el("em",0,t.note));li.append(q);l.append(li)});o.append(l);$("todo").hidden=all||T.length<11;$("todo").textContent=`Show all ${T.length} turns`;
history.replaceState(null,"","#"+new URLSearchParams({s:v,w:$("weeks").value,h:[...on].join("."),p:P.map(p=>p.w+p.name).join("|")}))};
const say=(t)=>{$("copied").textContent=t;setTimeout(()=>$("copied").textContent="",6000)};
const q=new URLSearchParams(location.hash.slice(1)),pp=(q.get("p")||"").split("|").filter(x=>/^[12]/.test(x)).slice(0,6);
if(pp.length>1){pp.forEach(x=>add(x.slice(1,31),+x[0]));if(["13","26","52"].includes(q.get("w")))$("weeks").value=q.get("w");const hs=(q.get("h")||"").split(".");f.querySelectorAll("[name=h]").forEach(c=>c.checked=hs.includes(c.value));$("start").value=q.get("s")||""}
else{["Ana","Ben","Cory"].forEach(n=>add(n))}
if(!$("start").value){const n=new Date();$("start").value=iso(utc(n.getFullYear(),n.getMonth(),n.getDate()))}
$("add").onclick=()=>{add();draw();list.lastChild.querySelector("input").focus()};f.oninput=f.onchange=draw;f.onsubmit=e=>e.preventDefault();$("todo").onclick=()=>{all=true;draw()};
$("cal").onclick=()=>{const a=el("a");a.href=URL.createObjectURL(new Blob([ics(T,P)],{type:"text/calendar"}));a.download="family-visits.ics";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);say("Open the file to add the turns to your calendar.")};
$("link").onclick=async()=>{try{await navigator.clipboard.writeText(location.href);say("Link copied. Whoever opens it sees this same schedule.")}catch{say("Copy the address from your browser’s address bar.")}};
$("imp").onclick=()=>{all=true;draw();print()};draw()}
