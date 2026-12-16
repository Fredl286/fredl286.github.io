// The public copy of the roadmap, in markdown, between the two backticks below. index.html draws the page from it.
// It is a short, plain version for players; the full roadmap is ROADMAP.md in the game's folder.
// Inside it, write a backtick as \` and don't write ${
window.ROADMAP = `
# Tollwater - Roadmap

What's being worked on now, what comes next, and what's planned for later.
Expect this list to grow as playtest feedback and data come in.

---

## Now - private playtest

### HUD / UI
- **Left click for the first cast.** Start each night with a left click, not just Space.
- **Weight vs. toll on screen.** See how close your catch is to the toll while you fish.
- **Pausing keeps your line in place.**
- **New snap risk display.** Redesigned and centred above the timing bar.
- **Clearer timing bar.** The float sits above the bar, so it's easier to read.
- **Clearer resource management actions, with undo.** Icons show what each fish is for, and you can undo until the night ends.
- **New How to Play.** A short hands-on tutorial in place of the current pages. Skip it or replay it any time.
- **Tidier relic selection screen.**
- **Relic bar stays in place with extra slots.** With many relic slots, the bar no longer runs into the bait trade.
- **See your relics trigger.** Each relic shows on screen when it takes effect, like "Feeding Frenzy!" does.
- **Filters and sorting for your runs.** Show only wins or finished runs, and sort by any column.
- **Main menu button on the run-over screen.**
- **Readable depths after a run.** The run summary and your runs list show your real deepest depth.
- **Offering a fish relights a lantern.** Today it adds a new one instead of relighting a lost one.
- **Tidier lives bar.** With lots of extra lives, the bar shows 5 lanterns and a "+" count instead of growing.

### Gameplay / balance
- **Anchor Chain works as described.** The snap risk stops rising after 7 casts, frenzy casts included, and you'll see when it's working.
- **Easier recovery after a missed toll.** Explore no 'debt' carried over. One miss shouldn't so often lead to a second.
- **Sell relics back.** Get 1 point less than you paid, so you can change your build late in a run.
- **The bottom's relic stays special.** You earn it at the bottom in every run you reach it, and it's never offered at the altar.
- **Extra lives balance (being explored).** Checking whether runs can gather too many extra lives.
- **Full storage sells the extra fish.** Storage stops at 5/5, and a fish caught with it full is sold for money.
- **Frenzy bites rework (being explored).** Making the nibble, solid bite and Monster Bite rolls feel fairer and less down to luck.
- **Selling fish mid-night (being explored).** Sell a fish during the night for money to spend at the merchant.

### Art fixes
- **Merchant drawn at the same scale as the player.**
- **Scenery fixes.** Floating statues, a bridge that runs into a wall, and a monument that sits too high.
- **Cleaner squid frenzy.** The ink and the arms fit together without loose ends.
- **Smoother anglerfish.** Smoother movement, and a light that flashes like a lure.

### Testing
- **More detailed run stats.** To help balance how hard each bite is.

### Balance
- **Playtest run analysis.** Reading testers' runs to see where and why runs end.
- **First balance pass.** Tolls, bait prices and snap risk adjusted from what the runs show.
- **Relic review.** Fixing relics that are never picked or always picked.

---

## Early Access

### Art
- **Fish review.** Every fish checked to make sure it fits its area.
- **Red zone rework.** More varied creatures and fuller backgrounds.
- **New merchant boat.** Bigger, and piled with goods.
- **Toll Keeper.** The fish thrown on the scales match the ones you offered.
- **Better game-over animation.**
- **Redesigned life lanterns.**
- **The bottom.** A better final encounter.
- **Relics on your tackle.** Relics like the Barbed Hook or Silver Lure show on your line, hook or float.
- **Bait takes the fish's eye.** Your worm, shrimp or squid replaces the eye of the fish it hooks.

### Random events
- **Merfolk with tridents.** A new event.
- **Rebalanced event frequency.**

### HUD / UI
- **"New" markers.** A green orb marks relics, wares and fish you haven't found yet, and the Encyclopedia shows what's new.
- **Clearer bite odds.**

### Audio
- **Ambience by depth.** Each area gets its own sound.

### Balance
- **Relic balance.** Fine-tuning every relic so each build can win.
- **Ongoing run reviews.** Each new build's runs checked to keep the game fair.

### Platform / store
- **Steam achievements.**
- **Korean, Japanese and Simplified Chinese.**
- **Linux and Steam Deck.**
- **Controller support.** Play the whole game with a controller, menus included.

---

## Full release

### Longevity
- **Encyclopedia rewards.** Filling the Encyclopedia unlocks permanent buffs you can switch on or off.
- **Challenge runs.** Runs with special rules that unlock permanent rewards.
- **Camera mode.** Photograph random events for a new Encyclopedia section.
- **Endless leaderboards.** See how far your endless runs get against other players.

### Go deeper
- **New regions through the door.** The map grows past the bottom, with new areas, fish and creatures to find.

### Languages
- **Russian, Spanish, Portuguese, French and German.**

### Ports
- **Android.** With touch controls.
- **iOS.** After Android.
`;
