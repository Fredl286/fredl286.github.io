// The builds page, in markdown, between the two backticks below. builds.html draws the page from it.
// "## Next build - <version>": the changes finished since the last build, waiting for the next one.
// "## <version> - <date> - <name>": a build sent out, with what it changed (the name is optional). Newest first: the first one is the current build.
// When a build goes out: rename "Next build - 0.2.0" to "0.2.0 - <date>", and start a new empty "Next build" above it.
// It is a short, plain version for players; the full list is CHANGELOG.md in the game's folder.
// Inside it, write a backtick as \` and don't write ${
window.BUILDS = `
## Next build - 0.2.0
- **Pausing keeps your line in place.** The view stays where you left it.
- **Stronger frenzies.** Every frenzy cast counts as a perfect hit for weight.
- **New snap risk display.** The odds for each hit, centred above the timing bar.
- **Cleaner timing bar panel.** Fewer words, and "+8 lb" pops up when a fish bites.
- **Toll, hold and purse while you fish.** One box with the night, lives, toll, hold, purse and relic points.
- **Extra lives shown as +1, +2.** The lives bar no longer grows with lots of extra lives.
- **New HUD icons.** Gold line icons for the night, lives, toll, hold, purse, relic points and shop.
- **The float sits higher on the timing bar.**
- **Left click for the first cast.** Click the water to start each night, not just Space.
- **Version number.** Shown at the bottom of the loading screen and saved with your run stats.
- **More detail in exported run stats.** Extra lives and nights the Sleeper paid for are now recorded.
- **Smaller download.** The game is about 17 MB smaller.
- Fixed graphical bug: coral clipping.
- Fixed graphical bug: floating statues.
- Fixed graphical bug: scenery clipping into rock.
- Fixed graphical bug: bridge clipping.
- Fixed graphical bug: no plants at the foot of the far city.
- New art: the Twilight mural and the fires at the bottom.

## 0.1.0 - 15 December 2026 - Private Playtest
- **The first private playtest build.**
`;
