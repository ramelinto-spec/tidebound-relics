// Card and relic catalogue for Tidebound Relics. Effects are data; world.js interprets them,
// so a new card is one row here. `plus` values apply when a card is upgraded at a rest site.
export const CARDS = {
  harpoon: { name: 'Harpoon Throw', cost: 1, type: 'attack', target: 'enemy', hue: 205,
    text: 'Deal 7 damage.', effect: { damage: 7 }, plus: { damage: 10 } },
  cutlass: { name: 'Brass Cutlass', cost: 1, type: 'attack', target: 'enemy', hue: 36,
    text: 'Deal 6 damage. Draw 1 card.', effect: { damage: 6, draw: 1 }, plus: { damage: 9, draw: 1 } },
  twin: { name: 'Twin Currents', cost: 1, type: 'attack', target: 'enemy', hue: 190,
    text: 'Deal 4 damage twice.', effect: { damage: 4, hits: 2 }, plus: { damage: 6, hits: 2 } },
  maelstrom: { name: 'Maelstrom', cost: 2, type: 'attack', target: 'all', hue: 262,
    text: 'Deal 9 damage to ALL enemies.', effect: { damage: 9, aoe: true }, plus: { damage: 13, aoe: true } },
  anchor: { name: 'Anchor Slam', cost: 2, type: 'attack', target: 'enemy', hue: 222,
    text: 'Deal 14 damage. Apply 2 Vulnerable.', effect: { damage: 14, vulnerable: 2 }, plus: { damage: 18, vulnerable: 3 } },
  brine: { name: 'Brine Dart', cost: 1, type: 'skill', target: 'enemy', hue: 140,
    text: 'Apply 5 Brine (poison).', effect: { poison: 5 }, plus: { poison: 8 } },
  venom: { name: 'Venom Bloom', cost: 1, type: 'skill', target: 'all', hue: 118,
    text: 'Apply 3 Brine to ALL enemies.', effect: { poison: 3, aoe: true }, plus: { poison: 5, aoe: true } },
  shell: { name: 'Shell Guard', cost: 1, type: 'skill', target: 'self', hue: 174,
    text: 'Gain 8 Block.', effect: { block: 8 }, plus: { block: 12 } },
  reef: { name: 'Reef Wall', cost: 2, type: 'skill', target: 'self', hue: 160,
    text: 'Gain 15 Block. Draw 1 card.', effect: { block: 15, draw: 1 }, plus: { block: 20, draw: 1 } },
  parry: { name: 'Riposte', cost: 0, type: 'skill', target: 'self', hue: 48,
    text: 'Gain 4 Block.', effect: { block: 4 }, plus: { block: 7 } },
  surge: { name: 'Tidal Surge', cost: 0, type: 'skill', target: 'self', hue: 196,
    text: 'Gain 1 Energy. Draw 1 card. Exhaust.', effect: { energy: 1, draw: 1, exhaust: true }, plus: { energy: 2, draw: 1, exhaust: true } },
  charts: { name: 'Sunken Charts', cost: 1, type: 'skill', target: 'self', hue: 44,
    text: 'Draw 3 cards.', effect: { draw: 3 }, plus: { draw: 4 } },
  might: { name: 'Kraken Might', cost: 1, type: 'power', target: 'self', hue: 348,
    text: 'Gain 2 Strength for this battle.', effect: { strength: 2 }, plus: { strength: 3 } },
  expose: { name: 'Expose the Hull', cost: 1, type: 'skill', target: 'enemy', hue: 24,
    text: 'Apply 3 Vulnerable. Draw 1 card.', effect: { vulnerable: 3, draw: 1 }, plus: { vulnerable: 4, draw: 1 } },
  mend: { name: 'Pearl Mend', cost: 1, type: 'skill', target: 'self', hue: 320,
    text: 'Heal 6 HP. Exhaust.', effect: { heal: 6, exhaust: true }, plus: { heal: 10, exhaust: true } },
  siphon: { name: 'Siphon Pearl', cost: 1, type: 'attack', target: 'enemy', hue: 300,
    text: 'Deal 6 damage. Heal 3 HP.', effect: { damage: 6, heal: 3 }, plus: { damage: 9, heal: 5 } },
  broadside: { name: 'Broadside', cost: 3, type: 'attack', target: 'all', hue: 12,
    text: 'Deal 16 damage to ALL enemies.', effect: { damage: 16, aoe: true }, plus: { damage: 22, aoe: true } },
  lantern: { name: 'Storm Lantern', cost: 1, type: 'power', target: 'self', hue: 52,
    text: 'Gain 1 Energy each turn. Exhaust.', effect: { energyPerTurn: 1, exhaust: true }, plus: { energyPerTurn: 1, energy: 1, exhaust: true } },
};
export const STARTER_DECK = [
  'harpoon', 'harpoon', 'harpoon', 'harpoon', 'shell', 'shell', 'shell', 'shell',
  'cutlass', 'brine', 'parry', 'charts',
];
export const RELICS = {
  compass: { name: 'Brass Compass', text: 'Draw 1 extra card on turn 1.' },
  anchorCharm: { name: 'Anchor Charm', text: 'Start each battle with 8 Block.' },
  pearl: { name: 'Mending Pearl', text: 'Heal 4 HP after each battle.' },
  fang: { name: 'Leviathan Fang', text: 'Your attacks deal +1 damage.' },
  vial: { name: 'Brine Vial', text: 'Enemies start with 3 Brine.' },
  coin: { name: 'Sunken Coin', text: 'Gain 40% more gold.' },
  lanternRelic: { name: 'Keeper Lantern', text: '+1 max Energy.' },
  shellRelic: { name: 'Tortoise Shell', text: '+12 max HP, heal 12.' },
};
export function cardView(card) {
  const base = CARDS[card.id];
  return {
    ...base,
    name: card.upgraded ? `${base.name}+` : base.name,
    effect: card.upgraded && base.plus ? base.plus : base.effect,
  };
}
export function effectText(card) {
  const view = cardView(card);
  if (!card.upgraded) return view.text;
  const e = view.effect;
  const parts = [];
  if (e.damage) parts.push(`Deal ${e.damage} damage${e.hits ? ` ${e.hits} times` : ''}${e.aoe ? ' to ALL enemies' : ''}.`);
  if (e.block) parts.push(`Gain ${e.block} Block.`);
  if (e.poison) parts.push(`Apply ${e.poison} Brine${e.aoe ? ' to ALL enemies' : ''}.`);
  if (e.vulnerable) parts.push(`Apply ${e.vulnerable} Vulnerable.`);
  if (e.draw) parts.push(`Draw ${e.draw} card${e.draw > 1 ? 's' : ''}.`);
  if (e.energy) parts.push(`Gain ${e.energy} Energy.`);
  if (e.energyPerTurn) parts.push(`Gain ${e.energyPerTurn} Energy each turn.`);
  if (e.strength) parts.push(`Gain ${e.strength} Strength.`);
  if (e.heal) parts.push(`Heal ${e.heal} HP.`);
  if (e.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}
