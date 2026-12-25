{const S=JSON.parse(document.getElementById("datos").textContent),K="wk-"+S.id,form=document.querySelector("form"),paper=document.querySelector(".paper"),keep=document.getElementById("keep");
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const T=S.t||{em:"First, in an emergency",dir:"Address of this house",dir_ph:"12 Harbor Street, corner of Mill Lane",num:"Emergency number",by:"Made free at Wren & Keel",borrar:"Clear everything on this sheet?"},bi=document.getElementById("bi");
const F=[[T.dir,T.dir_ph,1,T.dir_en],[T.num,"911",1,T.num_en]];
let n=0;const all=[];
const field=(box,[label,ph,lines])=>{const d=el("div","f"),l=el("label",0,label),i=el(lines>1?"textarea":"input");i.id="f"+n;l.htmlFor=i.id;i.placeholder=ph;i.maxLength=400;i.autocomplete="off";d.append(l,i);box.append(d);all.push(i);return n++};
const group=(name,fs)=>{const s=el("fieldset");s.append(el("legend",0,name));form.append(s);return fs.map(f=>[f[0],field(s,f),f[2],f[3]])};
const em=group(T.em,F),G=S.sections.map(([t,f,en])=>[t,group(t,f),en]);
const dos=(e,en)=>{if(en&&bi&&bi.checked){const s=el("span","en",en);s.lang="en";e.append(s)}return e};
const pair=(dl,[l,i,lines,en])=>{const v=all[i].value.trim();dl.append(dos(el("dt",0,l),en),el("dd",v?"":"e"+(lines>1?" l":""),v))};
const draw=()=>{paper.replaceChildren(dos(el("p","t",[].concat(S.paper)[0]),[].concat(S.paper)[1]));const e=el("div","em");for(const x of [em[1],em[0]]){const dl=el("dl");pair(dl,x);e.append(dl)}paper.append(e);const g=el("div","g");for(const [t,f,en] of G){const k=el("div","k"),dl=el("dl");k.append(dos(el("b",0,t),en));f.forEach(x=>pair(dl,x));k.append(dl);g.append(k)}paper.append(g,el("p","by",T.by))};
const store=f=>{try{return f()}catch{}};
const save=()=>store(()=>keep.checked?localStorage.setItem(K,JSON.stringify(all.map(i=>i.value))):localStorage.removeItem(K));
const old=store(()=>JSON.parse(localStorage.getItem(K)));if(Array.isArray(old)){keep.checked=true;old.forEach((v,i)=>{if(all[i])all[i].value=v})}
form.oninput=()=>{draw();save()};keep.onchange=save;if(bi)bi.onchange=draw;form.onsubmit=e=>e.preventDefault();
document.getElementById("print").onclick=()=>print();
document.getElementById("clear").onclick=()=>{if(!all.some(i=>i.value)||confirm(T.borrar)){all.forEach(i=>i.value="");draw();save()}};
draw()}
