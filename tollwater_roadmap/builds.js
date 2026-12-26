// The builds page, in markdown, between the two backticks below. builds.html draws the page from it.
// "## Next build - <version>": the changes finished since the last build, waiting for the next one.
// "## <version> - <date> - <name>": a build sent out, with what it changed (the name is optional). Newest first: the first one is the current build.
// When a build goes out: rename "Next build" to "<version> - <date>", and start a new empty "Next build" above it.
// Patch notes for players: one short sentence a line, under New, Gameplay, Interface, Graphics or Fixes.
// The full list is CHANGELOG.md in the game's folder.
// Inside it, write a backtick as \` and don't write ${
window.BUILDS = `
## Next build - 0.2.3

### New
- Seven new timing bars, so every area has its own.
- Four new relics for longer lines and bigger frenzies.
- Merfolk swim past the sunken city.
- A long-legged crab climbs the rocks at the bottom.
- Two kinds of glowing fish in the deep.

### Gameplay
- Every 5 orbs bank a frenzy charge, and each cast grows a multiplier.
- Press F to spend all your charges, once a line.
- Snapping or reeling in first loses the charges.
- Fish sell only to the merchant, for their full weight.
- With a full hold, your lightest fish goes to the toll.
- Sea creatures roam at every depth, all the time.
- Click anywhere to cast from the boat.
- Casting with no bait shakes the Cast button.

### Interface
- Clearer, consistent names across the game.
- Shorter button tooltips.
- Proper buttons and sounds on the end screens.
- Filter and sort the Runs page.
- Delete a run with the small cross in its row.
- Esc on the main menu no longer closes the game, and Quit asks first.

### Graphics
- The red depths are rebuilt, with a great bell, rune stones and a living portal.
- A squid holds the great bell.
- The Sleeper, leviathan and anglerfish are redrawn.
- Cleaner relic icons.
- Frenzy effects block less of the view.
- Richer colours in the menus and the Shallows.
- Blue corals in the Shallows.
- The altar's boards glow softly.

### Fixes
- Tide Charm's 5th cast always adds double weight.
- Elder Deep has the same name on every screen.
- Quitting an endless run saves its extra nights.
- Graphical fixes: the Toll Keeper's bow, the hook showing through the bait.

## 0.2.2 - 19 December 2026

### New
- A hooded figure turns over a board for each new relic offer.
- Click the boards to open the altar.
- Click the merchant's boat to open the shop.

### Gameplay
- Nights start at the boat, and the altar and shop open when you want.
- Night 1's altar offers one 2-point relic and two 1-point relics.
- Altar offers are random, and always change on a refresh or a new night.
- Frenzies no longer make later casts heavier.
- Spare Hook keeps half the fish and resets the weight per cast.
- Anchor Chain is removed.

### Interface
- "Night N" fades in as each night begins.
- Hover the relic points or shop button to outline where they are.
- Used fish leave the screen once they can't be undone.

### Graphics
- A shooting star, now and then.
- Fog below the surface, in each area's colour.
- The Drowned Bell's tentacles move.
- The background anglerfish is smaller, and only appears from the Trench down.

### Fixes
- The Sleeper's Hook adds its own relic slot.
- The hook's barb no longer shows on a hooked fish.

## 0.2.1 - 18 December 2026

### Interface
- "Snap Chance" labels the odds over the timing bar.
- The Cast tooltip shows both keys.

### Fixes
- The F key shows again when a frenzy is ready.
- The dive no longer stops at a new area.

## 0.2.0 - 18 December 2026

### New
- Animated shrimp and squid baits.
- Sell stored fish any night, or at the merchant.
- Undo offered, sold or traded fish until the night ends.
- Keep fishing at the bottom for bigger fish.
- Hover a bestiary fish to see it hooked, or its star for the shiny.

### Gameplay
- Storage stays at 5, and a 6th fish sells the lightest for half price.
- Lives max out at 5.
- Every frenzy cast counts as a perfect hit.
- The Sleeper's Hook comes in every run on your first visit.
- Left click makes the first cast.
- Pausing keeps your line in place.

### Interface
- One status box for the night, lives, toll, hold, purse and relic points.
- New icons, the same in every menu.
- Simpler timing bar.
- Tidier altar and merchant screens.
- Boat buttons stay put.
- Main menu button on the run-over screen.
- Keys shown in tooltips.
- Version number on the loading screen.

### Graphics
- The Gulper is redrawn.
- The Gulper, Thousand-tooth and Many-eye close their mouths on the hook.
- The eye dome wakes on the way to the Abyss.
- New merchant boat.
- New Twilight mural.
- Fires at the bottom, and plants under the far city.
- New area pictures for Midnight and Hadal.

### Fixes
- Anchor Chain stops the snap risk after 7 casts.
- The run summary shows the right snaps and deepest depth.
- Huge weights fit on screen.
- The relic bar no longer overlaps the trade panel.
- The download is about 17 MB smaller.
- Graphical fixes: frenzies, extra lives, anglerfish, squid arms, Toll Keeper's robe, scenery.

## 0.1.0 - 15 December 2026 - Private Playtest

### New
- The first private playtest build.
`;
