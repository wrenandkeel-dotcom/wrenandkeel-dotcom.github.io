const PayCalc = (() => {
  const DAY = 864e5, day = (y, m, d) => Math.round(Date.UTC(y, m, d) / DAY), at = n => new Date(n * DAY);
  const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ""); if (!m) return null; const n = day(+m[1], m[2] - 1, +m[3]); return at(n).getUTCDate() === +m[3] ? n : null; };
  const iso = n => at(n).toISOString().slice(0, 10), len = (y, m) => at(day(y, m + 1, 0)).getUTCDate();
  const inMonth = (y, m, d) => day(y, m, Math.min(d, len(y, m)));            // 31 = last day of that month
  const friday = n => { const w = at(n).getUTCDay(); return w === 6 ? n - 1 : w === 0 ? n - 2 : n; };
  const STEP = { weekly: 7, biweekly: 14 };
  // Every payday from a to b, both included
  function paydays(o, a, b) {
    const out = [];
    if (STEP[o.freq]) { const s = STEP[o.freq]; if (o.first == null) return out; for (let n = o.first + Math.ceil((a - o.first) / s) * s; n <= b; n += s) out.push(n); return out; }
    const days = o.freq === "monthly" ? [o.day1] : [...new Set([o.day1, o.day2])], s = at(a);
    for (let i = -1; ; i++) { const f = at(day(s.getUTCFullYear(), s.getUTCMonth() + i, 1)); if (day(f.getUTCFullYear(), f.getUTCMonth(), 1) > b + 3) break;
      for (const d of days) { let n = inMonth(f.getUTCFullYear(), f.getUTCMonth(), d); if (o.weekend !== "same") n = friday(n); if (n >= a && n <= b) out.push(n); } }
    return [...new Set(out)].sort((x, y) => x - y);
  }
  const start = o => STEP[o.freq] ? (o.first == null ? null : Math.max(o.today, o.first < o.today ? o.today : o.first)) : o.today;
  // A bill belongs to the last paycheck that arrives at least `ahead` days before it is due
  function plan(o) {
    const from = start(o); if (from == null) return { checks: [], before: [] };
    const pd = paydays(o, from, from + 430), end = from + 365, before = [], checks = pd.map((d, i) => ({ d, next: pd[i + 1], bills: [] }));
    const s = at(o.today), last = pd[pd.length - 1];
    o.bills.forEach((b, i) => { if (!(b.amt > 0) || !b.day) return;
      for (let k = 0; ; k++) { const f = at(day(s.getUTCFullYear(), s.getUTCMonth() + k, 1)), due = inMonth(f.getUTCFullYear(), f.getUTCMonth(), b.day);
        if (due - o.ahead >= last) break; if (due < o.today) continue;
        let c = null; for (const x of checks) if (x.d + o.ahead <= due) c = x; else break;
        (c ? c.bills : before).push({ i, name: b.name, amt: b.amt, due }); } });
    const by = (x, y) => x.due - y.due || x.i - y.i; before.sort(by);
    for (const c of checks) { c.bills.sort(by); c.total = c.bills.reduce((a, b) => a + Math.round(b.amt * 100), 0) / 100; c.left = Math.round((o.pay - c.total) * 100) / 100;
      c.status = !(o.pay > 0) ? "" : c.left < 0 ? "short" : c.left < o.pay * .15 ? "tight" : ""; }
    return { checks: checks.filter(c => c.d < end && c.next), before };
  }
  function months(o, year) { const n = Array(12).fill(0); for (const d of paydays(o, day(year, 0, 1), day(year, 11, 31))) n[at(d).getUTCMonth()]++; return n; }
  const extra = f => f === "weekly" ? 5 : 3;
  return { day, at, parse, iso, paydays, plan, months, extra, start, inMonth };
})();
if (typeof module !== "undefined") module.exports = PayCalc;
(() => {
  const P = PayCalc, $ = i => document.getElementById(i), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const M = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" "), ML = "January February March April May June July August September October November December".split(" "), W = "Sun Mon Tue Wed Thu Fri Sat".split(" ");
  const date = (n, wd = true) => { const d = P.at(n); return (wd ? W[d.getUTCDay()] + ", " : "") + M[d.getUTCMonth()] + " " + d.getUTCDate(); };
  const money = v => { const a = Math.abs(v), s = a.toLocaleString("en-US", a % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {}); return (v < 0 ? "\u2212$" : "$") + s; };
  const num = s => { const t = String(s).replace(/[$,\s]/g, ""); return /^\d*\.?\d+$|^\d+\.$/.test(t) ? Math.min(+t, 9999999) : NaN; };
  const ord = d => d + (d % 100 > 10 && d % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][d % 10] || "th");
  const still = matchMedia("(prefers-reduced-motion:reduce)"), KEY = "wk-payday", MAX = 8;
  const now = new Date(), today = P.day(now.getFullYear(), now.getMonth(), now.getDate());
  const nextFriday = today + (5 - P.at(today).getUTCDay() + 7) % 7;
  const EX = [["Rent", "1,050", 1], ["Electric", "96", 12], ["Car payment", "285", 15], ["Phone", "70", 18], ["Internet", "65", 22], ["Car insurance", "110", 26]];
  const dayOptions = s => { s.append(new Option("Day", "")); for (let d = 1; d <= 30; d++) s.append(new Option(ord(d), d)); s.append(new Option("Last", 31)); };
  const list = $("bills"); let shown = 4, year = null, sig = "";
  dayOptions($("day1")); dayOptions($("day2")); for (const s of [$("day1"), $("day2")]) s.remove(0);

  function addBill(name = "", amt = "", d = "", focus) {
    const r = el("div", "bill"); r.setAttribute("role", "group");
    const n = el("input"), a = el("input"), s = el("select"), x = el("button", "x");
    n.type = "text"; n.maxLength = 40; n.placeholder = "Bill"; n.value = name; a.type = "text"; a.inputMode = "decimal"; a.maxLength = 12; a.placeholder = "$0"; a.value = amt; dayOptions(s); s.value = d;
    x.type = "button"; x.innerHTML = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
    x.onclick = () => { const next = r.nextElementSibling || r.previousElementSibling; r.remove(); label(); draw(); (next ? next.querySelector("input") : $("add")).focus(); };
    r.append(n, a, s, x); list.append(r); label(); if (focus) n.focus();
  }
  function label() { [...list.children].forEach((r, i) => { const [n, a, s, x] = r.children, w = n.value.trim() || "bill " + (i + 1); r.setAttribute("aria-label", "Bill " + (i + 1)); n.setAttribute("aria-label", "Name of bill " + (i + 1)); a.setAttribute("aria-label", "Amount, " + w); s.setAttribute("aria-label", "Day of the month " + w + " is due"); x.setAttribute("aria-label", "Remove " + w); });
    const full = list.children.length >= MAX; $("add").hidden = full; $("full").hidden = !full; }
  function read() {
    const freq = $("freq").value, pay = num($("pay").value);
    const bills = [...list.children].map(r => { const [n, a, s] = r.children, v = num(a.value), bad = a.value.trim() !== "" && !(v >= 0); a.setAttribute("aria-invalid", bad); return { name: n.value.trim() || "Bill", amt: v, day: +s.value || 0, half: (v > 0) !== !!s.value && (a.value.trim() !== "" || !!s.value) }; });
    $("pay").setAttribute("aria-invalid", $("pay").value.trim() !== "" && !(pay >= 0));
    return { today, freq, pay: pay || 0, first: P.parse($("first").value), day1: +$("day1").value, day2: +$("day2").value, weekend: $("weekend").value, ahead: +$("ahead").value, bills };
  }
  const every = { weekly: "every week", biweekly: "every two weeks", twice: "twice a month", monthly: "once a month" };

  function card(c, o) {
    const e = el("li", "card" + (c.status ? " " + c.status : "") + (c.third ? " third" : "")); e.dataset.k = "c" + c.d;
    const h = el("div", "ch"); h.append(el("h3", "", date(c.d))); if (c.third) h.append(el("span", "tag", (o.freq === "weekly" ? "5th" : "3rd") + " in " + ML[P.at(c.d).getUTCMonth()])); e.append(h);
    const left = el("p", "left"); if (o.pay > 0) { const b = el("b", "", money(Math.abs(c.left))); left.append(b, " " + (c.left < 0 ? "short" : "left until " + date(c.next, false))); } else left.append(el("b", "", money(c.total)), " in bills"); e.append(left);
    if (o.pay > 0) { const bar = el("div", "meter"); bar.setAttribute("aria-hidden", "true"); const i = el("i"); i.style.transform = `scaleX(${Math.min(1, c.total / o.pay)})`; bar.append(i); e.append(bar); }
    if (c.status === "tight") e.append(el("p", "warn", "Tight: less than 15% of this paycheck is left."));
    if (c.status === "short") e.append(el("p", "warn", "These bills add up to more than this paycheck."));
    const u = el("ul", "due"); c.bills.forEach(b => u.append(row(b))); if (c.bills.length) e.append(u); else e.append(el("p", "none", "No bills land on this one.")); return e;
  }
  const row = b => { const l = el("li"); l.dataset.k = b.i + "-" + b.due; const s = el("span", "", b.name); s.append(el("small", "", "due " + date(b.due, false))); l.append(s, el("b", "", money(b.amt))); return l; };

  function draw(motion = true) {
    const o = read(), step = o.freq === "weekly" || o.freq === "biweekly", animate = motion && !still.matches;
    $("f-first").hidden = !step; $("f-days").hidden = step; $("f-day2").hidden = o.freq !== "twice"; $("f-weekend").hidden = step; $("l-day1").textContent = o.freq === "twice" ? "Paid on the" : "Paid on the";
    const old = new Map(); if (animate) document.querySelectorAll("#cards [data-k],#before [data-k]").forEach(e => old.set(e.dataset.k, e.getBoundingClientRect()));
    const r = P.plan(o), ok = r.checks.length > 0; $("empty").hidden = ok; $("plan").hidden = !ok; $("goto").hidden = !ok; $("cal").hidden = !ok;
    $("rolled").hidden = !(step && o.first != null && o.first < today);
    $("half").hidden = !o.bills.some(b => b.half);
    if (!ok) return;
    const ex = P.extra(o.freq), seen = {}; P.paydays(o, P.day(P.at(r.checks[0].d).getUTCFullYear(), P.at(r.checks[0].d).getUTCMonth(), 1), r.checks[r.checks.length - 1].d).forEach(d => { const k = P.iso(d).slice(0, 7); seen[k] = (seen[k] || 0) + 1; const c = r.checks.find(c => c.d === d); if (c) c.third = seen[k] === ex; });
    const a = r.checks[0], n = a.bills.length;
    $("sum").textContent = (a.d === today ? "Today’s paycheck" : date(a.d)) + " covers " + (n ? n + (n > 1 ? " bills" : " bill") : "no bills yet") + (n ? ", " + money(a.total) : "") + ".";
    $("sum2").textContent = o.pay > 0 ? (a.left < 0 ? money(-a.left) + " short before " : money(a.left) + " left until ") + date(a.next) + "." : "Add your take-home pay to see what’s left.";
    $("goto-t").textContent = date(a.d, false) + ": " + (o.pay > 0 ? money(Math.abs(a.left)) + (a.left < 0 ? " short" : " left") : n + " bills");
    const bf = $("before"); bf.hidden = !r.before.length; bf.querySelector("ul").replaceChildren(...r.before.map(row)); $("before-t").textContent = money(r.before.reduce((s, b) => s + b.amt, 0));
    const low = r.checks.filter(c => c.status), T = $("tight"); T.hidden = !(o.pay > 0);
    if (o.pay > 0) { const w = r.checks.reduce((x, c) => c.left < x.left ? c : x); T.textContent = low.length ? `Least room in the next 12 months: ${date(w.d)}, ${w.left < 0 ? money(-w.left) + " short" : money(w.left) + " left"}.` : `Even the fullest paycheck in the next 12 months, ${date(w.d)}, leaves ${money(w.left)}.`; }
    $("cards").replaceChildren(...r.checks.slice(0, shown).map(c => card(c, o))); const more = r.checks.length - shown; $("more").hidden = more <= 0; $("more").textContent = "Show the next " + Math.min(6, more) + " paychecks";
    // calendar
    const y0 = P.at(a.d).getUTCFullYear(); if (year !== y0 && year !== y0 + 1) year = y0;
    [...$("years").children].forEach((b, i) => { b.textContent = y0 + i; b.setAttribute("aria-pressed", year === y0 + i); });
    const m = P.months(o, year), big = m.map((v, i) => v >= ex ? i : -1).filter(i => i >= 0), total = m.reduce((x, y) => x + y, 0);
    const join = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
    $("cal-t").textContent = step ? `${total} paychecks in ${year}. ${o.freq === "weekly" ? "Five" : "Three"} of them land in ${join(big.map(i => ML[i]))}.` : `Paid ${every[o.freq]}, you get ${total} paychecks in ${year}. No month brings an extra one.`;
    if (o.freq === "biweekly" || o.freq === "weekly") $("cal-t").textContent = `${total} paychecks in ${year}. Months with ${o.freq === "weekly" ? "five" : "three"}: ${join(big.map(i => ML[i]))}.`;
    const ns = [o.freq, o.first, o.day1, o.day2, o.weekend, year].join(), fresh = ns !== sig; sig = ns;
    if (fresh || !$("months").children.length) { $("months").replaceChildren(...m.map((v, i) => { const e = el("li", v >= ex && step ? "big" : ""); e.append(el("b", "", M[i])); const d = el("span", "dots"); d.setAttribute("aria-hidden", "true"); for (let k = 0; k < v; k++) d.append(el("i")); e.append(d, el("small", "", v + (v === 1 ? " paycheck" : " paychecks"))); return e; }));
      if (animate) document.querySelectorAll("#months .big").forEach((e, i) => e.animate([{ transform: "scale(.94)", opacity: .4 }, { transform: "none", opacity: 1 }], { duration: 320, delay: 60 * i, easing: "cubic-bezier(.23,1,.32,1)", fill: "backwards" })); }
    // a bill that changes paycheck travels to its new place
    if (animate && old.size) { const H = innerHeight; document.querySelectorAll("#cards .due [data-k],#before [data-k]").forEach(e => { const p = old.get(e.dataset.k), q = e.getBoundingClientRect(); if (q.top > H || q.bottom < 0) return;
      if (!p) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "ease-out" }); else { const dx = p.left - q.left, dy = p.top - q.top; if (Math.abs(dx) + Math.abs(dy) > 2) e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], { duration: 340, easing: "cubic-bezier(.77,0,.175,1)" }); } }); }
    save(o);
  }
  let t; const say = () => { clearTimeout(t); t = setTimeout(() => { $("live").textContent = $("plan").hidden ? "" : $("sum").textContent + " " + $("sum2").textContent; }, 900); };
  function save() { try { if (!$("keep").checked) return localStorage.removeItem(KEY); localStorage.setItem(KEY, JSON.stringify({ f: $("freq").value, p: $("pay").value, d: $("first").value, a: $("day1").value, b: $("day2").value, w: $("weekend").value, h: $("ahead").value, l: [...list.children].map(r => [r.children[0].value, r.children[1].value, r.children[2].value]) })); } catch (e) {} }
  function reset() { $("freq").value = "biweekly"; $("pay").value = "1,640"; $("first").value = P.iso(nextFriday); $("day1").value = 15; $("day2").value = 31; $("weekend").value = "friday"; $("ahead").value = 2; list.replaceChildren(); EX.forEach(b => addBill(...b)); }
  reset();
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) { $("freq").value = s.f; $("pay").value = s.p; $("first").value = s.d; $("day1").value = s.a; $("day2").value = s.b; $("weekend").value = s.w; $("ahead").value = s.h; list.replaceChildren(); s.l.slice(0, MAX).forEach(b => addBill(...b)); $("keep").checked = true; $("exnote").hidden = true; } } catch (e) {}
  for (const ev of ["input", "change"]) $("form").addEventListener(ev, e => { if (e.target.closest(".bill")) label(); if (ev === "input" || e.target.matches("select,[type=date],[type=checkbox]")) { draw(); say(); } });
  $("form").addEventListener("submit", e => e.preventDefault());
  $("add").onclick = () => { addBill("", "", "", true); draw(); };
  $("clear").onclick = () => { $("pay").value = ""; list.replaceChildren(); addBill(); $("exnote").hidden = true; draw(); say(); $("pay").focus(); };
  $("more").onclick = () => { const i = shown; shown += 6; draw(); const e = $("cards").children[i]; if (e) { e.tabIndex = -1; e.focus({ preventScroll: true }); if (!still.matches) [...$("cards").children].slice(i).forEach((c, k) => c.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 260, delay: k * 40, easing: "cubic-bezier(.23,1,.32,1)", fill: "backwards" })); } };
  [...$("years").children].forEach((b, i) => b.onclick = () => { year = +b.textContent; draw(); });
  $("print").onclick = () => { shown = 999; draw(false); print(); };
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { const on = !e.isIntersecting && e.boundingClientRect.top > 0; $("goto").classList.toggle("on", on); $("goto").inert = !on; }, { rootMargin: "0px 0px -90px" }).observe($("result"));
  draw(false);
})();
