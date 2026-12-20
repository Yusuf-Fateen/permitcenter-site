// Shared by every page: the <pc-nav> and <pc-footer> elements, and the cursor glow on dark bands.

const LOGO = `<svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#fff"/><path d="M9.5 23V9h7.8a4.6 4.6 0 0 1 0 9.2h-4.4" fill="none" stroke="#24507f" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="23" cy="23" r="2.6" fill="#4f8bd6"/></svg>`;

// One list of links for the nav and the footer. Paths are from the site root.
export const LINKS = [
  { href: "/#how", label: "How it works" },
  { href: "/permits/", label: "Permits", page: "permits" },
  { href: "/#gov", label: "For government" },
  { href: "/#faq", label: "FAQ" },
];

class PcNav extends HTMLElement {
  connectedCallback() {
    const cur = this.getAttribute("current");
    this.innerHTML = `<nav aria-label="Main"><div class="wrap">
      <a class="logo" href="/" aria-label="PermitCenter home">${LOGO}PermitCenter</a>
      ${LINKS.map(l => `<a class="l" href="${l.href}"${l.page && l.page === cur ? ' aria-current="page"' : ""}>${l.label}</a>`).join("")}
      <a class="btn w" href="/#demo" style="min-height:44px;padding:0 18px">Book a demo</a>
    </div></nav>`;
  }
}

class PcFooter extends HTMLElement {
  connectedCallback() {
    const links = [...LINKS, { href: "/#demo", label: "Book a demo" }];
    this.innerHTML = `<footer class="wrap">
      <span><b>PermitCenter</b> · permitcenter.org</span>
      <nav class="fl" aria-label="Footer">${links.map(l => `<a href="${l.href}">${l.label}</a>`).join("")}</nav>
      <span>© ${new Date().getFullYear()} PermitCenter. Not a government agency.</span>
    </footer>`;
  }
}

customElements.define("pc-nav", PcNav);
customElements.define("pc-footer", PcFooter);

// Cursor glow and grid parallax on each .top band. An element with data-parallax inside it drifts too.
// Moves are rounded to whole pixels so drawings stay crisp.
const fine = matchMedia("(pointer:fine)").matches && !matchMedia("(prefers-reduced-motion:reduce)").matches;
if (fine) {
  for (const top of document.querySelectorAll(".top")) {
    const drift = top.querySelector("[data-parallax]");
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const tick = () => {
      cx += (tx - cx) * .12; cy += (ty - cy) * .12;
      const r = top.getBoundingClientRect(), dx = cx - r.width / 2, dy = cy - r.height / 2;
      top.style.setProperty("--mx", cx + "px"); top.style.setProperty("--my", cy + "px");
      top.style.setProperty("--gx", Math.round(-dx * .04) + "px"); top.style.setProperty("--gy", Math.round(-dy * .04) + "px");
      if (drift) drift.style.transform = `translate(${Math.round(dx * .015)}px,${Math.round(dy * .015)}px)`;
      raf = (Math.abs(tx - cx) + Math.abs(ty - cy) > .3) ? requestAnimationFrame(tick) : 0;
    };
    top.addEventListener("pointermove", e => {
      const r = top.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top;
      if (!top.classList.contains("live")) { cx = tx; cy = ty; top.classList.add("live"); }
      if (!raf) raf = requestAnimationFrame(tick);
    });
    top.addEventListener("pointerleave", () => top.classList.remove("live"));
  }
}
