{const S=JSON.parse(document.getElementById("datos").textContent),K="wk-"+S.id,form=document.querySelector("form"),paper=document.querySelector(".paper"),keep=document.getElementById("keep");
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const T=S.t||{em:"First, in an emergency",dir:"Address of this house",dir_ph:"12 Harbor Street, corner of Mill Lane",num:"Emergency number",by:"Made free at Wren & Keel",borrar:"Clear everything on this sheet?",send:"Send as a message",copied:"Copied. Paste it into a text or an email.",none:"Fill in at least one line first.",blocked:"Copying is blocked here. Print it instead.",blank:"Blank sheet"},bi=document.getElementById("bi");
const F=[[T.dir,T.dir_ph,1,T.dir_en],[T.num,"911",1,T.num_en]];
let n=0,N=1,at=0;const all=[],ri=S.sections.findIndex(x=>x[3]),R=ri<0?null:S.sections[ri][3],L=R?S.sections[ri][1].length:0;
const field=(box,[label,ph,lines])=>{const d=el("div","f"),l=el("label",0,label),i=el(lines>1?"textarea":"input");i.id="f"+n;l.htmlFor=i.id;i.placeholder=ph;i.maxLength=400;i.autocomplete="off";d.append(l,i);box.append(d);all.push(i);return n++};
const group=(name,fs)=>{const s=el("fieldset");s.append(el("legend",0,name));form.append(s);return fs.map(f=>[f[0],field(s,f),f[2],f[3]])};
let em,G;
// Sección que se repite (una por animal): [título, campos, en, {one,add,rm,max,ph,old}]. El primer campo es el nombre y encabeza la ficha impresa.
const build=v=>{form.replaceChildren();n=0;all.length=0;em=group(T.em,F);G=S.sections.flatMap(([t,f,en,r])=>{if(!r)return[[t,group(t,f),en]];at=n;const o=[];for(let k=0;k<N;k++){const g=group(r.one+" "+(k+1),f.map((x,i)=>[x[0],k?k===1?r.ph[i]:"":x[1],x[2]]));if(k){const b=el("button","rm",r.rm+" "+r.one.toLowerCase()+" "+(k+1));b.type="button";b.onclick=()=>{const v=vals(),lleno=v.slice(at+k*L,at+(k+1)*L).some(x=>x.trim());if(lleno&&!confirm(r.sure))return;v.splice(at+k*L,L);N--;build(v);draw();save();document.getElementById("add").focus()};form.lastChild.append(b)}o.push([r.one+" "+(k+1),g,en,1])}
if(N<r.max){const b=el("button","btn alt",r.add);b.type="button";b.id="add";b.onclick=()=>{const v=vals();v.splice(at+N*L,0,...Array(L).fill(""));N++;build(v);draw();save();all[at+(N-1)*L].focus()};const d=el("div","mas1");d.append(b);form.append(d)}else{const d=el("p","note",r.full);d.id="add";d.tabIndex=-1;form.append(d)}return o});if(v)v.forEach((x,i)=>{if(all[i])all[i].value=x})};
const vals=()=>all.map(i=>i.value);build();
const head=([t,f,,r])=>r&&all[f[0][1]].value.trim()||t;
const dos=(e,en)=>{if(en&&bi&&bi.checked){const s=el("span","en",en);s.lang="en";e.append(s)}return e};
const pair=(dl,[l,i,lines,en])=>{const v=all[i].value.trim();dl.append(dos(el("dt",0,l),en),el("dd",v?"":"e"+(lines>1?" l":""),v))};
const draw=()=>{paper.classList.toggle("fichas",!!R);paper.classList.toggle("muchos",N>1);paper.replaceChildren(dos(el("p","t",[].concat(S.paper)[0]),[].concat(S.paper)[1]));const e=el("div","em");for(const x of [em[1],em[0]]){const dl=el("dl");pair(dl,x);e.append(dl)}paper.append(e);const g=el("div","g");for(const x of G){const [,f,en]=x,t=head(x),k=el("div","k"),dl=el("dl");k.append(dos(el("b",0,t),en));f.forEach((y,i)=>{if(i||!x[3]||!all[y[1]].value.trim())pair(dl,y)});k.append(dl);g.append(k)}paper.append(g,el("p","by",T.by))};
const store=f=>{try{return f()}catch{}};
const save=()=>store(()=>keep.checked?localStorage.setItem(K,JSON.stringify(R?{n:N,v:vals()}:vals())):localStorage.removeItem(K));
let old=store(()=>JSON.parse(localStorage.getItem(K)));if(R&&Array.isArray(old))old={n:1,v:R.old.map(i=>i<0?"":old[i]||"")};if(R&&old&&Array.isArray(old.v)){N=Math.min(R.max,Math.max(1,old.n|0));keep.checked=true;build(old.v)}else if(Array.isArray(old)){keep.checked=true;build(old)}
form.oninput=()=>{draw();save()};keep.onchange=save;if(bi)bi.onchange=draw;form.onsubmit=e=>e.preventDefault();
document.getElementById("print").onclick=()=>print();
document.getElementById("clear").onclick=()=>{if(!all.some(i=>i.value)||confirm(T.borrar)){N=1;build();draw();save()}};
const said=document.getElementById("said"),send=document.getElementById("send"),tel=matchMedia("(pointer:coarse)").matches&&!!navigator.share;let tm;
const say=t=>{said.textContent=t;clearTimeout(tm);tm=setTimeout(()=>said.textContent="",6000)};
const tt=(a,en)=>en&&bi&&bi.checked?a+" / "+en:a;
const message=()=>{const part=(t,f)=>{const L=f.map(([l,i,,en])=>[tt(l,en),all[i].value.trim()]).filter(x=>x[1]).map(([l,v])=>l+(v.includes("\n")?":\n":": ")+v);return L.length?[t.toUpperCase()+"\n"+L.join("\n")]:[]};
const B=[...part(tt(T.em,T.em_en),[em[1],em[0]]),...G.flatMap(x=>part(tt(head(x),x[2]),x[3]&&all[x[1][0][1]].value.trim()&&x[1].slice(1).some(y=>all[y[1]].value.trim())?x[1].slice(1):x[1]))];return B.length?[tt(...[].concat(S.paper)),...B,T.blank+": "+location.origin+location.pathname].join("\n\n"):""};
if(tel)send.textContent=T.send;
send.onclick=async()=>{said.textContent="";const text=message();if(!text){say(T.none);all[0].focus();return}
if(tel)try{await navigator.share({text});return}catch(e){if(e.name==="AbortError")return}
try{await navigator.clipboard.writeText(text);say(T.copied)}catch{say(T.blocked)}};
draw()}
