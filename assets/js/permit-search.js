// Permit search, shared by the landing page and /permits/. No network: searches the data in permits.js.
import { PERMITS, DOMAINS, HIDDEN_DOMAINS } from "../data/permits.js";

export const domains = DOMAINS.filter(d => !HIDDEN_DOMAINS.includes(d.id));
export const permits = PERMITS.filter(p => !HIDDEN_DOMAINS.includes(p.domain));
export const domainById = Object.fromEntries(DOMAINS.map(d => [d.id, d]));
export const byId = Object.fromEntries(PERMITS.map(p => [p.id, p]));

// Words people use for the same thing. Each group is searched together.
const SYNONYMS = [
  ["liquor", "alcohol", "beer", "wine", "bar", "abc"],
  ["restaurant", "food", "cafe", "kitchen", "diner"],
  ["adu", "jadu", "accessory dwelling", "granny", "in-law", "backyard home"],
  ["ev", "electric vehicle", "charger"],
  ["hvac", "mechanical", "heat pump", "furnace", "air conditioning"],
  ["solar", "pv", "photovoltaic"],
  ["sidewalk", "outdoor dining", "parklet"],
  ["food truck", "mobile food", "cart", "vending"],
  ["sign", "signage", "banner"],
  ["cannabis", "marijuana", "dispensary"],
  ["dba", "fictitious business name", "doing business as"],
  ["remodel", "renovation", "addition"],
  ["roof", "re-roof", "reroof", "roofing"],
  ["event", "festival", "fair", "concert"],
  ["demo", "demolition", "teardown"],
  ["occupancy", "certificate of occupancy"],
  ["airbnb", "short-term rental", "vacation rental"],
];

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = s => String(s).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "");

// Turn a query into groups of alternatives: every group must match somewhere in a permit.
function parse(q) {
  let text = " " + norm(q).replace(/[^a-z0-9\- ]+/g, " ").replace(/\s+/g, " ").trim() + " ";
  const groups = [];
  for (const syn of SYNONYMS) {
    const hit = syn.find(w => text.includes(" " + w + " "));
    if (hit) { groups.push([hit, ...syn.filter(w => w !== hit)]); text = text.replace(" " + hit + " ", " "); }
  }
  for (const w of text.trim().split(" ")) if (w.length > 1 || /\d/.test(w)) groups.push([w]);
  return groups;
}

// Words match from the start of a word ("liq" finds "liquor", "sign" doesn't find "design").
// Short words (3 letters or fewer, like "ev" or "adu") must match a whole word.
function find(text, w) {
  const end = w.length <= 3 ? "(?![a-z0-9])" : "";
  const m = new RegExp("(^|[^a-z0-9])" + w.replace(/[-]/g, "\\-") + end).exec(text);
  return m ? m.index + m[1].length : -1;
}

const fields = p => [
  [norm(p.name), 6], [norm(p.category), 3], [norm(domainById[p.domain].label), 2],
  [norm(p.when), 2], [norm(p.issuer), 1], [norm(p.ca), 1],
];

// Returns { results: permits ranked best first, terms: words to highlight }.
export function search(q, list = permits) {
  const groups = parse(q);
  if (!groups.length) return { results: [], terms: [] };
  const scored = [];
  for (const p of list) {
    const f = fields(p); let total = 0, ok = true;
    for (const g of groups) {
      let best = 0;
      for (const [text, wt] of f) for (const w of g) {
        const i = find(text, w);
        if (i < 0) continue;
        const typed = w === g[0] ? 1 : .6;
        best = Math.max(best, wt * 2 * typed + (text === w ? 10 : 0));
      }
      if (!best) { ok = false; break; }
      total += best;
    }
    if (ok) scored.push([total, p]);
  }
  scored.sort((a, b) => b[0] - a[0] || a[1].name.localeCompare(b[1].name));
  return { results: scored.map(s => s[1]), terms: groups.flat() };
}

// Escape text and wrap matched words in <mark>.
export function highlight(text, terms) {
  const t = String(text), n = norm(t), marks = [];
  for (const w of terms) {
    let from = 0, i;
    while (w && (i = find(n.slice(from), w)) >= 0) { marks.push([from + i, from + i + w.length]); from += i + w.length; }
  }
  if (!marks.length || n.length !== t.length) return esc(t);
  marks.sort((a, b) => a[0] - b[0]);
  let out = "", at = 0;
  for (const [a, b] of marks) { if (a < at) continue; out += esc(t.slice(at, a)) + "<mark>" + esc(t.slice(a, b)) + "</mark>"; at = b; }
  return out + esc(t.slice(at));
}

// One permit as a row: name and when on the left, issuer and California example, then renewal.
export function rowHTML(p, terms = [], { showDomain = false } = {}) {
  const d = domainById[p.domain];
  return `<div class="prow" id="${esc(p.id)}">
    <div>${showDomain ? `<span class="tag">${esc(d.short)}</span>` : ""}<b>${highlight(p.name, terms)}</b><span class="w">${highlight(p.when, terms)}</span></div>
    <div class="m"><strong>${highlight(p.issuer, terms)}</strong>${/^california\b/i.test(p.ca) ? "" : "California: "}${highlight(p.ca, terms)}</div>
    <div class="m"><strong>Renewal</strong>${esc(p.renewal)}</div>
  </div>`;
}
