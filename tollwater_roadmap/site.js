// What every page of the site shares: reading the markdown in roadmap.js and builds.js, drawing each
// section as a fold-out panel, and the fishing line down the left with its hook.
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
    return "<li>" + inline(it.head) +
      (it.points.length ? "<ul>" + it.points.map(p => "<li>" + inline(p) + "</li>").join("") + "</ul>" : "") +
      it.paras.map(p => "<p>" + inline(p) + "</p>").join("") + "</li>";
  }

  // a section: its heading, which folds one panel in or out, with its groups stacked in the panel
  function section(s) { // { id, cls, accent, title, sub, status, groups, open }
    const groups = s.groups.filter(g => g.items.length);
    return "<section class='phase " + s.cls + "' id='" + s.id + "' style='--accent:" + s.accent + "'>" +
      "<span class='float'></span>" +
      "<details class='fold'" + (s.open ? " open" : "") + "><summary class='phase-head'><h2>" + esc(s.title) + "</h2>" +
      (s.sub ? "<span class='sub'>" + esc(s.sub) + "</span>" : "") +
      "<span class='status'>" + s.status + "</span></summary>" +
      "<div class='card notes'>" + (groups.map(g => (g.name ? "<h3>" + esc(g.name) + "</h3>" : "") +
        "<ul>" + g.items.map(item).join("") + "</ul>").join("") || "<p class='empty'>Nothing yet.</p>") +
      "</div></details></section>";
  }

  // a link to one section (builds.html#v0-2-2, or a tab) opens it
  function openLinked() {
    const sec = location.hash && document.getElementById(location.hash.slice(1));
    const fold = sec && sec.querySelector(".fold");
    if (fold && !fold.open) { fold.open = true; sec.scrollIntoView(); }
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
    document.addEventListener("toggle", measure, true); // a section folded in or out
    requestAnimationFrame(frame);
  }

  // the linked section opened, and the line drawn
  function settle(main) {
    openLinked();
    addEventListener("hashchange", openLinked);
    // folding a section by hand drops the link to it, so its tab can open it again
    main.addEventListener("click", e => { if (e.target.closest("summary")) history.replaceState(null, "", location.pathname + location.search); });
    line(main);
  }

  // "Updated ..." from when the page's files were last changed
  function stamp(el) {
    const when = new Date(document.lastModified);
    if (!isNaN(when)) el.textContent = "Updated " + when.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
  }

  return { esc, inline, cap, slug, parse, section, settle, stamp };
})();
