{const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},MAX=500,KEY="wk-inventory";
const ROOMS={"Living room":["Sofa","Television","Coffee table","Rug","Lamp","Speakers"],"Kitchen":["Refrigerator","Microwave","Cookware","Dishes","Coffee maker","Small appliances"],"Dining room":["Table","Chairs","Glassware","Silverware"],"Bedroom":["Bed and mattress","Dresser","Clothes","Shoes","Jewelry","Bedding"],"Kids’ room":["Bed","Desk","Toys","Clothes","Games"],"Bathroom":["Towels","Hair tools","Electric toothbrush","Cabinet"],"Office":["Laptop","Monitor","Printer","Desk","Office chair","Camera"],"Laundry":["Washer","Dryer","Vacuum","Iron"],"Garage and storage":["Tools","Bicycle","Lawn mower","Camping gear","Sports gear","Holiday decorations"]};
const usd=c=>"$"+(c/100).toLocaleString("en-US",{minimumFractionDigits:c%100?2:0,maximumFractionDigits:2}),many=(n,w,p)=>n+" "+(n==1?w:p||w+"s");
// Money is kept in cents. "" = no value yet; null = not a number we can trust.
window.price=t=>{t=String(t).trim().replace(/^\$\s*/,"");if(!t)return"";if(!/^(\d{1,3}(,\d{3})+|\d+)?(\.\d{1,2})?$/.test(t))return null;const c=Math.round(+t.replace(/,/g,"")*100);return c<=1e9?c:null};
window.inventory=L=>{const rooms=[...new Set([...Object.keys(ROOMS),...L.map(x=>x.r)])].map(r=>{const items=L.filter(x=>x.r===r);return{r,items,total:items.reduce((a,x)=>a+(x.v||0)*x.q,0)}}).filter(g=>g.items.length);return{rooms,total:rooms.reduce((a,g)=>a+g.total,0),count:L.reduce((a,x)=>a+x.q,0),novalue:L.filter(x=>x.v==="").length,noproof:L.filter(x=>!x.ph&&!x.rc).length}};
// Cells that start like a formula get an apostrophe, so a spreadsheet shows them as text.
const cell=v=>{let s=String(v).replace(/[\r\n]+/g," ");if(/^[\s]*[=+\-@]/.test(s))s="'"+s;return/[",]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s},num=c=>c===""?"":(c/100).toFixed(2);
window.toCSV=L=>"\ufeff"+[["Room","Item","Quantity","Cost to replace one (USD)","Total (USD)","Brand, model, serial, date","Photo","Receipt"],...inventory(L).rooms.flatMap(g=>g.items).map(x=>[x.r,x.n,x.q,num(x.v),x.v===""?"":num(x.v*x.q),x.d,x.ph?"Yes":"No",x.rc?"Yes":"No"])].map(r=>r.map(cell).join(",")).join("\r\n")+"\r\n";
window.unpackInv=t=>{try{const[v,L]=JSON.parse(t);if(v!==1||!Array.isArray(L))return null;return L.slice(0,MAX).map(([r,n,q,c,d,ph,rc])=>({r:String(r).slice(0,30),n:String(n).slice(0,80),q:Math.min(999,Math.max(1,q|0)),v:Number.isInteger(c)&&c>=0&&c<=1e9?c:"",d:String(d||"").slice(0,160),ph:!!ph,rc:!!rc})).filter(x=>x.r&&x.n)}catch{return null}};
const pack=L=>JSON.stringify([1,L.map(x=>[x.r,x.n,x.q,x.v,x.d,+x.ph,+x.rc])]);
const it=(r,n,q,v,d,ph,rc)=>({r,n,q,v,d,ph,rc}),sample=()=>[it("Living room","Sofa, three seats",1,90000,"Bought 2023",true,false),it("Living room","Television, 55 inch",1,45000,"Serial on the back",true,true),it("Kitchen","Dinner plates",8,1200,"",false,false),it("Office","Laptop",1,110000,"Work and family photos",false,true)];
let L,ex=false,ed=-1,dirty=false,tm;
try{L=unpackInv(localStorage.getItem(KEY));if(L)$("keep").checked=true}catch{}
if(!L){L=sample();ex=true}
const say=t=>{$("said").textContent=t;clearTimeout(tm);tm=setTimeout(()=>$("said").textContent="",6000)};
const save=()=>{try{if(!$("keep").checked)localStorage.removeItem(KEY);else if(!ex)localStorage.setItem(KEY,pack(L))}catch{$("keep").checked=false;say("This browser will not let us save. Download the spreadsheet to keep your list.")}};
const opts=()=>{const s=$("ir"),v=s.value,all=[...new Set([...Object.keys(ROOMS),...L.map(x=>x.r)])];s.replaceChildren(...[...all.map(r=>[r,r]),["","Another room or place…"]].map(([a,b])=>{const o=el("option",0,b);o.value=a;return o}));s.value=all.includes(v)||(!v&&!$("otro").hidden)?v:all[0]};
const ideas=()=>{const r=$("ir").value;$("otro").hidden=r!=="";$("ideas").replaceChildren(...(ROOMS[r]||[]).map(n=>{const b=el("button",0,n);b.type="button";b.onclick=()=>{$("in").value=n;$("iv").focus()};return b}))};
const draw=()=>{const o=$("out");o.replaceChildren();const R=inventory(L),mine=!ex&&L.length>0;$("acts").hidden=!mine;$("fresh").textContent=ex?"Clear the example and start mine":"Clear everything";$("fresh").hidden=!ex&&!L.length;
if(ex)o.append(el("p","tag","Example. Your first item replaces it."));
if(!L.length){o.append(el("p","big","Your list is empty."),el("p","sub","Start with the room you are sitting in."));return}
const big=el("div","big");big.append(el("p","total",usd(R.total)),el("p","sub",`to replace ${many(R.count,"thing")} in ${many(R.rooms.length,"room")}, by your estimates`));o.append(big);
if(R.novalue)o.append(el("p","sub",`${many(R.novalue,"entry","entries")} with no value yet. Not counted in the total.`));
if(R.noproof)o.append(el("p","sub",`${many(R.noproof,"entry","entries")} without a photo or receipt.`));
const rest=Object.keys(ROOMS).filter(r=>!L.some(x=>x.r===r));if(rest.length)o.append(el("p","sub nop",`Nothing yet for: ${rest.join(", ")}.`));
const day=el("p","solo sub","Printed "+new Date().toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"}));o.append(day);
R.rooms.forEach(g=>{const t=el("table"),c=el("caption"),hd=el("thead"),h=el("tr"),tb=el("tbody");c.append(el("span",0,g.r),el("span",0,usd(g.total)));["Item","Qty","Value"].forEach(x=>{const th=el("th",0,x);th.scope="col";h.append(th)});hd.append(h);
g.items.forEach(x=>{const r=el("tr"),th=el("th"),i=L.indexOf(x);th.scope="row";let n;if(ex)n=el("strong",0,x.n);else{n=el("button","it",x.n);n.type="button";n.setAttribute("aria-label",`Edit ${x.n}, ${g.r}`);n.onclick=()=>edit(i)}
th.append(n,el("small",0,[x.d,x.v!==""&&x.q>1?usd(x.v)+" each":"",[x.ph&&"Photo",x.rc&&"Receipt"].filter(Boolean).join(" and ")||"No photo or receipt"].filter(Boolean).join(" · ")));r.append(th,el("td",0,x.q),el("td",0,x.v===""?"—":usd(x.v*x.q)));tb.append(r)});t.append(c,hd,tb);o.append(t)})};
const reset=()=>{ed=-1;["in","iv","id"].forEach(i=>$(i).value="");$("iq").value="1";$("ph").checked=$("rc").checked=false;$("err").textContent="";$("ft").textContent="Add something you own";$("save").textContent="Add to the list";$("cancel").hidden=$("del").hidden=true};
const edit=i=>{ed=i;const x=L[i];opts();$("ir").value=x.r;ideas();$("in").value=x.n;$("iq").value=x.q;$("iv").value=x.v===""?"":num(x.v).replace(/\.00$/,"");$("id").value=x.d;$("ph").checked=x.ph;$("rc").checked=x.rc;$("err").textContent="";$("ft").textContent="Edit item";$("save").textContent="Save changes";$("cancel").hidden=$("del").hidden=false;$("ft").scrollIntoView({block:"start"});$("in").focus({preventScroll:true})};
const changed=()=>{dirty=true;save();opts();ideas();draw()};
$("f").onsubmit=e=>{e.preventDefault();const r=($("ir").value||$("io").value).trim(),n=$("in").value.trim(),qt=$("iq").value.trim(),v=price($("iv").value),fail=(t,f)=>{$("err").textContent=t;f.focus()};
if(!r)return fail("Name the room or place.",$("io"));if(!n)return fail("Write what it is.",$("in"));if(!/^\d{1,3}$/.test(qt)||!+qt)return fail("How many: a whole number from 1 to 999.",$("iq"));if(v===null)return fail("Write the cost like 1200 or 1,200.50, or leave it empty.",$("iv"));
if(ex){L=[];ex=false}if(ed<0&&L.length>=MAX)return fail(`The list holds up to ${MAX} entries. Download it, then start a new one.`,$("in"));
const x=it(r,n,+qt,v,$("id").value.trim(),$("ph").checked,$("rc").checked),was=ed;was<0?L.push(x):L[was]=x;reset();$("io").value="";opts();$("ir").value=r;changed();say(was<0?`Added: ${n}.`:`Saved: ${n}.`);$("in").focus()};
$("cancel").onclick=()=>{reset();$("in").focus()};$("del").onclick=()=>{const n=L[ed].n;if(!confirm(`Delete ${n}?`))return;L.splice(ed,1);reset();changed();say(`Deleted: ${n}.`);$("in").focus()};
$("ir").onchange=()=>{ideas();if(!$("ir").value)$("io").focus()};
$("keep").onchange=()=>{save();if($("keep").checked&&!ex)say("Saved on this device. Do not use this on a shared computer.")};
$("fresh").onclick=()=>{if(!ex&&!confirm("Clear the whole list?"))return;L=[];ex=false;dirty=false;reset();save();opts();ideas();draw();$("in").focus()};
$("csv").onclick=()=>{const a=el("a");a.href=URL.createObjectURL(new Blob([toCSV(L)],{type:"text/csv;charset=utf-8"}));a.download="home-inventory.csv";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);dirty=false;say("Downloaded. Keep a copy outside the house.")};
$("imp").onclick=()=>print();
addEventListener("beforeunload",e=>{if(dirty&&!ex&&L.length&&!$("keep").checked){e.preventDefault();e.returnValue=""}});
opts();ideas();draw()}
