// Enemy catalogue: each foe telegraphs an intent (attack, defend, buff, brine) so the
// player plans block and targets around it — the heart of the deckbuilder loop.
export const ENEMIES = {
  crab: { name: 'Copper Crab', hp: 34, hue: 18, moves: [
    { kind: 'attack', value: 7, label: 'Claw snap' },
    { kind: 'defend', value: 8, label: 'Shell up' },
    { kind: 'attack', value: 10, label: 'Crush' },
  ] },
  eel: { name: 'Glass Eel', hp: 28, hue: 160, moves: [
    { kind: 'attack', value: 6, hits: 2, label: 'Twin bite' },
    { kind: 'brine', value: 3, label: 'Brine spit' },
    { kind: 'attack', value: 11, label: 'Lunge' },
  ] },
  jelly: { name: 'Lantern Jelly', hp: 30, hue: 292, moves: [
    { kind: 'brine', value: 4, label: 'Sting bloom' },
    { kind: 'buff', value: 2, label: 'Glow brighter' },
    { kind: 'attack', value: 9, label: 'Tentacle lash' },
  ] },
  statue: { name: 'Tide Statue', hp: 52, hue: 210, moves: [
    { kind: 'defend', value: 12, label: 'Stone ward' },
    { kind: 'attack', value: 13, label: 'Flood fist' },
    { kind: 'attack', value: 8, label: 'Wave push' },
  ] },
  siren: { name: 'Reef Siren', hp: 42, hue: 330, moves: [
    { kind: 'attack', value: 10, label: 'Shatter note' },
    { kind: 'buff', value: 2, label: 'Crescendo' },
    { kind: 'brine', value: 3, label: 'Salt curse' },
  ] },
  leviathan: { name: 'Vault Leviathan', hp: 150, hue: 256, boss: true, moves: [
    { kind: 'attack', value: 14, label: 'Tail sweep' },
    { kind: 'defend', value: 16, label: 'Scale wall' },
    { kind: 'attack', value: 9, hits: 2, label: 'Double bite' },
    { kind: 'buff', value: 3, label: 'Deep rage' },
    { kind: 'attack', value: 20, label: 'Abyssal slam' },
  ] },
};
export function intentText(enemy) {
  const move = enemy.intent;
  if (!move) return '';
  if (move.kind === 'attack') return `Attacks for ${move.value + enemy.strength}${move.hits ? ` x${move.hits}` : ''}`;
  if (move.kind === 'defend') return `Gains ${move.value} Block`;
  if (move.kind === 'buff') return `Gains ${move.value} Strength`;
  return `Applies ${move.value} Brine to you`;
}
