// The builds page, in markdown, between the two backticks below. builds.html draws the page from it.
// "## Next build - <version>": the changes finished since the last build, waiting for the next one.
// "## <version> - <date> - <name>": a build sent out, with what it changed (the name is optional). Newest first: the first one is the current build.
// When a build goes out: rename "Next build - 0.2.0" to "0.2.0 - <date>", and start a new empty "Next build" above it.
// It is a short, plain version for players; the full list is CHANGELOG.md in the game's folder.
// Inside it, write a backtick as \` and don't write ${
window.BUILDS = `
## Next build - 0.2.0
- **Version number.** Shown at the bottom of the loading screen and saved with your run stats.
- **More detail in exported run stats.** Extra lives and nights the Sleeper paid for are now recorded.

## 0.1.0 - 15 December 2026 - Private Playtest
- **The first private playtest build.**
`;
