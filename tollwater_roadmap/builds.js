// The builds page, in markdown, between the two backticks below. builds.html draws the page from it.
// "## Next build - <version>": the changes finished since the last build, waiting for the next one.
// "## <version> - <date> - <name>": a build sent out, with what it changed (the name is optional). Newest first: the first one is the current build.
// When a build goes out: rename "Next build" to "<version> - <date>", and start a new empty "Next build" above it.
// It is a short, plain version for players; the full list is CHANGELOG.md in the game's folder.
// Inside it, write a backtick as \` and don't write ${
window.BUILDS = `
## Next build

## 0.2.0 - 18 December 2026

### New
- **Animated shrimp and squid baits**, with new icons to match.
- **Sell fish** from storage any night, or at the merchant.
- **Undo** offered, sold or traded fish until the night ends.
- **Keep fishing at the bottom** for bigger fish.
- **Closed mouths on the hook** for the Gulper, Thousand-tooth and Many-eye. The Gulper is redrawn.
- **Bestiary:** hover a fish to see it hooked, or its star for the shiny.
- **The eye dome wakes** on the way down to the Abyss.
- **New merchant boat.**
- **Version number** on the loading screen.

### Changes
- **Storage stays at 5/5.** A 6th fish sells the lightest one (for half price).
- **Lives max out at 5.** Interface 'growing' on extra lives fixed.
- **The Sleeper's Hook** comes in every run on first visit.
- **Frenzies.** Every frenzy cast counts as a perfect hit.
- **Left click** to make the first cast rather than having to click the box first.
- **Pausing** keeps your line in place.
- **About 17 MB smaller** download.

### Interface
- **One status box** with the night, lives, toll, hold, purse and relic points, also while you fish.
- **New icons**, the same in every menu.
- **Simpler timing bar.** Snap odds centred above it, "+8 lb" when a fish bites, the float sits higher.
- **Tidier altar and merchant**, with smaller cards.
- **Boat buttons stay put.**
- **Main menu button** on the run-over screen.
- **New pictures** for Midnight and Hadal; the Areas page no longer zooms in.
- Keys shown in tooltips, cleaner buttons, smaller bait icons.

### Fixes
- **Anchor Chain** stops the snap risk after 7 casts, as it says.
- **Run summary:** Spare Hook snaps counted (was breaking expected snaps), real deepest depth shown correctly.
- **Huge weights** fit (21.0M lb).
- **Altar:** relic bar no longer overlaps the trade panel.
- **Frenzies** no longer graphically jump when a fish hangs the other way.
- **Anglerfish** glides smoothly.
- Graphical fixes: squid arms, Toll Keeper's robe, coral, statues, bridge and scenery in the rock.

### Art
- New Twilight mural, fires at the bottom, plants under the far city.

## 0.1.0 - 15 December 2026 - Private Playtest
- **The first private playtest build.**
`;
