{const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const num=v=>{v=String(v).trim();if(/^\D*\d+,\d{1,2}$/.test(v))v=v.replace(",",".");return Math.min(1e7,Math.max(0,parseFloat(v.replace(/[^0-9.]/g,""))||0))};
// people: {name,income,pays,hours}. Works in cents so the totals always match.
window.split=(P,rate,byIncome)=>{const inc=P.reduce((a,p)=>a+p.income,0),useInc=byIncome&&inc>0,put=P.map(p=>Math.round(p.pays*100)+Math.round(p.hours*rate*100)),tot=put.reduce((a,b)=>a+b,0);
const w=P.map(p=>useInc?p.income/inc:1/P.length);let left=tot;const fair=w.map((x,i)=>{const v=i==P.length-1?left:Math.min(left,Math.round(tot*x));left-=v;return v});
const d=put.map((v,i)=>v-fair[i]),pay=[];const deb=[],cre=[];d.forEach((v,i)=>v<0?deb.push([i,-v]):v>0&&cre.push([i,v]));
for(let a=0,b=0;a<deb.length&&b<cre.length;){const m=Math.min(deb[a][1],cre[b][1]);pay.push([deb[a][0],cre[b][0],m]);deb[a][1]-=m;cre[b][1]-=m;if(!deb[a][1])a++;if(!cre[b][1])b++}
return{put,fair,w,tot,pay,useInc}};
const list=$("people"),f=document.querySelector("form");let k=0;
const add=(v={})=>{if(list.children.length>7)return;const r=el("div","p"),id=k++;for(const[key,lab,ph]of[["name","Name","Name"],["pays","Pays per month","0"],["hours","Hours of care per month","0"],["income","Take-home pay per month","0"]]){const d=el("div","f "+key),l=el("label",0,lab),i=el("input");i.id=key+id;l.htmlFor=i.id;i.name=key;i.placeholder=ph;i.value=v[key]??"";i.maxLength=key=="name"?30:12;i.autocomplete="off";if(key!="name")i.inputMode="decimal";d.append(l,i);r.append(d)}const x=el("button","rm","Remove");x.type="button";x.onclick=()=>{if(list.children.length>2){r.remove();draw();$("add").focus()}};r.append(x);list.append(r)};
const money=c=>(c/100).toLocaleString("en-US",{minimumFractionDigits:0,maximumFractionDigits:c%100?2:0});
let text="";
const draw=()=>{const by=f.elements.how.value=="income";f.classList.toggle("inc",by);const P=[...list.children].map((r,i)=>({name:r.querySelector("[name=name]").value.trim()||"Person "+(i+1),pays:num(r.querySelector("[name=pays]").value),hours:num(r.querySelector("[name=hours]").value),income:num(r.querySelector("[name=income]").value)}));
const rate=num($("rate").value),R=split(P,rate,by),o=$("out");[...list.children].forEach(r=>r.querySelector(".rm").hidden=list.children.length<3);$("add").hidden=list.children.length>7;o.replaceChildren();
if(!R.tot){o.append(el("p","big","Add what each person pays, or the hours they give."));text="";$("acts").hidden=true;return}$("acts").hidden=false;
const L=R.pay.map(([a,b,m])=>`${P[a].name} gives ${P[b].name} ${money(m)} a month`);const big=el("div","big");(L.length?L:["Everyone is already doing their share."]).forEach(x=>big.append(el("p",0,x)));o.append(big);
if(by&&!R.useInc)o.append(el("p","note","No take-home pay entered yet, so this is an equal split."));
const t=el("table"),h=el("tr");["","Share","Fair share","Puts in now"].forEach(x=>{const c=el("th",0,x);c.scope="col";h.append(c)});t.append(h);P.forEach((p,i)=>{const r=el("tr"),n=el("th",0,p.name);n.scope="row";r.append(n);[Math.round(R.w[i]*1000)/10+"%",money(R.fair[i]),money(R.put[i])].forEach(x=>r.append(el("td",0,x)));t.append(r)});o.append(t);
o.append(el("p","note",`Total: ${money(R.tot)} a month${rate?`, counting each hour of care as ${money(rate*100)}`:". Hours are not counted because an hour is set to 0"}.`));
if(rate&&P.some(p=>p.hours)&&R.pay.length){const s=el("section","si"),v=[rate/2,rate*1.5].map(r=>Math.round(r*100)/100);s.append(el("h3",0,"If an hour counted differently"));for(const r of v){const Q=split(P,r,by);const q=el("p");q.append(el("strong",0,`At ${money(Math.round(r*100))} an hour: `),Q.pay.length?Q.pay.map(([a,b,m])=>`${P[a].name} gives ${P[b].name} ${money(m)}`).join(", ")+".":"nobody owes anything.");s.append(q)}o.append(s)}
const most=P.reduce((a,p,i)=>p.hours>P[a].hours?i:a,0),hrs=P.reduce((a,p)=>a+p.hours,0),n=el("section","si");n.append(el("h3",0,"What to do with this"));
if(!R.pay.length)n.append(el("p",0,"Nothing has to change. Agree on when you will look at it again, for example in three months."));
else{n.append(el("p",0,"Before sending it, ask each person whether their own numbers are right. Then agree on one month to try it."));if(hrs>0&&P[most].hours/hrs>.6&&P.length>1)n.append(el("p",0,`${P[most].name} gives ${Math.round(P[most].hours/hrs*100)}% of the hours. Money may not be what helps most: ask which hours someone else could take.`))}o.append(n);
text=["How we could split the care, per month",...L.length?L:["Everyone is already doing their share."],"",...P.map((p,i)=>`${p.name}: ${Math.round(R.w[i]*1000)/10}% share, fair share ${money(R.fair[i])}, puts in ${money(R.put[i])} now`),"",`Total ${money(R.tot)}. ${rate?`An hour of care counts as ${money(rate*100)}.`:"Hours are not counted."}`,R.useInc?"Split by take-home pay.":"Split equally."].join("\n")};
add({name:"Ana",pays:200,hours:40,income:4200});add({name:"Ben",pays:500,hours:4,income:6800});add({name:"Cory",pays:0,hours:0,income:3000});
$("add").onclick=()=>{add();draw();list.lastChild.querySelector("input").focus()};f.oninput=f.onchange=draw;f.onsubmit=e=>e.preventDefault();
$("copy").onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(text)}catch{ok=false}$("copied").textContent=ok?"Copied. Paste it in the family chat.":"Copying is blocked here. Select the text above instead.";setTimeout(()=>$("copied").textContent="",5000)};
$("save").onclick=()=>{$("when").textContent="Worked out on "+new Date().toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"})+" with the numbers the family entered. A starting point, not a rule.";print()};
draw()}
