{const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const num=v=>Math.min(1e9,Math.max(0,parseFloat(String(v).replace(/[^0-9.]/g,""))||0));
// people: {keeps,got,paid}. Cents. get[i]>0 receives money, <0 puts money in. Sum of get == cash - debts, always.
window.estate=(P,cash,debts)=>{const c=x=>Math.round(x*100),has=P.map(p=>c(p.keeps)+c(p.got)-c(p.paid)),free=c(cash)-c(debts),tot=free+has.reduce((a,b)=>a+b,0);
const base=Math.floor(tot/P.length),extra=tot-base*P.length,fair=P.map((_,i)=>base+(i<extra?1:0));return{has,free,tot,fair,get:fair.map((f,i)=>f-has[i])}};
const list=$("people"),f=document.querySelector("form");let k=0;
const add=(v={})=>{if(list.children.length>7)return;const r=el("div","p"),id=k++;for(const[key,lab,ph]of[["name","Name","Name"],["keeps","Keeps (house, car…)","0"],["got","Already received","0"],["paid","Paid for the estate","0"]]){const d=el("div","f "+key),l=el("label",0,lab),i=el("input");i.id=key+id;l.htmlFor=i.id;i.name=key;i.placeholder=ph;i.value=v[key]??"";i.maxLength=key=="name"?30:13;i.autocomplete="off";if(key!="name")i.inputMode="decimal";d.append(l,i);r.append(d)}const x=el("button","rm","Remove");x.type="button";x.onclick=()=>{if(list.children.length>2){r.remove();draw();$("add").focus()}};r.append(x);list.append(r)};
const money=c=>(c<0?"-":"")+(Math.abs(c)/100).toLocaleString("en-US",{minimumFractionDigits:c%100?2:0,maximumFractionDigits:2});
let text="";
const draw=()=>{const g=(r,n)=>r.querySelector(`[name=${n}]`).value,P=[...list.children].map((r,i)=>({name:g(r,"name").trim()||"Person "+(i+1),keeps:num(g(r,"keeps")),got:num(g(r,"got")),paid:num(g(r,"paid"))}));
const R=estate(P,num($("cash").value),num($("debts").value)),o=$("out");[...list.children].forEach(r=>r.querySelector(".rm").hidden=list.children.length<3);$("add").hidden=list.children.length>7;o.replaceChildren();
if(R.tot<=0){const none=!R.free&&R.has.every(x=>!x);o.append(el("p","big",none?"Add what is in the estate.":"The bills are more than the estate holds."));if(!none)o.append(el("p","note","Do not divide anything yet. Speak to a probate attorney: who gets paid first is set by law."));text="";$("copy").hidden=true;return}$("copy").hidden=false;
const L=P.map((p,i)=>R.get[i]<0?`${p.name} puts in ${money(-R.get[i])}`:R.get[i]>0?`${p.name} receives ${money(R.get[i])}`:`${p.name} is already even`);const big=el("div","big");L.forEach(x=>big.append(el("p",0,x)));o.append(big);
const t=el("table"),h=el("tr");["","Equal share","Has already"].forEach(x=>{const c=el("th",0,x);c.scope="col";h.append(c)});t.append(h);P.forEach((p,i)=>{const r=el("tr"),n=el("th",0,p.name);n.scope="row";r.append(n);[money(R.fair[i]),money(R.has[i])].forEach(x=>r.append(el("td",0,x)));t.append(r)});o.append(t);
o.append(el("p","note",`Total to share: ${money(R.tot)}. “Has already” is what each person keeps or received, minus what they paid.`));
text=["How the estate could be divided equally",...L,"",...P.map((p,i)=>`${p.name}: equal share ${money(R.fair[i])}, has already ${money(R.has[i])}`),"",`Total to share ${money(R.tot)}. A starting point, not legal advice.`].join("\n")};
add({name:"Ana",keeps:240000,got:0,paid:0});add({name:"Ben",keeps:0,got:10000,paid:0});add({name:"Cory",keeps:0,got:0,paid:8000});
$("add").onclick=()=>{add();draw();list.lastChild.querySelector("input").focus()};f.oninput=f.onchange=draw;f.onsubmit=e=>e.preventDefault();
$("copy").onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(text)}catch{ok=false}$("copied").textContent=ok?"Copied. Paste it in the family chat.":"Copying is blocked here. Select the text above instead.";setTimeout(()=>$("copied").textContent="",5000)};
draw()}
