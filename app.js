"use strict";

function initialize(data) {
  const { opponents } = data;

  const apiForm = document.querySelector("#api-form");
  const apiKey = document.querySelector("#api-key");
  const connectButton = document.querySelector("#connect-button");
  const personalBreakdown = document.querySelector("#personal-breakdown");
  const personalChart = document.querySelector("#personal-chart");
  const memberStatus = document.querySelector("#member-status");
  const heading = document.querySelector("#page-title");
  const greeting = document.querySelector("#greeting");
  const search = document.querySelector("#search");
  const sortOrder = document.querySelector("#sort-order");
  const list = document.querySelector("#target-list");
  const mobileFilters = document.querySelector("#mobile-filters");
  const saved = new Set();
  let view = "all";
  let selectedMember = null;
  const categories = [
    { label: "Too hard", group: "hard" },
    { label: "V Tough", group: "very-tough" },
    { label: "Tough", group: "tough" },
    { label: "Even", group: "even" },
    { label: "Easy", group: "easy" },
    { label: "Too weak", group: "weak" },
    { label: "Unavailable", group: "unknown" },
  ];
  const selectedCategories = new Set(categories.map(category => category.label));
  const personalStats = [
    { key: "strength", label: "Strength", short: "STR" },
    { key: "defense", label: "Defense", short: "DEF" },
    { key: "speed", label: "Speed", short: "SPD" },
    { key: "dexterity", label: "Dexterity", short: "DEX" },
  ];

  function matchup(ratio) {
    if (ratio === null) return categories[6];
    if (ratio < 0.5) return categories[5];
    if (ratio < 0.9) return categories[4];
    if (ratio < 1.1) return categories[3];
    if (ratio < 3) return categories[2];
    if (ratio < 6) return categories[1];
    return categories[0];
  }

  function compact(number) {
    return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 2 }).format(number);
  }

  function estimatedFairFight(attackerStats, defenderStats) {
    if (!Number.isFinite(attackerStats) || attackerStats <= 0 ||
        !Number.isFinite(defenderStats) || defenderStats <= 0) return null;
    return 1 + (8 / 3) * Math.sqrt(defenderStats / attackerStats);
  }

  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function renderPersonalChart(stats) {
    const largest = Math.max(...personalStats.map(stat => stats[stat.key]));
    personalChart.replaceChildren(...personalStats.map(stat => {
      const value = stats[stat.key];
      const row = element("li", "personal-chart-row");
      row.setAttribute("aria-label", stat.label + ": " + value.toLocaleString("en"));
      row.title = stat.label + ": " + value.toLocaleString("en");
      const track = element("span", "personal-chart-track");
      const bar = element("span", "personal-chart-bar");
      bar.style.width = (largest > 0 ? value / largest * 100 : 0) + "%";
      track.append(bar);
      track.setAttribute("aria-hidden", "true");
      row.append(element("span", "personal-chart-label", stat.short), track,
        element("span", "personal-chart-value", compact(value)));
      return row;
    }));
  }

  function icon(id) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", "#" + id);
    svg.append(use);
    svg.setAttribute("aria-hidden", "true");
    return svg;
  }

  function estimateSource(label, sourceName, total, used) {
    const button = element("button", "estimate-source" + (used ? " selected" : ""), label);
    const description = sourceName + ": " +
      (total === null ? "Unavailable" : total.toLocaleString("en")) + (used ? " (used)" : "");
    button.type = "button";
    button.setAttribute("aria-label", description);
    button.setAttribute("aria-expanded", "false");
    const tooltip = element("span", "estimate-tooltip", description);
    tooltip.setAttribute("aria-hidden", "true");
    button.append(tooltip);
    button.addEventListener("click", () => {
      button.setAttribute("aria-expanded", String(button.getAttribute("aria-expanded") !== "true"));
    });
    button.addEventListener("blur", () => button.setAttribute("aria-expanded", "false"));
    button.addEventListener("keydown", event => {
      if (event.key === "Escape") button.setAttribute("aria-expanded", "false");
    });
    return button;
  }

  const chartRows = new Map();
  for (const category of categories) {
    const row = element("div", "chart-row " + category.group);
    const label = element("label", "chart-label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = true;
    label.append(checkbox, document.createTextNode(category.label));
    const track = element("div", "chart-track");
    const bar = element("div", "chart-bar");
    const value = element("strong", "chart-value");
    track.append(bar);
    row.append(label, track, value);
    document.querySelector("#matchup-chart").append(row);

    const mobileLabel = element("label", "mobile-filter-option");
    const mobileCheckbox = document.createElement("input");
    mobileCheckbox.type = "checkbox";
    mobileCheckbox.checked = true;
    const mobileValue = element("span", "mobile-filter-value");
    mobileLabel.append(mobileCheckbox, document.createTextNode(category.label), mobileValue);
    document.querySelector("#mobile-filter-options").append(mobileLabel);
    for (const input of [checkbox, mobileCheckbox]) {
      input.addEventListener("change", () => {
        if (input.checked) selectedCategories.add(category.label);
        else selectedCategories.delete(category.label);
        render();
      });
    }
    chartRows.set(category.label, { row, bar, value, checkbox, mobileLabel, mobileCheckbox, mobileValue });
  }

  function targetRow(target, member) {
    const ratio = target.stats === null || member.stats === null ? null : target.stats / member.stats;
    const risk = matchup(ratio);
    const row = element("div", "target-row");
    const player = element("div", "player");
    const playerCopy = element("div", "player-copy");
    const profile = element("a", "player-name", target.name);
    profile.href = "https://www.torn.com/profiles.php?XID=" + target.id;
    profile.target = "_blank";
    profile.rel = "noopener noreferrer";
    playerCopy.append(profile, element("span", "player-id", "[" + target.id + "]" +
      (target.level === null ? "" : " · LVL " + target.level)));
    player.append(playerCopy);
    const stats = element("div", "row-stat");
    const value = element("div", "stat-value", target.stats === null ? "Unavailable" : compact(target.stats));
    if (target.stats !== null) value.title = target.stats.toLocaleString("en");
    const sources = element("div", "estimate-sources");
    sources.append(
      estimateSource("BSP", "BSP", target.bsp,
        target.source === "BSP" || target.source === "BSP (single source)"),
      estimateSource("FF", "FF Scouter", target.ffscouter,
        target.source === "FF Scouter" || target.source === "FF Scouter (single source)")
    );
    stats.append(value, sources);
    const relative = element("div", "relative");
    const bar = element("div", "bar " + risk.group);
    const fill = document.createElement("span");
    fill.style.width = (ratio === null ? 0 : Math.min(ratio / 6 * 100, 100)) + "%";
    bar.append(fill);
    relative.append(bar, element("span", "relative-value", ratio === null ? "—" : ratio.toFixed(2) + "×"));
    const comparison = element("div", "comparison");
    const fairFight = estimatedFairFight(member.stats, target.stats);
    const fairFightCell = element("div", "fair-fight");
    const fairFightText = fairFight === null ? "—" : fairFight.toFixed(2) + "×";
    fairFightCell.setAttribute("aria-label", "Estimated Fair Fight: " +
      (fairFight === null ? "unavailable" : fairFightText));
    fairFightCell.append(element("span", "fair-fight-label", "Est. FF"),
      element("span", "fair-fight-value", fairFightText));
    comparison.append(stats, relative, fairFightCell);
    const riskWrap = element("div", "row-risk");
    riskWrap.append(element("span", "risk " + risk.group, risk.label));
    if (target.difference !== null && target.difference >= 1.5) {
      const variance = element("span", "variance", "High variance");
      variance.title = "FF Scouter and BSP estimates differ by at least 1.5×; review both estimates.";
      riskWrap.append(variance);
    }
    const save = element("button", "save-button" + (saved.has(target.id) ? " saved" : ""));
    save.type = "button";
    save.setAttribute("aria-label", (saved.has(target.id) ? "Remove " : "Add ") + target.name + (saved.has(target.id) ? " from shortlist" : " to shortlist"));
    save.setAttribute("aria-pressed", String(saved.has(target.id)));
    save.title = saved.has(target.id) ? "Remove from shortlist" : "Add to shortlist";
    save.append(icon("icon-bookmark"));
    save.addEventListener("click", () => {
      if (saved.has(target.id)) saved.delete(target.id); else saved.add(target.id);
      render();
    });
    row.append(player, comparison, riskWrap, save);
    return row;
  }

  function render() {
    const member = selectedMember;
    document.querySelector(".board-section").hidden = !member;
    mobileFilters.hidden = !member;
    if (!member) mobileFilters.open = false;
    apiForm.hidden = !!member;
    personalBreakdown.hidden = !member;
    if (!member) {
      document.querySelector("#your-stats").textContent = "—";
      document.querySelector("#your-stats").title = "";
      list.replaceChildren();
      return;
    }
    document.querySelector("#your-stats").textContent = compact(member.stats);
    document.querySelector("#your-stats").title = member.stats.toLocaleString("en");
    const counts = Object.fromEntries(categories.map(category => [category.label, 0]));
    for (const target of opponents) {
      const ratio = target.stats === null || member.stats === null ? null : target.stats / member.stats;
      counts[matchup(ratio).label]++;
    }
    for (const category of categories) {
      const { row, bar, value, checkbox, mobileLabel, mobileCheckbox, mobileValue } = chartRows.get(category.label);
      row.hidden = category.label === "Unavailable" && counts.Unavailable === 0;
      mobileLabel.hidden = row.hidden;
      checkbox.checked = selectedCategories.has(category.label);
      mobileCheckbox.checked = checkbox.checked;
      bar.style.width = (counts[category.label] / opponents.length * 100) + "%";
      value.textContent = member.stats === null && category.label !== "Unavailable" ?
        "—" : String(counts[category.label]);
      mobileValue.textContent = value.textContent;
    }
    const visibleCategories = categories.filter(category => !chartRows.get(category.label).row.hidden);
    const selectedCount = visibleCategories.filter(category => selectedCategories.has(category.label)).length;
    document.querySelector("#mobile-filter-count").textContent = selectedCount + "/" + visibleCategories.length;
    document.querySelector("#count-total").textContent = opponents.length;
    document.querySelector("#roster-count").textContent = opponents.length;
    document.querySelector("#saved-count").textContent = saved.size;
    const query = search.value.trim().toLowerCase();
    const filtered = opponents.filter(target => {
      const matchesSearch = target.name.toLowerCase().includes(query) || String(target.id).includes(query);
      const ratio = target.stats === null || member.stats === null ? null : target.stats / member.stats;
      const matchesRisk = selectedCategories.has(matchup(ratio).label);
      return matchesSearch && matchesRisk && (view === "all" || saved.has(target.id));
    });
    filtered.sort((a, b) => {
      if (sortOrder.value === "name") return a.name.localeCompare(b.name);
      if (a.stats === null || b.stats === null) return (a.stats === null) - (b.stats === null);
      return sortOrder.value === "highest" ? b.stats - a.stats : a.stats - b.stats;
    });
    list.replaceChildren(...filtered.map(target => targetRow(target, member)));
    document.querySelector("#empty-state").hidden = filtered.length !== 0;
  }

  async function tornUserData(selection, key) {
    const response = await fetch("https://api.torn.com/v2/user/" + selection, {
      headers: { Authorization: "ApiKey " + key },
      cache: "no-store",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
    });
    if (!response.ok) throw new Error("Torn request failed (HTTP " + response.status + ").");
    const result = await response.json();
    if (result && result.error) {
      const code = Number.isInteger(result.error.code) ? " (code " + result.error.code + ")" : "";
      throw new Error("Torn rejected the request" + code + ". Check your key and its Limited access.");
    }
    if (!result || typeof result !== "object") throw new Error("Torn returned an invalid response.");
    return result;
  }

  apiForm.addEventListener("submit", async event => {
    event.preventDefault();
    const key = apiKey.value.trim();
    apiKey.value = "";
    if (!key) {
      memberStatus.textContent = "Enter a Torn API key.";
      return;
    }
    connectButton.disabled = true;
    memberStatus.textContent = "Loading your profile and battle stats from Torn…";
    try {
      const profile = await tornUserData("basic", key);
      if (!profile.profile || typeof profile.profile.name !== "string" || !profile.profile.name.trim()) {
        throw new Error("Torn returned an invalid profile name.");
      }
      const result = await tornUserData("battlestats", key);
      const total = result.battlestats && result.battlestats.total;
      if (!Number.isFinite(total) || total <= 0) {
        throw new Error("Torn returned no usable battle-stat total.");
      }
      const breakdown = {};
      for (const stat of personalStats) {
        const detail = result.battlestats[stat.key];
        if (!detail || !Number.isFinite(detail.value) || detail.value < 0) {
          throw new Error("Torn returned an invalid battle-stat breakdown.");
        }
        breakdown[stat.key] = detail.value;
      }
      renderPersonalChart(breakdown);
      selectedMember = { stats: total };
      greeting.replaceChildren(document.createTextNode("Hello, "),
        element("span", "greeting-name", profile.profile.name));
      greeting.hidden = false;
      heading.replaceChildren(element("span", "faction-own", "Night Watch"), document.createTextNode(" vs "),
        element("span", "faction-opponent", data.opponentName), document.createTextNode(" stat analysis"));
      document.title = heading.textContent;
      memberStatus.textContent = "";
      render();
    } catch (error) {
      memberStatus.textContent = error instanceof TypeError ?
        "Could not connect to Torn. Check your connection and try again." :
        (error instanceof SyntaxError ? "Torn returned an invalid response." : error.message);
    } finally {
      connectButton.disabled = false;
    }
  });
  mobileFilters.addEventListener("keydown", event => {
    if (event.key === "Escape" && mobileFilters.open) {
      mobileFilters.open = false;
      mobileFilters.querySelector("summary").focus();
    }
  });
  for (const control of [search, sortOrder]) {
    control.addEventListener(control === search ? "input" : "change", render);
  }
  for (const button of document.querySelectorAll(".view-button")) {
    button.addEventListener("click", () => {
      view = button.dataset.view;
      for (const item of document.querySelectorAll(".view-button")) {
        const active = item === button;
        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", String(active));
      }
      render();
    });
  }
  document.title = heading.textContent;
  render();
}

if (!window.WAR_STAT_DATA || Object.prototype.hasOwnProperty.call(window.WAR_STAT_DATA, "members") ||
    !Array.isArray(window.WAR_STAT_DATA.opponents) || !window.WAR_STAT_DATA.opponents.length) {
  document.querySelector("#data-error").hidden = false;
  document.querySelector("#dashboard").hidden = true;
} else {
  initialize(window.WAR_STAT_DATA);
}
