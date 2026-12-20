// Landing page: hero permit sheets, tracking timeline, permit types section, demo form.
import { initDemoForm } from "./form.js";
import { domains, permits, domainById, byId, search, rowHTML, esc } from "./permit-search.js";
import { FEATURED } from "../data/permits.js";

const $ = i => document.getElementById(i);

// Tracking timeline
const T=[
 ["ok","Application submitted","Complete on first submission","Jan 6"],
 ["ok","Intake check passed","All required documents on file","Jan 7"],
 ["ok","Plan review","Building, planning and fire reviews","Jan 21"],
 ["ok","Corrections resolved","One note on egress window, revised","Jan 28"],
 ["now","Approved","Permit ready to print and post on site","Feb 2"],
 ["","Inspections","Foundation, framing, final",""],
 ["","Final","Certificate of completion",""]
];
$("tl").innerHTML=T.map(([c,a,b,d])=>`<li class="${c}"><span class="d"></span><div><b>${a}</b><small>${b}</small></div><time>${d}</time></li>`).join('');

// Hero permit sheets: click to cycle
const P=[
 {n:"Building permit",s:"Detached ADU · 840 sq ft",a:"All 6 documents checked",c:"Inspection scheduled",d:"Framing · Thu 9:00 AM"},
 {n:"Health permit",s:"Restaurant · food facility plan check",a:"All 6 documents checked",c:"Health inspection booked",d:"Pre-opening · Mon 9:00 AM"},
 {n:"Elevator permit",s:"New 3-stop passenger elevator",a:"All 9 documents checked",c:"Inspection scheduled",d:"Acceptance test · Mon 10:00 AM"},
 {n:"Plumbing permit",s:"Water heater and bath repipe",a:"All 4 documents checked",c:"Inspection scheduled",d:"Rough plumbing · Tue 1:00 PM"},
 {n:"Electrical permit",s:"200 A panel upgrade and EV charger",a:"All 5 documents checked",c:"Inspection scheduled",d:"Service upgrade · Wed 8:00 AM"},
 {n:"Solar permit",s:"7.2 kW rooftop PV and battery",a:"All 7 documents checked",c:"Inspection scheduled",d:"Final PV · Fri 11:00 AM"},
 {n:"Mechanical permit",s:"Heat pump replacement",a:"All 4 documents checked",c:"Inspection scheduled",d:"Final mechanical · Thu 2:00 PM"},
 {n:"Fire sprinkler permit",s:"Tenant improvement · 1,500 sq ft",a:"All 8 documents checked",c:"Plan review started",d:"Fire department · Day 2"}
];
const stage=$("stage"),sheets=[...stage.querySelectorAll(".sheet")],chips=[...stage.querySelectorAll(".chip")],dots=$("dots");
let cur=0,swapT=0;
dots.innerHTML=P.map((p,i)=>`<button type="button" aria-label="${p.n}" aria-current="${i===0}"></button>`).join("");
const show=i=>{
 i=(i+P.length)%P.length;if(i===cur)return;
 sheets[cur].classList.remove("on");
 const st=sheets[i].querySelector(".stamp");st.classList.remove("go");void st.getBoundingClientRect();
 sheets[i].classList.add("on");st.classList.add("go");
 cur=i;const p=P[i];
 $("capName").textContent=p.n;$("capSub").textContent=p.s;
 [...dots.children].forEach((b,k)=>b.setAttribute("aria-current",k===i));
 chips.forEach(c=>c.classList.add("swap"));clearTimeout(swapT);
 swapT=setTimeout(()=>{$("c1b").textContent=p.a;$("c2a").textContent=p.c;$("c2b").textContent=p.d;chips.forEach(c=>c.classList.remove("swap"));},200);
};
stage.addEventListener("click",()=>show(cur+1));
stage.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();show(cur+1);}else if(e.key==="ArrowRight")show(cur+1);else if(e.key==="ArrowLeft")show(cur-1);});
dots.addEventListener("click",e=>{const b=e.target.closest("button");if(b)show([...dots.children].indexOf(b));});

// Permit types: one tab per domain in FEATURED, and a search over every permit.
{
  const tabs = $("ptabs"), cards = $("ptypes"), blurb = $("pblurb"), box = $("pq"), out = $("presults"), browse = $("pbrowse");
  const tabDomains = Object.keys(FEATURED).map(id => domainById[id]);
  const countIn = id => permits.filter(p => p.domain === id).length;
  browse.textContent = `Browse all ${permits.length} permits`;
  box.placeholder = `Search ${Math.floor(permits.length / 10) * 10}+ permits: ADU, food truck, solar…`;
  tabs.innerHTML = tabDomains.map((d, i) => `<button type="button" role="tab" id="tab-${d.id}" aria-controls="ptypes" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(d.short)}<span class="n">${countIn(d.id)}</span></button>`).join("");
  const show = i => {
    const d = tabDomains[i];
    [...tabs.children].forEach((b, k) => { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; });
    cards.setAttribute("aria-labelledby", "tab-" + d.id);
    blurb.innerHTML = `${esc(d.blurb)} <a class="link" href="/permits/?domain=${d.id}">See all ${countIn(d.id)} ${esc(d.short.toLowerCase())} permits →</a>`;
    cards.innerHTML = FEATURED[d.id].map(id => byId[id]).map(p => `<a class="ty" href="/permits/#${esc(p.id)}" style="text-decoration:none;color:inherit"><b>${esc(p.name)}</b><span>${esc(p.when)}</span></a>`).join("");
  };
  tabs.addEventListener("click", e => { const b = e.target.closest("button"); if (b) show([...tabs.children].indexOf(b)); });
  tabs.addEventListener("keydown", e => {
    const i = [...tabs.children].findIndex(b => b.getAttribute("aria-selected") === "true");
    const n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
    if (n === null) return;
    const j = (n + tabDomains.length) % tabDomains.length; show(j); tabs.children[j].focus();
  });
  show(0);

  const browseMode = on => { tabs.hidden = on; cards.hidden = on; blurb.hidden = on; out.hidden = !on; };
  const run = () => {
    const q = box.value.trim();
    if (!q) { browseMode(false); return; }
    const { results, terms } = search(q);
    browseMode(true);
    const more = `/permits/?q=${encodeURIComponent(q)}`;
    out.innerHTML = results.length
      ? results.slice(0, 6).map(p => rowHTML(p, terms, { showDomain: true })).join("") +
        (results.length > 6 ? `<div class="empty"><a class="link" href="${more}">See all ${results.length} results →</a></div>` : "")
      : `<div class="empty">No permits match “${esc(q)}” yet. <a class="link" href="#demo">Tell us what you're permitting</a> and we'll look into it.</div>`;
  };
  box.addEventListener("input", run);
  box.addEventListener("keydown", e => { if (e.key === "Enter" && box.value.trim()) location.href = `/permits/?q=${encodeURIComponent(box.value.trim())}`; });
}

initDemoForm();
