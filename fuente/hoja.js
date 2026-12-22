{const S=JSON.parse(document.getElementById("datos").textContent),K="wk-"+S.id,form=document.querySelector("form"),paper=document.querySelector(".paper"),keep=document.getElementById("keep");
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const F=[["Address of this house","12 Harbor Street, corner of Mill Lane",1],["Emergency number","911",1]];
let n=0;const all=[];
const field=(box,[label,ph,lines])=>{const d=el("div","f"),l=el("label",0,label),i=el(lines>1?"textarea":"input");i.id="f"+n;l.htmlFor=i.id;i.placeholder=ph;i.maxLength=400;i.autocomplete="off";d.append(l,i);box.append(d);all.push(i);return n++};
const group=(name,fs)=>{const s=el("fieldset");s.append(el("legend",0,name));form.append(s);return fs.map(f=>[f[0],field(s,f),f[2]])};
const em=group("First, in an emergency",F),G=S.sections.map(([t,f])=>[t,group(t,f)]);
const pair=(dl,[l,i,lines])=>{const v=all[i].value.trim();dl.append(el("dt",0,l),el("dd",v?"":"e"+(lines>1?" l":""),v))};
const draw=()=>{paper.replaceChildren(el("p","t",S.paper));const e=el("div","em");for(const x of [em[1],em[0]]){const dl=el("dl");pair(dl,x);e.append(dl)}paper.append(e);const g=el("div","g");for(const [t,f] of G){const k=el("div","k"),dl=el("dl");k.append(el("b",0,t));f.forEach(x=>pair(dl,x));k.append(dl);g.append(k)}paper.append(g,el("p","by","Made free at Wren & Keel"))};
const store=f=>{try{return f()}catch{}};
const save=()=>store(()=>keep.checked?localStorage.setItem(K,JSON.stringify(all.map(i=>i.value))):localStorage.removeItem(K));
const old=store(()=>JSON.parse(localStorage.getItem(K)));if(Array.isArray(old)){keep.checked=true;old.forEach((v,i)=>{if(all[i])all[i].value=v})}
form.oninput=()=>{draw();save()};keep.onchange=save;form.onsubmit=e=>e.preventDefault();
document.getElementById("print").onclick=()=>print();
document.getElementById("clear").onclick=()=>{if(!all.some(i=>i.value)||confirm("Clear everything on this sheet?")){all.forEach(i=>i.value="");draw();save()}};
draw()}
