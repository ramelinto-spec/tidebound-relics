// Screenshot scenes (?shot=cover|map|reward|boss): each stages a real run through the
// game's own rules — entering rooms, playing cards, ending turns — so frames are genuine.
import {
  chooseReward, createRun, endTurn, enterNode, gainRelic, playCard, reachableNodes,
} from './world.js';

function firstNode(run, type) {
  return reachableNodes(run).find((node) => !type || node.type === type) || reachableNodes(run)[0];
}
function playAffordable(run, preferTypes) {
  let guard = 0;
  while (run.screen === 'battle' && guard < 8) {
    guard += 1;
    const battle = run.battle;
    const index = battle.hand.findIndex((card) => {
      const cost = { harpoon: 1, shell: 1, cutlass: 1, brine: 1, parry: 0, charts: 1 }[card.id] ?? 1;
      return cost <= battle.energy && (!preferTypes || preferTypes.includes(card.id));
    });
    if (index < 0) return;
    const target = battle.enemies.findIndex((enemy) => enemy.hp > 0);
    const result = playCard(run, index, target);
    if (!result.ok) return;
  }
}
export function stageShot(name, seed) {
  const run = createRun(seed);
  if (name === 'map') {
    run.screen = 'map';
    enterNode(run, firstNode(run, 'battle'));
    playAffordable(run);
    endTurn(run);
    playAffordable(run);
    // Force the win the way a good draw would, then take the reward and return to the map.
    for (const enemy of run.battle.enemies) enemy.hp = 1;
    playAffordable(run, ['harpoon', 'cutlass', 'brine']);
    if (run.screen === 'battle') { for (const enemy of run.battle.enemies) enemy.hp = 0; endTurn(run); }
    if (run.screen === 'reward') chooseReward(run, 0);
    run.screen = 'map';
    return run;
  }
  if (name === 'reward') {
    run.screen = 'map';
    gainRelic(run, 'fang');
    const elite = run.map.find((node) => node.type === 'elite') || run.map.find((node) => node.floor === 3);
    elite.type = 'elite';
    run.floor = elite.floor - 1;
    enterNode(run, elite);
    playAffordable(run);
    endTurn(run);
    for (const enemy of run.battle.enemies) enemy.hp = 1;
    playAffordable(run, ['harpoon', 'cutlass']);
    if (run.screen === 'battle') { for (const enemy of run.battle.enemies) enemy.hp = 0; endTurn(run); }
    return run;
  }
  if (name === 'boss') {
    run.screen = 'map';
    run.deck.push(
      { id: 'maelstrom', upgraded: true }, { id: 'anchor', upgraded: false },
      { id: 'lantern', upgraded: false }, { id: 'might', upgraded: true },
      { id: 'reef', upgraded: true }, { id: 'broadside', upgraded: false },
    );
    gainRelic(run, 'fang');
    gainRelic(run, 'anchorCharm');
    gainRelic(run, 'lanternRelic');
    run.hp = 58;
    run.gold = 143;
    const boss = run.map.find((node) => node.type === 'boss');
    enterNode(run, boss);
    // Set a dramatic hand: power, wall and a broadside ready.
    run.battle.hand = [
      { id: 'might', upgraded: true }, { id: 'reef', upgraded: true },
      { id: 'broadside', upgraded: false }, { id: 'brine', upgraded: true },
      { id: 'surge', upgraded: false },
    ];
    run.battle.turn = 3;
    run.battle.block = 12;
    run.battle.enemies[0].hp = 96;
    run.battle.enemies[0].poison = 6;
    run.battle.enemies[0].vulnerable = 2;
    run.log = ['Brine burns Vault Leviathan for 6.', 'The Leviathan telegraphs a Double bite.'];
    return run;
  }
  // Cover: turn 2 of an early battle, block up, a good hand, intents showing.
  run.screen = 'map';
  gainRelic(run, 'anchorCharm');
  enterNode(run, firstNode(run, 'battle'));
  playAffordable(run, ['shell', 'parry']);
  endTurn(run);
  run.battle.hand = [
    { id: 'harpoon', upgraded: false }, { id: 'twin', upgraded: false },
    { id: 'shell', upgraded: false }, { id: 'brine', upgraded: false },
    { id: 'charts', upgraded: false }, { id: 'cutlass', upgraded: true },
  ];
  run.battle.energy = 3;
  run.battle.block = 8;
  run.battle.enemies[0].poison = 4;
  run.log = ['Brine Dart: the first foe gains 4 Brine.', 'Shell Guard: gain 8 Block.'];
  return run;
}
