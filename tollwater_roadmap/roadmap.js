// The roadmap, in markdown, between the two backticks below. index.html draws the page from it.
// (A .js file, so the page also works when opened straight from disk.)
// Inside it, write a backtick as \` and don't write ${
window.ROADMAP = `
# Tollwater - Roadmap

Three phases. **Now** is for the private playtest: anything that confuses testers, costs them a run unfairly,
skews the feedback, or is a quick visual fix. **Early Access** is polish and content worth showing on a store
page. **Full release** is longevity, more languages and new platforms.

---

## Now - private playtest

### HUD / UI
- **Priority, small: left click for the first cast of the night.** Today the first cast needs Space or the "Cast" box on the boat panel, while every later cast is a left click anywhere. Testers expect a left click to work every time.
  - Suggested: a left click on the water, outside the boat panel, casts with the selected bait. Clicks on the panel keep doing what they do now, so managing storage can't cast by accident.
  - Alternative, if that still causes accidental casts: the first left click shows "Click again to cast" and the second one casts.
- **Weight in the hold vs. the toll** during play, beside the timing bar. Players can't tell if they need to risk.
- **Pause keeps the line where it is.** The camera stays put too. Today the hook seems to reel up empty, and players think the run broke.
- **Float above the bar.** The float sits on top and the bar underneath is a plain white strip, so the timing part is easier to see.
- **Hold actions are clearer and can be undone.** Each fish gets an icon for "to toll" or "for a relic point", and the fish shows as a silhouette once used. Undo stays available until the night ends. A relic point can't be undone once it has been spent.
- **Rewrite How to Play as an interactive mini tutorial.** Testers found the current three pages busy and wordy. Replace the pages with a short guided session where you learn by doing:
  - One step at a time, each with one short line: cast, stop the float on a zone, cast again, reel in, use your fish, pay the toll.
  - Can be skipped, and replayed from the menu.
  - Shiny, frenzy, relics and the merchant are introduced later, or left for players to find, instead of all being explained up front.
  - Bite practice moves here: each bite stays hidden until you have met it once, and each bite's practice has a streak counter. (Moved from Early Access.)
- **Relic selection (altar): fix clumsy alignment.** Some parts of the screen sit out of line. The exact spots still need listing, ideally from a screenshot.
- **Run-over screen:** a "Main menu" button next to "Try again".
- **Bug: an offered fish adds a lantern instead of relighting one.** Offering a fish at the bottom should relight a lost life. If no life is lost, decide whether it adds a lantern or the offer isn't available.
  - Seen in play, night 22 / 24: the bar shows 9 lanterns, 4 lit and 5 dark. Each offer had added a lantern, so the row kept growing.

### Gameplay / balance
- **Bug report: Anchor Chain seems broken, and the snap risk keeps rising.** The relic says "the snap risk stops rising after 7 casts". The code (rules.lua \`nextRisk\`) does cap it, but it counts the casts that wear the line (\`strain\`), not every cast. Likely causes of the report:
  - Frenzy casts and Calm Eye perfects don't wear the line, so the cap can arrive well after the 7th cast the player counts.
  - Bone Needle halves the risk only on the cast after a perfect, so the number jumps back up after a normal hit, even when capped.

  Fix: start counting every cast toward the 7, so it matches the text the player reads, and show "Anchor Chain" beside the snap risk once it has stopped rising. Reproduce with \`--relics=anchorchain\` first to confirm.
- **Recovering from a miss.** Today a miss costs a life, the toll still rises the next night, and half the shortfall is added on top. Testers end up missing two nights in a row, which ends the run. Review:
  - holding the toll for a night after a miss, and/or
  - a smaller carried debt.
- **Sell relics back** for 1 point less than they cost (a 1-point relic sells for 0), with a confirmation. This is so builds can change late in a run.

### Art fixes
- The merchant is drawn bigger than the player in the boat window. Match their scale.
- Two big statues on layer 1 float with nothing under them.
- The bridge runs straight into a solid wall.
- The eye monument sits too close to the section above it. Lower it.
- Anglerfish event: fix the slow, jittery movement. Its light should flash like an angler's lure instead of glowing steadily like a jellyfish.

### Data (suggested)
- Save each cast's bite type and how far off the hit was, so bite difficulty can be read straight from the exports.

---

## Early Access

### Art
- **Review every fish sprite for things that don't fit the theme.** Go zone by zone and flag any fish that clashes with its area or with the fish around it. Fish are on screen all the time, so this comes first.
- **Red zone rework.**
  - Its fish and creatures look too alike and are dull. Give them more variety in shape and colour.
  - Fill the empty spaces in the background.
- **Merchant boat:** bigger and closer to our boat's style, with stock and trinkets piled on deck.
- **Toll Keeper:** the number of fish thrown onto the scales matches the fish offered. This may need a small throw sprite for each fish; test that first.
- **Game over:** a better animation of the boat sinking.
- **Lives lanterns:** redesign.
- **The bottom:** review the final encounter, and give runs that go deeper something to see instead of the scene standing still.
- **Tackle relics change the tackle you see.** A relic that changes the tackle shows on the line, hook or float while it is owned. Examples:
  - Barbed Hook, Black Hook, Fat Hooks, Two-Headed Hook, The Sleeper's Hook
  - Lead Sinker, Old Bobber, Iron Line
  - Glass Lure, Silver Lure

  Some relics would affect the same part, so each part needs a rule for which relic it shows.
- **Bait takes the fish's eye.** Once hooked, the bait (worm, shrimp, squid) replaces the fish's eye, like a parasite steering it deeper. The Dwellers' eye-worm already rides inside the fish (eyeworm.lua), so build on that.

### Random events
- New: merfolk with tridents.
- Review how often every event appears.

### HUD / UI
- **"New" markers for Encyclopedia completion.** Cheap, since the books already track what has been found, and it sets up Completion % in Full release.
  - **In runs:** a small green "New" orb on anything not yet in the Encyclopedia: relic picks at the altar, wares in the shop, and a fish the first time it's caught. It should be small enough for players who don't care about completion to ignore.
  - **In the menus:** badges on the Encyclopedia button and on each book (creatures, relics, wares, areas) for entries found but not yet opened.
- **Bite types:** better visuals for each bite's odds.

### Audio
- **Ambience by depth:** the surface waves fade out and each area has its own sound. It has to cope with fast dives and fast reels.

### Platform / store
- **Steam achievements:** draft the list.
- **Move all in-game text into one string table.** This has to happen before any translation.
- **Korean, Japanese, Simplified Chinese.** Needs CJK fonts.
- **Linux build.** LÖVE makes it cheap, and it covers Steam Deck too.

---

## Full release

### Longevity
- **Completion %:** Encyclopedia completion unlocks permanent, switchable buffs for steadier runs. Builds on the "New" markers from Early Access.
- **Challenge runs:** several run options with their own rules, for players working on the Encyclopedia. Each challenge cleared gives a permanent unlock, like Megabonk's challenge unlocks. This sits alongside the Completion % buffs as a second way to earn permanent unlocks.
  - Some entries could be found only in challenges, which gives completionists a reason to play them.
  - Decide the challenge list and what each one unlocks once the Completion % buffs are set, so the two don't overlap.
- **Camera mode:** photograph random events to fill a new Encyclopedia section.

### Languages
- Russian, Spanish, Portuguese, French, German.

### Ports
- **Android:** needs touch controls and bigger text.
- **iOS:** after Android, sharing the same touch work.
`;
