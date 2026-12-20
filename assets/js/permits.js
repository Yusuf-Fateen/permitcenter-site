// /permits/ catalog: search, type filter, permits grouped by type and category.
// The address keeps the state (?q=liquor&domain=restaurant-food), so results can be linked and shared.
import { domains, permits, search, rowHTML, esc } from "./permit-search.js";

const $ = i => document.getElementById(i);
const box = $("q"), list = $("list"), count = $("count"), filters = $("filters");
const params = new URLSearchParams(location.search);
let q = params.get("q") || "";
let dom = domains.some(d => d.id === params.get("domain")) ? params.get("domain") : "";

box.value = q;
$("intro").textContent = `${permits.length} permits and licenses for homes, construction, businesses, restaurants and events. Search for yours, or browse by type.`;

const inDomain = id => permits.filter(p => p.domain === id);

function renderFilters(matches) {
  const n = id => (matches ? matches.filter(p => p.domain === id) : inDomain(id)).length;
  const all = matches ? matches.length : permits.length;
  filters.innerHTML = `<button type="button" data-d="" aria-pressed="${!dom}">All types<span class="n">${all}</span></button>` +
    domains.map(d => `<button type="button" data-d="${d.id}" aria-pressed="${dom === d.id}">${esc(d.short)}<span class="n">${n(d.id)}</span></button>`).join("");
}

function grouped(items) {
  return domains.filter(d => !dom || d.id === dom).map(d => {
    const mine = items.filter(p => p.domain === d.id);
    if (!mine.length) return "";
    const cats = [...new Set(mine.map(p => p.category))];
    return `<section class="pdom" id="type-${d.id}"><h2>${esc(d.label)}</h2><p>${esc(d.blurb)}</p>` +
      cats.map(c => `<div class="pcat"><h3>${esc(c)}</h3><div class="plist">${mine.filter(p => p.category === c).map(p => rowHTML(p)).join("")}</div></div>`).join("") +
      `</section>`;
  }).join("");
}

function render() {
  const query = q.trim();
  if (!query) {
    renderFilters(null);
    const shown = dom ? inDomain(dom) : permits;
    count.textContent = `${shown.length} permits`;
    list.innerHTML = grouped(shown);
  } else {
    const { results, terms } = search(query);
    renderFilters(results);
    const shown = dom ? results.filter(p => p.domain === dom) : results;
    count.textContent = `${shown.length} ${shown.length === 1 ? "result" : "results"} for “${query}”`;
    list.innerHTML = `<div class="plist">${shown.length
      ? shown.map(p => rowHTML(p, terms, { showDomain: true })).join("")
      : `<div class="empty">No permits match “${esc(query)}”${dom ? " in this type" : ""}. <a class="link" href="/#demo">Tell us what you're permitting</a> and we'll look into it.</div>`}</div>`;
  }
  const u = new URLSearchParams();
  if (query) u.set("q", query);
  if (dom) u.set("domain", dom);
  history.replaceState(null, "", location.pathname + (u.toString() ? "?" + u : "") + location.hash);
}

box.addEventListener("input", () => { q = box.value; render(); });
$("sf").addEventListener("submit", e => { e.preventDefault(); box.blur(); });
filters.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  dom = b.dataset.d; render();
  if (innerWidth <= 860) list.scrollIntoView({ behavior: "smooth", block: "start" });
});

render();

// A link like /permits/#health-permit-to-operate jumps to that permit and highlights it.
const jump = () => {
  const el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (!el || !el.classList.contains("prow")) return;
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1800);
};
jump();
addEventListener("hashchange", jump);
