// Run rules: a branching map of rooms ending at the Vault Leviathan, turn-based card
// battles with telegraphed intents, card rewards, rest sites, a shop and strange events.
import { CARDS, RELICS, STARTER_DECK, cardView } from './cards.js';
import { ENEMIES } from './enemies.js';

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
    return ((state >>> 0) % 100000) / 100000;
  };
}
export function createRun(seed = 7) {
  const rng = makeRng(seed * 2654435761);
  const run = {
    seed, rng, screen: 'title', hp: 72, maxHp: 72, gold: 60,
    deck: STARTER_DECK.map((id) => ({ id, upgraded: false })),
    relics: ['compass'], floor: -1, nodeId: null, map: buildMap(rng),
    battle: null, reward: null, shop: null, event: null, log: [],
    battlesWon: 0, cardsPlayed: 0, message: '',
  };
  return run;
}
function buildMap(rng) {
  const floors = 8;
  const nodes = [];
  const types = ['battle', 'battle', 'battle', 'elite', 'rest', 'shop', 'event'];
  for (let floor = 0; floor < floors; floor += 1) {
    const count = floor === floors - 1 ? 1 : 3;
    for (let lane = 0; lane < count; lane += 1) {
      let type;
      if (floor === floors - 1) type = 'boss';
      else if (floor === 0) type = 'battle';
      else if (floor === floors - 2 && lane === 1) type = 'rest';
      else type = types[Math.floor(rng() * types.length)];
      nodes.push({
        id: `${floor}-${lane}`, floor, lane, type, done: false,
        x: count === 1 ? 640 : 340 + lane * 300 + (rng() - 0.5) * 60,
        y: 632 - floor * 63, next: [],
      });
    }
  }
  for (const node of nodes) {
    if (node.floor >= floors - 1) continue;
    const above = nodes.filter((other) => other.floor === node.floor + 1);
    for (const target of above) {
      if (above.length === 1 || Math.abs(target.lane - node.lane) <= 1) node.next.push(target.id);
    }
    if (node.next.length === 0 && above.length > 0) node.next.push(above[0].id);
  }
  return nodes;
}
export function reachableNodes(run) {
  if (run.floor < 0) return run.map.filter((node) => node.floor === 0);
  const current = run.map.find((node) => node.id === run.nodeId);
  if (!current) return [];
  return current.next.map((id) => run.map.find((node) => node.id === id)).filter(Boolean);
}
function shuffle(run, list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(run.rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function pickEnemies(run, node) {
  const pool = ['crab', 'eel', 'jelly', 'statue', 'siren'];
  if (node.type === 'boss') return ['leviathan', 'jelly'];
  if (node.type === 'elite') return [pool[3 + Math.floor(run.rng() * 2)], pool[Math.floor(run.rng() * 3)]];
  const count = node.floor < 2 ? 2 : (run.rng() < 0.55 ? 2 : 3);
  return Array.from({ length: count }, () => pool[Math.floor(run.rng() * pool.length)]);
}
export function enterNode(run, node) {
  run.floor = node.floor;
  run.nodeId = node.id;
  node.done = true;
  if (node.type === 'rest') { run.screen = 'rest'; return; }
  if (node.type === 'shop') { openShop(run); return; }
  if (node.type === 'event') { openEvent(run); return; }
  startBattle(run, node);
}
function startBattle(run, node) {
  const scale = node.type === 'boss' ? 1.12 : 1 + node.floor * 0.09 + (node.type === 'elite' ? 0.25 : 0);
  const enemies = pickEnemies(run, node).map((kind, index) => {
    const base = ENEMIES[kind];
    const hp = Math.round(base.hp * scale);
    return {
      kind, name: base.name, hue: base.hue, boss: Boolean(base.boss),
      hp, maxHp: hp, block: 0, poison: run.relics.includes('vial') ? 3 : 0,
      vulnerable: 0, strength: 0, moveIndex: index % base.moves.length,
      intent: base.moves[index % base.moves.length], flash: 0,
    };
  });
  run.battle = {
    node, enemies, turn: 1, energy: 0, maxEnergy: 3 + (run.relics.includes('lanternRelic') ? 1 : 0),
    block: run.relics.includes('anchorCharm') ? 8 : 0, strength: 0, poison: 0, energyPerTurn: 0,
    drawPile: shuffle(run, run.deck.map((card) => ({ ...card }))),
    hand: [], discard: [], exhaust: [], selected: -1, over: false,
  };
  run.screen = 'battle';
  run.log = [`${node.type === 'boss' ? 'The Vault Leviathan rises!' : 'Something stirs in the flooded dark...'}`];
  beginTurn(run, true);
}
function drawCards(run, count) {
  const battle = run.battle;
  for (let i = 0; i < count; i += 1) {
    if (battle.hand.length >= 8) return;
    if (battle.drawPile.length === 0) {
      battle.drawPile = shuffle(run, battle.discard);
      battle.discard = [];
    }
    if (battle.drawPile.length === 0) return;
    battle.hand.push(battle.drawPile.pop());
  }
}
function beginTurn(run, first = false) {
  const battle = run.battle;
  if (!first) battle.block = 0;
  battle.energy = battle.maxEnergy + battle.energyPerTurn;
  drawCards(run, 5 + (first && run.relics.includes('compass') ? 1 : 0));
  for (const enemy of battle.enemies) {
    enemy.block = 0;
    const moves = ENEMIES[enemy.kind].moves;
    enemy.intent = moves[enemy.moveIndex % moves.length];
  }
}
function damageEnemy(run, enemy, amount) {
  let dealt = amount + run.battle.strength + (run.relics.includes('fang') ? 1 : 0);
  if (enemy.vulnerable > 0) dealt = Math.floor(dealt * 1.5);
  const blocked = Math.min(enemy.block, dealt);
  enemy.block -= blocked;
  enemy.hp -= dealt - blocked;
  enemy.flash = 1;
  return dealt - blocked;
}
function damagePlayer(run, amount) {
  const battle = run.battle;
  const blocked = Math.min(battle.block, amount);
  battle.block -= blocked;
  run.hp -= amount - blocked;
  return amount - blocked;
}
export function playCard(run, handIndex, targetIndex = -1) {
  const battle = run.battle;
  if (!battle || battle.over) return { ok: false, reason: 'no battle' };
  const card = battle.hand[handIndex];
  if (!card) return { ok: false, reason: 'no card' };
  const view = cardView(card);
  if (view.cost > battle.energy) { run.message = 'Not enough Energy.'; return { ok: false, reason: 'energy' }; }
  const alive = battle.enemies.filter((enemy) => enemy.hp > 0);
  let targets = [];
  if (view.target === 'enemy') {
    const target = battle.enemies[targetIndex];
    if (!target || target.hp <= 0) { battle.selected = handIndex; return { ok: false, reason: 'pick target' }; }
    targets = [target];
  } else if (view.target === 'all') targets = alive;
  battle.energy -= view.cost;
  battle.hand.splice(handIndex, 1);
  battle.selected = -1;
  run.cardsPlayed += 1;
  const e = view.effect;
  const notes = [];
  for (const target of targets) {
    if (e.damage) {
      let total = 0;
      for (let hit = 0; hit < (e.hits || 1); hit += 1) total += damageEnemy(run, target, e.damage);
      notes.push(`${view.name} hits ${target.name} for ${total}.`);
    }
    if (e.poison) { target.poison += e.poison; notes.push(`${target.name} gains ${e.poison} Brine.`); }
    if (e.vulnerable) { target.vulnerable += e.vulnerable; notes.push(`${target.name} is Vulnerable.`); }
  }
  if (e.block) { battle.block += e.block; notes.push(`Gain ${e.block} Block.`); }
  if (e.heal) { run.hp = Math.min(run.maxHp, run.hp + e.heal); notes.push(`Heal ${e.heal} HP.`); }
  if (e.strength) { battle.strength += e.strength; notes.push(`Gain ${e.strength} Strength.`); }
  if (e.energy) { battle.energy += e.energy; notes.push(`Gain ${e.energy} Energy.`); }
  if (e.energyPerTurn) { battle.energyPerTurn += e.energyPerTurn; notes.push('The lantern burns brighter each turn.'); }
  if (e.draw) drawCards(run, e.draw);
  (e.exhaust ? battle.exhaust : battle.discard).push(card);
  run.log = [...notes, ...run.log].slice(0, 4);
  checkBattleEnd(run);
  return { ok: true };
}
function checkBattleEnd(run) {
  const battle = run.battle;
  if (!battle || battle.over) return;
  if (run.hp <= 0) {
    run.hp = 0;
    battle.over = true;
    run.screen = 'defeat';
    return;
  }
  if (battle.enemies.every((enemy) => enemy.hp <= 0)) {
    battle.over = true;
    run.battlesWon += 1;
    if (run.relics.includes('pearl')) run.hp = Math.min(run.maxHp, run.hp + 4);
    if (battle.node.type === 'boss') { run.screen = 'victory'; return; }
    const goldBase = battle.node.type === 'elite' ? 55 : 28;
    const gold = Math.round((goldBase + Math.floor(run.rng() * 18)) * (run.relics.includes('coin') ? 1.4 : 1));
    run.gold += gold;
    run.reward = {
      gold,
      cards: randomCards(run, 3),
      relic: battle.node.type === 'elite' ? randomRelic(run) : null,
    };
    if (run.reward.relic) gainRelic(run, run.reward.relic);
    run.screen = 'reward';
  }
}
export function endTurn(run) {
  const battle = run.battle;
  if (!battle || battle.over) return;
  battle.discard.push(...battle.hand);
  battle.hand = [];
  battle.selected = -1;
  const notes = [];
  for (const enemy of battle.enemies) {
    if (enemy.hp <= 0) continue;
    if (enemy.poison > 0) {
      enemy.hp -= enemy.poison;
      notes.push(`Brine burns ${enemy.name} for ${enemy.poison}.`);
      enemy.poison = Math.max(0, enemy.poison - 1);
      if (enemy.hp <= 0) continue;
    }
    const move = enemy.intent;
    if (move.kind === 'attack') {
      let total = 0;
      for (let hit = 0; hit < (move.hits || 1); hit += 1) total += damagePlayer(run, move.value + enemy.strength);
      notes.push(`${enemy.name}: ${move.label} — you take ${total}.`);
    } else if (move.kind === 'defend') {
      enemy.block += move.value;
      notes.push(`${enemy.name}: ${move.label} (+${move.value} Block).`);
    } else if (move.kind === 'buff') {
      enemy.strength += move.value;
      notes.push(`${enemy.name}: ${move.label} (+${move.value} Strength).`);
    } else {
      battle.poison += move.value;
      notes.push(`${enemy.name}: ${move.label} (+${move.value} Brine on you).`);
    }
    enemy.moveIndex += 1;
    if (enemy.vulnerable > 0) enemy.vulnerable -= 1;
  }
  if (battle.poison > 0 && run.hp > 0) {
    run.hp -= battle.poison;
    notes.push(`Brine burns you for ${battle.poison}.`);
    battle.poison = Math.max(0, battle.poison - 1);
  }
  run.log = [...notes, ...run.log].slice(0, 4);
  battle.turn += 1;
  checkBattleEnd(run);
  if (!battle.over) beginTurn(run);
}
function randomCards(run, count) {
  const pool = Object.keys(CARDS).filter((id) => !STARTER_DECK.includes(id) || run.rng() < 0.3);
  return shuffle(run, pool).slice(0, count).map((id) => ({ id, upgraded: false }));
}
function randomRelic(run) {
  const pool = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  return pool.length > 0 ? pool[Math.floor(run.rng() * pool.length)] : null;
}
export function gainRelic(run, id) {
  if (!id || run.relics.includes(id)) return;
  run.relics.push(id);
  if (id === 'shellRelic') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
}
export function chooseReward(run, index) {
  if (index >= 0 && run.reward && run.reward.cards[index]) run.deck.push(run.reward.cards[index]);
  run.reward = null;
  run.screen = 'map';
}
export function restChoice(run, choice) {
  if (choice === 'heal') run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.35));
  if (choice === 'upgrade') {
    const candidates = run.deck.filter((card) => !card.upgraded);
    if (candidates.length > 0) candidates[Math.floor(run.rng() * candidates.length)].upgraded = true;
  }
  run.screen = 'map';
}
function openShop(run) {
  run.shop = {
    cards: randomCards(run, 3).map((card) => ({ card, price: 45 + Math.floor(run.rng() * 40), sold: false })),
    healPrice: 40, removePrice: 60, healed: false, removed: false,
  };
  run.screen = 'shop';
}
export function shopBuy(run, index) {
  const item = run.shop && run.shop.cards[index];
  if (!item || item.sold || run.gold < item.price) { run.message = 'Not enough gold.'; return false; }
  run.gold -= item.price;
  item.sold = true;
  run.deck.push(item.card);
  return true;
}
export function shopService(run, kind) {
  if (!run.shop) return false;
  if (kind === 'heal' && !run.shop.healed && run.gold >= run.shop.healPrice) {
    run.gold -= run.shop.healPrice;
    run.shop.healed = true;
    run.hp = Math.min(run.maxHp, run.hp + 25);
    return true;
  }
  if (kind === 'remove' && !run.shop.removed && run.gold >= run.shop.removePrice && run.deck.length > 6) {
    run.gold -= run.shop.removePrice;
    run.shop.removed = true;
    const basic = run.deck.findIndex((card) => STARTER_DECK.includes(card.id) && !card.upgraded);
    run.deck.splice(basic >= 0 ? basic : 0, 1);
    return true;
  }
  run.message = 'Not enough gold.';
  return false;
}
function openEvent(run) {
  const events = [
    { title: 'The Singing Conch', text: 'A conch hums with a drowned choir. Press it to your ear?',
      choices: [
        { label: 'Listen (+1 random card, lose 6 HP)', apply: (r) => { r.hp -= 6; r.deck.push(randomCards(r, 1)[0]); } },
        { label: 'Walk away', apply: () => {} },
      ] },
    { title: 'A Chest in the Silt', text: 'Barnacled, heavy, and faintly ticking.',
      choices: [
        { label: 'Pry it open (+70 gold, 50% lose 8 HP)', apply: (r) => { r.gold += 70; if (r.rng() < 0.5) r.hp -= 8; } },
        { label: 'Leave it sleeping', apply: () => {} },
      ] },
    { title: 'The Old Keeper', text: 'A ghostly keeper offers tea that tastes of storms.',
      choices: [
        { label: 'Drink (heal 14 HP)', apply: (r) => { r.hp = Math.min(r.maxHp, r.hp + 14); } },
        { label: 'Trade stories (upgrade a card)', apply: (r) => restChoiceSilent(r) },
      ] },
  ];
  run.event = events[Math.floor(run.rng() * events.length)];
  run.screen = 'event';
}
function restChoiceSilent(run) {
  const candidates = run.deck.filter((card) => !card.upgraded);
  if (candidates.length > 0) candidates[Math.floor(run.rng() * candidates.length)].upgraded = true;
}
export function eventChoice(run, index) {
  if (run.event && run.event.choices[index]) run.event.choices[index].apply(run);
  run.event = null;
  if (run.hp <= 0) { run.hp = 0; run.screen = 'defeat'; return; }
  run.screen = 'map';
}
export function runScore(run) {
  return run.battlesWon * 120 + run.floor * 60 + run.deck.length * 8 + run.relics.length * 45
    + (run.screen === 'victory' ? 600 : 0) + Math.max(0, run.hp);
}
