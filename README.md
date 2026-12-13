# Tidebound Relics

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ramelinto-spec/tidebound-relics/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ramelinto-spec/tidebound-relics/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder in a drowned vault. You are the Keeper, a brass-helmeted
diver with a lantern, a 12-card starter deck and 3 Energy a turn. Cross an
8-floor branching map of battles, elites, rest sites, a wreck merchant and
strange events — every path ends at the **Vault Leviathan**.

Every enemy telegraphs its **intent** (attack, block, buff, or brine), so each
turn is a puzzle: spend Energy on harpoons and maelstroms, stack Shell Guard
block, poison with Brine, expose hulls to Vulnerable, then end the turn and
take what you could not prevent. Win battles to draft 1 of 3 cards, beat
elites for relics that bend the rules, upgrade cards at rest sites, thin your
deck at the shop — and die, and the tide takes the whole run.

Controls: mouse clicks cards, enemies, map rooms and buttons; keys 1-8 select
cards, Enter ends the turn, Esc cancels targeting, M mutes the synthesised
sound.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Static files only, no build step, no network requests, no libraries — plain
canvas and WebAudio. `main.ts` hands the game in: it copies `game/` and
`screenshots/` to `/output` and writes the dossier with the kit's library.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
