"""Three products that stay hidden until their switch in config.json ("nuevos") is true: sales page, free calculator, free guide, home card, menu, footer and cross links.
Pictures and calculators in nuevos/ are brought in by ../traer-nuevos.py. Standard library only."""
import html, json, re, shutil
from pathlib import Path
K={"bills-by-payday":"3","resale-ledger":"4","headcount-wedding-planner":"5"}
NOM={"3":"Bills by Payday","4":"The Resale Ledger","5":"Headcount Wedding Planner"}
LICENCIA={"3":"You keep the files.","4":"One seller, for their own shop.","5":"You keep the files."}
CALC={"bills-by-payday":"which-paycheck-pays-it","resale-ledger":"resale-profit-calculator","headcount-wedding-planner":"one-more-guest"}
FILA={"bills-by-payday":("Which paycheck pays it?","Your bills, matched to your paydays"),"resale-ledger":("What did I really keep?","One resale, after the fee and the postage"),"headcount-wedding-planner":("What does one more guest cost?","A wedding quote, with service charge and tax")}
TARJETA={"bills-by-payday":("Which paycheck pays which bill, and what is left to live on.","bbp-left","Left to live on: $1,682, from the filled-in example"),
 "resale-ledger":("What you kept on every item you resell, after fees and postage.","rl-hero","Inventory sheet with what was kept on each item, from the filled-in example"),
 "headcount-wedding-planner":("What every guest really costs, and who sits where.","hwp-one","One more guest costs $304.24, from the filled-in example")}
VENTA={
 "bills-by-payday":dict(cls="v-bbp",tema="#1F4D45",title="Bills by Payday: Paycheck Planner Spreadsheet, Excel and Google Sheets",
  desc="A paycheck planner spreadsheet for weekly, biweekly, twice-monthly or monthly pay. See which check covers each bill and what is left. ${P}, one payment.",
  eye="Paycheck planner for Excel and Google Sheets",h1="Know which paycheck pays which bill",
  lead="Bills come by the month. Paychecks often don’t. Enter both once, and see what each check covers and what’s left to live on.",sec="Follow one payday",
  ld="Paycheck planner spreadsheet for Excel and Google Sheets, with a filled-in example and a one-page guide.",img=["pins/bp3.png","img/bbp-payday.webp"]),
 "resale-ledger":dict(cls="v-rl",tema="#EEF3F0",title="The Resale Ledger: Reseller Spreadsheet for eBay, Poshmark and More",
  desc="A reseller spreadsheet for Excel and Google Sheets. See what you kept on every item after fees, postage and what you paid. ${P}, one payment.",
  eye="Resale tracker for Excel and Google Sheets",h1="Know what you actually kept",
  lead="For people who resell on eBay, Poshmark, Mercari, Depop or Etsy. It takes the fee, the postage and what you paid off every sale.",sec="See one sale",
  ld="Reseller spreadsheet for Excel and Google Sheets, with a filled-in example year and a one-page guide.",img=["pins/rl1.png","img/rl-items.webp"]),
 "headcount-wedding-planner":dict(cls="v-hwp",tema="#F4B73F",title="Headcount Wedding Planner: Budget, Guest List and Seating Spreadsheet",
  desc="A wedding budget and guest list spreadsheet that shows what one more guest really costs, plus a drag-and-drop seating map. ${P}, one payment.",
  eye="Wedding planner for Excel and Google Sheets",h1="See what every guest really costs",
  lead="Mark a guest yes, no or maybe and your total moves with it, tax and service charge included. For couples still deciding the list.",sec="See the math",
  ld="Wedding budget, guest list and seating planner for Excel and Google Sheets, with a filled-in example and a seating map that runs in the browser.",img=["pins/hw1.png","img/hwp-two.webp"])}
OG={"bills-by-payday":"pins/bp1.png","resale-ledger":"pins/rl1.png","headcount-wedding-planner":"pins/hw1.png"}
D=Path(__file__).resolve().parent/"nuevos"
GUIA=json.loads((D/"guias"/"guias.json").read_text("utf8"))
def activos(C): return [s for s in K if C.get("nuevos",{}).get(s)]
def limpia(O):  # only what this file generates, so switching a product off leaves nothing behind
    for s in K: shutil.rmtree(O/s,ignore_errors=True); shutil.rmtree(O/CALC[s],ignore_errors=True); [(O/"img"/f.name).unlink(missing_ok=True) for f in (D/"img"/s).glob("*.webp")]
    for g in GUIA.values(): shutil.rmtree(O/g["ruta"],ignore_errors=True)
    for f in ("nuevos.css","guias.css","guias.js"): (O/f).unlink(missing_ok=True)
def guias(NV,G):  # each product's free guide joins the lists on the home page, the footer, the site map and the other guides
    for s in NV: g=GUIA[s]; G[g["ruta"]]={**{k:g[k] for k in ("title","desc","h1","lead","row","img")},"cta":"home","carpeta":"nuevos/guias","boton":g["boton"]+'<button class="btn alt" type="button" onclick="print()">Print or save as PDF</button>',"fin":'<script src="/guias.js"></script>',"extra":{"css":'<link rel="stylesheet" href="/estilo.css"><link rel="stylesheet" href="/guias.css">'}}
def herramientas(R,NV): return [(CALC[s],*FILA[s]) for s in NV]
def medidas(): return json.loads((D/"medidas.json").read_text("utf8"))
def imgs(t,M):  # {{IMG name|alt|attributes}} with the real size of each picture
    def una(m): n,alt,x=(m[1].split("|")+[""])[:3]; w,h=M["img"][n]; return f'<img src="/img/{n}.webp" width="{w}" height="{h}" {x or chr(108)+"oading=lazy"} alt="{alt}">'
    return re.sub(r"\{\{IMG ([^}]+)\}\}",una,t)
def portada(NV,C):
    M=medidas(); T=[("household-handover","Household Handover","Two pages that show someone how your home runs.",("hh-hero-m",850,890),"Open First page, filled in",C["precio"]),
     ("shared-care-ledger","Shared Care Ledger","Who gives what to whom, when siblings share the care of a parent.",("scl-balance-m",1000,285),"Balance sheet: Ana gives Ben 160.70",C["precio2"])]
    T+=[(s,NOM[K[s]],TARJETA[s][0],(TARJETA[s][1],*M["img"][TARJETA[s][1]]),TARJETA[s][2],C["precio"+K[s]]) for s in NV]
    li="".join(f'<li><a href="/{s}/"><span class="v"><img src="/img/{i[0]}.webp" width="{i[1]}" height="{i[2]}" loading="lazy" alt="{a}"></span><h3>{n}</h3><span>{t}</span><b>${p}</b></a></li>' for s,n,t,i,a,p in T)
    return f'<link rel="stylesheet" href="/nuevos.css"><section class="w s" id="workbooks"><h2>Workbooks for the jobs that keep coming back</h2><p>One payment each, for Excel and Google Sheets, with a filled-in example to look at first.</p><ul class="cards n{len(T)}">{li}</ul></section>'
def cruces(NV,G,PROMO,prod,H,TOOLS):  # only where the reader of that page has the problem the product solves
    T={s:(h,d,"Open") for s,h,d in TOOLS}|{s:(x["h1"],x["row"],"Read") for s,x in G.items()}|{s:(x["h1"],x["row"],"Fill in") for s,x in H.items()}
    for s in NV:
        g=GUIA[s]; h,p,i,alt,l=g["cierre"]; q=G[g["ruta"]]
        q["cierre"]=prod(K[s],h,p,(i,tuple(medidas()["img"][i])),html.escape(alt),f'<p class="mini"><a href="/{CALC[s]}/">{l}</a></p>')
        q["sigue"]='<section class="w s nop"><h2>Also free</h2><ul class="rows">'+"".join(f'<li><a href="/{o}/"><h3>{html.escape(T[o][0])}</h3><span>{html.escape(T[o][1])}</span><b>{T[o][2]}</b></a></li>' for o in g["sigue"])+"</ul></section>"
    # guides without a product of their own: same workbook block and "also free" as the product's guide
    for r,s,h,p,i,alt,l in (("1099-k-for-resellers","resale-ledger","Next January, have the list ready","The Resale Ledger keeps every sale with its fee, postage and cost, and adds the year up on one page: what came in, what came off and what you kept.","rl-items","Inventory sheet from the filled-in example: where each item sold, the price, the cost, the fee and what was kept","Or check one sale first, free"),
     ("wedding-guest-list-template","headcount-wedding-planner","Then let the money follow the list","In the Headcount Wedding Planner every yes, no or maybe moves your total, with tax and service charge included. It has room for the replies, the tables and who sits where.","hwp-change","If the number changes: total cost from 20 fewer guests, $32,682, to 10 more, $38,809, from the filled-in example","Or work out one guest first, free"),
     ("wedding-tables-by-guest-count","headcount-wedding-planner","Now put a name in every seat","The Headcount Wedding Planner counts the tables as the replies come in and moves your total with them. It comes with a seating map for your computer: drag each guest to a table and it says when one has too many.","hwp-map","Seating map from the filled-in example: a guest is being dragged to Table 2, which shows one person too many","Or work out one guest first, free")):
        if s not in NV or r not in G: continue
        G[r]["cierre"]=prod(K[s],h,p,(i,tuple(medidas()["img"][i])),html.escape(alt),f'<p class="mini"><a href="/{CALC[s]}/">{l}</a></p>')
        G[r]["sigue"]='<section class="w s nop"><h2>Also free</h2><ul class="rows">'+"".join(f'<li><a href="/{o}/"><h3>{html.escape(T[o][0])}</h3><span>{html.escape(T[o][1])}</span><b>{T[o][2]}</b></a></li>' for o in ({"wedding-guest-list-template":("wedding-tables-by-guest-count",),"wedding-tables-by-guest-count":("wedding-guest-list-template",)}.get(r,())+(GUIA[s]["ruta"],CALC[s])))+"</ul></section>"
    if "bills-by-payday" in NV:
        M=medidas()["img"]; libre='<p class="mini"><a href="/which-paycheck-pays-it/">Try it with your own bills first, free</a></p><p class="mini"><a href="/'+GUIA["bills-by-payday"]["ruta"]+'/">'+GUIA["bills-by-payday"]["nota"]+'</a></p>'
        G["paycheck-calendar-2027"]["cierre"]=prod("3","Now see which bills each paycheck has to cover","Put your paydays and bills in once. Bills by Payday matches them for the whole year, marks the months with an extra check and shows what is left after each one.",("bbp-months",tuple(M["bbp-months"])),"Months sheet: January, July and December marked Extra paycheck, from the filled-in example",libre)
        if "27-paychecks-in-2027" in G: G["27-paychecks-in-2027"]["cierre"]=prod("3","See the year with your own paydays","Type your first payday, your pay and your bills. Bills by Payday lays out every check of the year, marks the months with an extra one and shows what is left after the bills.",("bbp-months",tuple(M["bbp-months"])),"Months sheet: January, July and December marked Extra paycheck, from the filled-in example",libre)
        PROMO["yearly-household-bills-and-renewals"]=PROMO["yearly-household-bills-and-renewals"].replace("</p></div><div class=\"shot\">",'</p><p class="mini"><a href="/bills-by-payday/">Paid every week or two? Bills by Payday sets a little aside from each check</a></p></div><div class="shot">')
def reglas(s):
    out=[]; n=a=0
    for i,c in enumerate(s):
        if c=="{": n+=1
        elif c=="}":
            n-=1
            if not n: out.append(s[a:i+1].strip()); a=i+1
    return out
MARCO=re.compile(r"^(:root|\[hidden\]|\*|html$|body$|img$|a$|\.w$|h[123]$|\.top\b|nav\b|\.lead$|\.skip\b|footer\b|\.idx\b|:is\(a,button|:is\(\.top,footer|main:focus|p$|@font-face)")
def marco(t):  # header, footer and base type out of estilo.css, so a calculator looks like the site without inheriting the other tools' rules
    t=re.sub(r"/\*.*?\*/","",t,flags=re.S); L=[]
    def pasa(r):
        sel,cu=r.split("{",1); p=[x.strip() for x in re.split(r",(?![^(]*\))",sel)]; p=[x for x in p if MARCO.match(x) and "tool" not in x]
        return ",".join(p)+"{"+cu if p else ""
    for r in reglas(t):
        sel,cu=r.split("{",1)
        if sel.strip().startswith("@media"):
            d="".join(pasa(x) for x in reglas(cu.rstrip()[:-1])); L+=[sel+"{"+d+"}"] if d else []
        elif sel.strip().startswith("@page"): continue
        else: L.append(pasa(r))
    return "\n".join(x for x in L if x)
def con_guia(t,g): return re.sub(r'(?=<section class="hand)',f'<p class="w nop" style="padding-bottom:44px"><a style="display:inline-flex;align-items:center;min-height:44px;font-weight:650;text-underline-offset:4px" href="/{g["ruta"]}/">{g["nota"]}</a></p>',t,count=1)
def paginas(NV,R,O,C,page,ld,x):
    if not NV: return
    M=medidas(); U=C["url"].rstrip("/"); shutil.copy(D/"nuevos.css",O)
    for f in ("guias.css","guias.js"): shutil.copy(D/"guias"/f,O)
    for s in NV:
        k=K[s]; v=VENTA[s]; P=C["precio"+k]
        for f in (D/"img"/s).glob("*.webp"): shutil.copy(f,O/"img")
        cab=(D/f"{s}.cab.html").read_text("utf8"); t=(D/f"{s}.html").read_text("utf8")
        go=f'<div class="ac"><p class="go">{x["cta"](k).replace("btn cta","btn cta oscuro") if s=="headcount-wedding-planner" else x["cta"](k)}<a class="sec" href="#inside">{v["sec"]}</a></p><p class="mini">One payment in US dollars. Download it as soon as you pay. Refund within 14 days if it is not for you.</p></div>'
        t=t.replace("{{CAJA}}",x["CAJA"](k)).replace("{{BARRA}}",x["BARRA"](k)).replace("{{BUY2}}",x["cta"](k).replace('class="btn','class="btn oscuro')).replace("{{REEMBOLSO}}",x["RE"]).replace("{{CORREO}}",C["correo"]).replace("{{PRECIO}}",P)
        page(s+"/",v["title"],v["desc"].replace("${P}","$"+P),imgs(f'<div class="cab"><div class="tx"><p class="eye">{v["eye"]}</p><h1>{v["h1"]}</h1><p class="lead">{v["lead"]}</p></div>{cab}{go}</div>',M),imgs(t,M),
         cls="venta "+v["cls"],img=v["img"][0],ld=ld(k,v["ld"],v["img"]),tema=v["tema"],css='<link rel="stylesheet" href="/estilo.css"><link rel="stylesheet" href="/nuevos.css">')
        p=CALC[s]; c=M["calc"][s]; un=lambda z:z.replace("&nbsp;","\u00a0").replace("&amp;","&").replace("&quot;",'"')
        page(p+"/",un(c["title"]),un(c["desc"]),f'<div style="padding-block:28px 48px"><h1>{c["h1"]}</h1><p class="lead">{c["lead"]}</p></div>',con_guia((D/"calc"/f"{p}.html").read_text("utf8"),GUIA[s])+f'<script src="/{p}/calc.js"></script>',
         cls="cal-"+k,img=OG[s],css=f'<link rel="stylesheet" href="/{p}/calc.css">',ld={"@context":"https://schema.org","@type":"WebApplication","name":un(c["h1"]).replace("\u00a0"," "),"url":f"{U}/{p}/","applicationCategory":"FinanceApplication","operatingSystem":"Any","offers":{"@type":"Offer","price":"0","priceCurrency":"USD"}})
        (O/p/"calc.css").write_text(marco((R/"estilo.css").read_text("utf8"))+"\n"+(D/"calc"/f"{p}.css").read_text("utf8")+("#years button{min-height:44px}\n" if k=="3" else ""),"utf8"); shutil.copy(D/"calc"/f"{p}.js",O/p/"calc.js")
