// What every page of the site shares: reading the markdown in roadmap.js and builds.js, drawing items and
// cards, and the fishing line down the left with its hook.
// The markdown read: "## " a section, "### " a group of items, "- " an item ("**Title.** text" or plain
// text), "  - " a point under the item, and an indented line a paragraph under it.
window.Site = (function () {
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const inline = s => esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  // { intro: [lines], sections: [{ name, groups: [{ name, items: [{ head, points, paras }] }] }] }
  // Items with no "### " above them go into a group with no name.
  function parse(md) {
    const doc = { intro: [], sections: [] };
    let sec = null, group = null, item = null;
    for (const raw of md.split(/\r?\n/)) {
      const line = raw.replace(/\s+$/, "");
      if (!line.trim() || /^-{3,}$/.test(line) || line.startsWith("# ")) continue;
      let m;
      if ((m = line.match(/^## (.+)/))) { sec = { name: m[1], groups: [] }; doc.sections.push(sec); group = item = null; }
      else if ((m = line.match(/^### (.+)/)) && sec) { group = { name: m[1], items: [] }; sec.groups.push(group); item = null; }
      else if ((m = line.match(/^- (.+)/)) && sec) {
        if (!group) { group = { name: "", items: [] }; sec.groups.push(group); }
        item = { head: m[1], points: [], paras: [] }; group.items.push(item);
      }
      else if ((m = line.match(/^\s{2,}- (.+)/)) && item) item.points.push(m[1]);
      else if ((m = line.match(/^\s{2,}(\S.*)/)) && item) item.paras.push(m[1]);
      else if (!sec) doc.intro.push(line.trim());
    }
    return doc;
  }

  function item(it) {
    let title = it.head, desc = "", tags = [];
    const m = it.head.match(/^\*\*(.+?)\*\*\s*(.*)$/);
    if (m) { title = m[1]; desc = m[2]; }
    title = title.replace(/[.:]$/, "");
    let t;
    if ((t = title.match(/^Done:\s*/i))) { tags.push(["done", "Done"]); title = title.slice(t[0].length); }
    let html = "<li><div class='title'>" + tags.map(g => "<span class='tag " + g[0] + "'>" + g[1] + "</span>").join("") + inline(cap(title)) + "</div>";
    if (desc) html += "<div class='desc'>" + inline(cap(desc)) + "</div>";
    if (it.points.length || it.paras.length) {
      html += "<details><summary>More</summary>";
      if (it.points.length) html += "<ul>" + it.points.map(p => "<li>" + inline(cap(p)) + "</li>").join("") + "</ul>";
      html += it.paras.map(p => "<p>" + inline(p) + "</p>").join("");
      html += "</details>";
    }
    return html + "</li>";
  }

  // a group as a card: its name (if it has one) and its items
  function card(g) {
    return "<div class='card'>" + (g.name ? "<h3>" + esc(g.name) + "</h3>" : "") +
      "<ul class='items'>" + g.items.map(item).join("") + "</ul></div>";
  }

  // the cards of each section go into columns, each into the shortest so far, keeping the file's order
  function stack() {
    const n = innerWidth >= 1080 ? 3 : innerWidth >= 720 ? 2 : 1;
    document.querySelectorAll(".cats").forEach(box => {
      const cards = [...box.querySelectorAll(".card")];
      box.innerHTML = "";
      const cols = Array.from({ length: Math.min(n, cards.length) }, () => {
        const c = document.createElement("div"); c.className = "col"; box.appendChild(c); return c;
      });
      for (const c of cards) cols.reduce((a, b) => (b.offsetHeight < a.offsetHeight ? b : a)).appendChild(c);
    });
  }

  // The line runs from the first section's float to the end of the last; the hook hangs at the middle of the
  // screen, pays the line out as you read down, and swings a little with the speed of the scroll.
  const HOOK = "<svg class='hook' viewBox='0 0 32 46' aria-hidden='true'>" +
    "<circle cx='16' cy='5' r='3.2' fill='none' stroke='#bdc7d6' stroke-width='2'/>" +
    "<path d='M16 8.2 V31 A7 7 0 0 1 2 31 V24.5 M2 24.5 L6.5 29' fill='none' stroke='#bdc7d6' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/>" +
    "</svg>";
  function line(main) {
    const phases = main.querySelectorAll(".phase");
    if (!phases.length) return;
    const track = document.createElement("div");
    track.className = "track";
    track.innerHTML = "<div class='paid'></div>" + HOOK;
    main.appendChild(track);
    const paid = track.querySelector(".paid"), hook = track.querySelector(".hook");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let y = 0, swing = 0, lastScroll = scrollY, top = 0, len = 0;
    function measure() {
      const first = phases[0], last = phases[phases.length - 1];
      top = first.offsetTop + 20;
      len = Math.max(0, last.offsetTop + last.offsetHeight - 30 - top);
      track.style.top = top + "px";
      track.style.height = len + "px";
    }
    function want() { // the middle of the screen, on the line
      const mainTop = main.getBoundingClientRect().top + scrollY;
      return Math.min(len, Math.max(0, scrollY + innerHeight * 0.5 - mainTop - top));
    }
    function frame() {
      const to = want();
      y = still ? to : y + (to - y) * 0.14;
      const speed = scrollY - lastScroll;
      lastScroll = scrollY;
      swing = still ? 0 : swing * 0.9 + Math.max(-14, Math.min(14, speed * 0.5)) * 0.1;
      paid.style.height = y + "px";
      hook.style.transform = "translateY(" + (y - 2) + "px) rotate(" + (-swing).toFixed(2) + "deg)";
      requestAnimationFrame(frame);
    }
    measure();
    y = want();
    addEventListener("resize", measure);
    addEventListener("load", measure);
    if (document.fonts) document.fonts.ready.then(measure);
    document.addEventListener("toggle", measure, true); // a "More" opened or closed
    requestAnimationFrame(frame);
  }

  // cards into columns and the line drawn, again whenever the width changes
  function settle(main) {
    stack();
    line(main);
    let width = innerWidth;
    addEventListener("resize", () => { if (innerWidth !== width) { width = innerWidth; stack(); } });
  }

  // "Updated ..." from when the page's files were last changed
  function stamp(el) {
    const when = new Date(document.lastModified);
    if (!isNaN(when)) el.textContent = "Updated " + when.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
  }

  return { esc, inline, cap, slug, parse, item, card, settle, stamp };
})();
