// Canvas rendering for Tidebound Relics: battle (hand, energy, intents), the branching
// room map, rewards, rest, shop, events, title and run-end screens. layout() returns the
// clickable regions the input layer uses, so what you see is exactly what you can click.
import { CARDS, RELICS, cardView, effectText } from './cards.js';
import { intentText } from './enemies.js';
import { reachableNodes, runScore } from './world.js';

export const VIEW = { width: 1280, height: 720 };
const INK = '#081426';
const PANEL = '#12263f';
const EDGE = '#2b4a73';
const PAPER = '#eef6ff';
const MUTED = '#9db8d6';
const GOLD = '#ffc94d';
const TEAL = '#3fe0c5';
const ROSE = '#ff5d73';
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(ctx, value, x, y, size, color, align = 'left', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}
function wrap(ctx, value, x, y, maxWidth, size, color, lineHeight = 19) {
  ctx.font = `600 ${size}px system-ui, sans-serif`;
  const words = value.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    if (ctx.measureText(`${line} ${word}`).width > maxWidth && line) { lines.push(line); line = word; }
    else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  lines.forEach((entry, index) => text(ctx, entry, x, y + index * lineHeight, size, color, 'center', 600));
  return lines.length;
}
export function layout(run) {
  const items = [];
  if (run.screen === 'battle' && run.battle) {
    const battle = run.battle;
    battle.hand.forEach((card, index) => {
      const total = battle.hand.length;
      const x = 640 - total * 82 + index * 164;
      items.push({ id: 'card', index, x, y: 492 + (battle.selected === index ? -26 : 0), w: 154, h: 208 });
    });
    battle.enemies.forEach((enemy, index) => {
      if (enemy.hp > 0) items.push({ id: 'enemy', index, x: enemyX(index, battle.enemies.length) - 86, y: 150, w: 172, h: 250 });
    });
    items.push({ id: 'endTurn', x: 1096, y: 352, w: 156, h: 52 });
  }
  if (run.screen === 'map') {
    for (const node of reachableNodes(run)) items.push({ id: 'node', node, x: node.x - 34, y: node.y - 34, w: 68, h: 68 });
  }
  if (run.screen === 'reward' && run.reward) {
    run.reward.cards.forEach((card, index) => items.push({ id: 'rewardCard', index, x: 300 + index * 240, y: 250, w: 200, h: 270 }));
    items.push({ id: 'skipReward', x: 540, y: 560, w: 200, h: 48 });
  }
  if (run.screen === 'rest') {
    items.push({ id: 'restHeal', x: 330, y: 330, w: 280, h: 120 });
    items.push({ id: 'restUpgrade', x: 670, y: 330, w: 280, h: 120 });
  }
  if (run.screen === 'shop' && run.shop) {
    run.shop.cards.forEach((item, index) => items.push({ id: 'shopCard', index, x: 210 + index * 240, y: 220, w: 200, h: 270 }));
    items.push({ id: 'shopHeal', x: 330, y: 540, w: 280, h: 56 });
    items.push({ id: 'shopRemove', x: 670, y: 540, w: 280, h: 56 });
    items.push({ id: 'leaveShop', x: 1040, y: 640, w: 190, h: 48 });
  }
  if (run.screen === 'event' && run.event) {
    run.event.choices.forEach((choice, index) => items.push({ id: 'eventChoice', index, x: 390, y: 380 + index * 84, w: 500, h: 64 }));
  }
  if (['title', 'victory', 'defeat'].includes(run.screen)) {
    items.push({ id: 'confirm', x: 440, y: 560, w: 400, h: 64 });
  }
  return items;
}
function enemyX(index, count) {
  if (count === 1) return 900;
  if (count === 2) return 720 + index * 290;
  return 600 + index * 240;
}
function drawBackground(ctx, t) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, '#0d2b4a');
  gradient.addColorStop(0.6, '#0a1f3a');
  gradient.addColorStop(1, INK);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = 'rgba(63,224,197,0.10)';
  for (let i = 0; i < 46; i += 1) {
    const x = (i * 173) % VIEW.width;
    const y = ((i * 97 + t * (8 + (i % 5) * 3)) % VIEW.height);
    ctx.beginPath(); ctx.arc(x, VIEW.height - y, 1.6 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(6,16,32,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, 486);
  for (let x = 0; x <= VIEW.width; x += 80) ctx.lineTo(x, 486 + Math.sin(x / 130 + t * 0.7) * 7);
  ctx.lineTo(VIEW.width, VIEW.height); ctx.lineTo(0, VIEW.height);
  ctx.closePath(); ctx.fill();
}
function drawTopBar(ctx, run) {
  ctx.fillStyle = 'rgba(8,20,38,0.88)';
  ctx.fillRect(0, 0, VIEW.width, 58);
  ctx.strokeStyle = EDGE;
  ctx.beginPath(); ctx.moveTo(0, 58); ctx.lineTo(VIEW.width, 58); ctx.stroke();
  text(ctx, 'TIDEBOUND RELICS', 24, 29, 20, PAPER, 'left', 900);
  text(ctx, `HP ${run.hp}/${run.maxHp}`, 300, 29, 18, run.hp <= 18 ? ROSE : TEAL, 'left', 800);
  ctx.fillStyle = '#243a5c';
  roundRect(ctx, 398, 20, 150, 16, 8); ctx.fill();
  ctx.fillStyle = run.hp <= 18 ? ROSE : TEAL;
  roundRect(ctx, 398, 20, 150 * Math.max(0, run.hp / run.maxHp), 16, 8); ctx.fill();
  text(ctx, `Gold ${run.gold}`, 576, 29, 18, GOLD, 'left', 800);
  text(ctx, `Deck ${run.deck.length} cards`, 700, 29, 17, PAPER, 'left', 700);
  text(ctx, run.floor >= 0 ? `Floor ${run.floor + 1} of 8` : 'The descent begins', 862, 29, 17, MUTED, 'left', 700);
  run.relics.forEach((id, index) => {
    const x = 1050 + index * 42;
    ctx.fillStyle = '#1d3a5f';
    ctx.beginPath(); ctx.arc(x, 29, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, RELICS[id].name[0], x, 30, 16, GOLD, 'center', 900);
  });
}
function drawCard(ctx, card, x, y, w, h, options = {}) {
  const view = cardView(card);
  const affordable = options.affordable !== false;
  ctx.save();
  if (options.selected) { ctx.shadowColor = GOLD; ctx.shadowBlur = 24; }
  ctx.fillStyle = affordable ? '#f4ecd8' : '#b9b4a4';
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = options.selected ? GOLD : '#7a6a45';
  ctx.lineWidth = options.selected ? 4 : 2;
  roundRect(ctx, x, y, w, h, 14); ctx.stroke();
  ctx.fillStyle = `hsl(${view.hue} 62% 42%)`;
  roundRect(ctx, x + 7, y + 7, w - 14, 40, 10); ctx.fill();
  text(ctx, view.name, x + w / 2 + 14, y + 27, view.name.length > 14 ? 13 : w > 170 ? 16 : 14, '#ffffff', 'center', 900);
  // Art panel: a little scene of waves, a moon and the card's sigil.
  ctx.fillStyle = `hsl(${view.hue} 58% 78%)`;
  roundRect(ctx, x + 12, y + 54, w - 24, h * 0.34, 10); ctx.fill();
  ctx.fillStyle = `hsl(${view.hue} 70% 34%)`;
  ctx.beginPath(); ctx.arc(x + w * 0.72, y + 54 + h * 0.11, w * 0.11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = `hsl(${view.hue} 72% 38%)`;
  ctx.lineWidth = 4;
  for (let row = 0; row < 3; row += 1) {
    ctx.beginPath();
    for (let px = 0; px <= w - 36; px += 8) {
      const py = y + 66 + h * 0.16 + row * 13 + Math.sin(px / 16 + row) * 4;
      if (px === 0) ctx.moveTo(x + 18 + px, py); else ctx.lineTo(x + 18 + px, py);
    }
    ctx.stroke();
  }
  text(ctx, view.type === 'attack' ? '✦' : view.type === 'power' ? '♛' : '⬢', x + w / 2, y + 58 + h * 0.17, 44, `hsl(${view.hue} 75% 30%)`, 'center', 900);
  text(ctx, view.type.toUpperCase(), x + w / 2, y + 62 + h * 0.38, 12, '#6a5c38', 'center', 800);
  wrap(ctx, effectText(card), x + w / 2, y + 86 + h * 0.4, w - 26, w > 170 ? 16 : 14, '#2c2a20', 20);
  // Cost orb
  ctx.fillStyle = affordable ? TEAL : '#7d8a99';
  ctx.beginPath(); ctx.arc(x + 20, y + 20, 17, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#0b3b34'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, String(view.cost), x + 20, y + 21, 19, '#06302a', 'center', 900);
  if (options.keyLabel) text(ctx, options.keyLabel, x + w - 16, y + h - 16, 13, '#8a7a52', 'center', 800);
  ctx.restore();
}
function drawDiver(ctx, x, y, t, block) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2.2) * 5);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 104, 62, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c65b39';
  roundRect(ctx, -34, -52, 68, 118, 30); ctx.fill();
  ctx.fillStyle = '#e07a4e';
  roundRect(ctx, -34, -52, 34, 118, 30); ctx.fill();
  ctx.fillStyle = '#8a3d24';
  roundRect(ctx, -40, 28, 80, 20, 9); ctx.fill();
  // Brass diving helmet
  ctx.shadowColor = GOLD; ctx.shadowBlur = 12;
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.arc(0, -78, 42, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#b9822e';
  ctx.beginPath(); ctx.arc(0, -78, 42, Math.PI * 0.5, Math.PI * 1.5); ctx.fill();
  ctx.fillStyle = '#123a5c';
  ctx.beginPath(); ctx.arc(8, -78, 25, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a5518'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(8, -78, 25, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#f2c894';
  ctx.beginPath(); ctx.arc(10, -74, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#26304d';
  ctx.beginPath(); ctx.arc(15, -78, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(5, -78, 2.4, 0, Math.PI * 2); ctx.fill();
  // Lantern arm
  ctx.strokeStyle = '#c65b39'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(30, -28); ctx.lineTo(74, 6); ctx.stroke();
  ctx.shadowColor = GOLD; ctx.shadowBlur = 22;
  ctx.fillStyle = '#ffe9a8';
  roundRect(ctx, 62, 2, 26, 34, 7); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#8a6a2f'; ctx.lineWidth = 3;
  roundRect(ctx, 62, 2, 26, 34, 7); ctx.stroke();
  ctx.restore();
  if (block > 0) {
    ctx.strokeStyle = 'rgba(63,224,197,0.8)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y - 18, 104, Math.PI * 0.75, Math.PI * 1.9); ctx.stroke();
  }
}
function drawEnemy(ctx, enemy, x, y, t) {
  const scale = enemy.boss ? 1.45 : 1;
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2 + x) * 6);
  ctx.scale(scale, scale);
  if (enemy.flash > 0) { ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 26 * enemy.flash; }
  const body = `hsl(${enemy.hue} 58% 46%)`;
  const dark = `hsl(${enemy.hue} 62% 30%)`;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 88, 58, 11, 0, 0, Math.PI * 2); ctx.fill();
  if (enemy.kind === 'crab') {
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, 18, 58, 40, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = dark;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.arc(side * 66, -24, 24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.arc(side * 74, -38, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = dark;
      for (let leg = 0; leg < 3; leg += 1) {
        ctx.strokeStyle = dark; ctx.lineWidth = 8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(side * 44, 34 + leg * 14); ctx.lineTo(side * 82, 58 + leg * 13); ctx.stroke();
      }
    }
  } else if (enemy.kind === 'eel') {
    ctx.strokeStyle = body; ctx.lineWidth = 34; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-58, 62);
    ctx.bezierCurveTo(-20, -30, 34, 58, 18, -34);
    ctx.stroke();
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(20, -44, 30, 22, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    for (let tooth = 0; tooth < 4; tooth += 1) {
      ctx.beginPath();
      ctx.moveTo(34 + tooth * 7, -34); ctx.lineTo(38 + tooth * 7, -22); ctx.lineTo(41 + tooth * 7, -34);
      ctx.fill();
    }
  } else if (enemy.kind === 'jelly') {
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.arc(0, -18, 52, Math.PI, 0); ctx.quadraticCurveTo(52, 22, 30, 18);
    ctx.quadraticCurveTo(14, 30, 0, 18); ctx.quadraticCurveTo(-16, 30, -32, 18);
    ctx.quadraticCurveTo(-52, 22, -52, -18); ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 19, 20);
      ctx.bezierCurveTo(i * 19 + 14, 44, i * 19 - 14, 62, i * 19 + 6, 86);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,233,168,0.9)';
    ctx.beginPath(); ctx.arc(0, -26, 17, 0, Math.PI * 2); ctx.fill();
  } else if (enemy.kind === 'statue') {
    ctx.fillStyle = body;
    roundRect(ctx, -44, -58, 88, 128, 18); ctx.fill();
    ctx.fillStyle = dark;
    roundRect(ctx, -44, -58, 40, 128, 18); ctx.fill();
    ctx.fillStyle = GOLD;
    ctx.beginPath(); ctx.moveTo(-30, -58); ctx.lineTo(0, -96); ctx.lineTo(30, -58); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-44, -26); ctx.lineTo(-78, 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(44, -26); ctx.lineTo(78, 30); ctx.stroke();
  } else if (enemy.kind === 'siren') {
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(0, -66); ctx.quadraticCurveTo(40, -30, 30, 26);
    ctx.quadraticCurveTo(52, 62, 18, 84); ctx.quadraticCurveTo(-6, 58, -24, 84);
    ctx.quadraticCurveTo(-44, 48, -28, 16); ctx.quadraticCurveTo(-38, -34, 0, -66);
    ctx.fill();
    ctx.fillStyle = '#f2c894';
    ctx.beginPath(); ctx.arc(0, -52, 22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (let strand = -2; strand <= 2; strand += 1) {
      ctx.beginPath(); ctx.moveTo(strand * 11, -70);
      ctx.quadraticCurveTo(strand * 22, -30, strand * 15, 8); ctx.stroke();
    }
  } else {
    // Vault Leviathan
    ctx.strokeStyle = body; ctx.lineWidth = 52; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-88, 76);
    ctx.bezierCurveTo(-40, -52, 56, 44, 34, -48);
    ctx.stroke();
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(40, -58, 44, 32, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = dark;
    for (let spike = 0; spike < 5; spike += 1) {
      ctx.beginPath();
      ctx.moveTo(-58 + spike * 26, 30 - spike * 17);
      ctx.lineTo(-44 + spike * 26, -8 - spike * 17);
      ctx.lineTo(-30 + spike * 26, 32 - spike * 17);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    for (let tooth = 0; tooth < 5; tooth += 1) {
      ctx.beginPath();
      ctx.moveTo(52 + tooth * 9, -44); ctx.lineTo(57 + tooth * 9, -28); ctx.lineTo(61 + tooth * 9, -44);
      ctx.fill();
    }
  }
  ctx.shadowBlur = 0;
  // Eyes
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(-14, enemy.kind === 'crab' ? -12 : -40, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(14, enemy.kind === 'crab' ? -12 : -40, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#17233c';
  ctx.beginPath(); ctx.arc(-16, enemy.kind === 'crab' ? -12 : -40, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(12, enemy.kind === 'crab' ? -12 : -40, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function statusPills(ctx, enemy, x, y) {
  const pills = [];
  if (enemy.block > 0) pills.push([`Block ${enemy.block}`, TEAL]);
  if (enemy.poison > 0) pills.push([`Brine ${enemy.poison}`, '#7ee787']);
  if (enemy.vulnerable > 0) pills.push([`Vulnerable ${enemy.vulnerable}`, GOLD]);
  if (enemy.strength > 0) pills.push([`Strength +${enemy.strength}`, ROSE]);
  let cursor = x - pills.length * 52;
  for (const [label, color] of pills) {
    ctx.fillStyle = 'rgba(8,20,38,0.9)';
    roundRect(ctx, cursor, y, 100, 24, 12); ctx.fill();
    text(ctx, label, cursor + 50, y + 12, 12, color, 'center', 800);
    cursor += 106;
  }
}
function drawBattle(ctx, run, t) {
  const battle = run.battle;
  drawDiver(ctx, 196, 316, t, battle.block);
  text(ctx, 'The Keeper', 196, 448, 17, PAPER, 'center', 800);
  text(ctx, `Block ${battle.block}${battle.strength ? ` · Strength +${battle.strength}` : ''}${battle.poison ? ` · Brine ${battle.poison}` : ''}`,
    196, 472, 14, battle.block > 0 ? TEAL : MUTED, 'center', 700);
  battle.enemies.forEach((enemy, index) => {
    const x = enemyX(index, battle.enemies.length);
    if (enemy.hp <= 0) {
      ctx.globalAlpha = 0.25;
      drawEnemy(ctx, enemy, x, 330, t);
      ctx.globalAlpha = 1;
      text(ctx, 'defeated', x, 330, 18, MUTED, 'center', 800);
      return;
    }
    const targeted = battle.selected >= 0;
    if (targeted) {
      ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.setLineDash([8, 7]);
      ctx.beginPath(); ctx.arc(x, 316, 104, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    // Intent banner: what this enemy will do when you end the turn.
    ctx.fillStyle = 'rgba(8,20,38,0.92)';
    roundRect(ctx, x - 104, 96, 208, 52, 13); ctx.fill();
    ctx.strokeStyle = enemy.intent.kind === 'attack' ? ROSE : EDGE;
    ctx.lineWidth = 2;
    roundRect(ctx, x - 104, 96, 208, 52, 13); ctx.stroke();
    text(ctx, enemy.intent.kind === 'attack' ? '⚔ INTENT' : enemy.intent.kind === 'defend' ? '⬢ INTENT' : '✦ INTENT',
      x, 112, 12, enemy.intent.kind === 'attack' ? ROSE : GOLD, 'center', 900);
    text(ctx, intentText(enemy), x, 133, 15, PAPER, 'center', 800);
    drawEnemy(ctx, enemy, x, 316, t);
    text(ctx, enemy.name, x, 440, 17, PAPER, 'center', 800);
    ctx.fillStyle = '#243a5c';
    roundRect(ctx, x - 78, 452, 156, 15, 8); ctx.fill();
    ctx.fillStyle = ROSE;
    roundRect(ctx, x - 78, 452, 156 * Math.max(0, enemy.hp / enemy.maxHp), 15, 8); ctx.fill();
    text(ctx, `${Math.max(0, enemy.hp)} / ${enemy.maxHp}`, x, 460, 12, '#ffffff', 'center', 800);
    statusPills(ctx, enemy, x, 470);
  });
  // Log
  ctx.fillStyle = 'rgba(8,20,38,0.82)';
  roundRect(ctx, 336, 72, 296, 66, 12); ctx.fill();
  run.log.slice(0, 3).forEach((line, index) => {
    text(ctx, line.length > 42 ? `${line.slice(0, 41)}…` : line, 350, 90 + index * 20, 13, index === 0 ? PAPER : MUTED, 'left', 600);
  });
  // Energy, piles, end turn
  ctx.fillStyle = TEAL;
  ctx.beginPath(); ctx.arc(92, 590, 52, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#0b3b34'; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, `${battle.energy}/${battle.maxEnergy + battle.energyPerTurn}`, 92, 582, 30, '#06302a', 'center', 900);
  text(ctx, 'ENERGY', 92, 612, 13, '#06302a', 'center', 900);
  text(ctx, `Draw pile ${battle.drawPile.length}`, 92, 664, 15, PAPER, 'center', 700);
  text(ctx, `Discard ${battle.discard.length} · Exhaust ${battle.exhaust.length}`, 92, 688, 13, MUTED, 'center', 600);
  text(ctx, `Turn ${battle.turn}`, 1174, 330, 15, MUTED, 'center', 700);
  ctx.fillStyle = '#c65b39';
  roundRect(ctx, 1096, 352, 156, 52, 14); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
  roundRect(ctx, 1096, 352, 156, 52, 14); ctx.stroke();
  text(ctx, 'END TURN', 1174, 371, 18, '#ffffff', 'center', 900);
  text(ctx, 'Enter', 1174, 392, 12, '#ffd9c9', 'center', 700);
  if (battle.selected >= 0) {
    text(ctx, 'Choose a target enemy (or Esc to cancel)', 470, 466, 16, GOLD, 'center', 800);
  }
  for (const item of layout(run).filter((entry) => entry.id === 'card')) {
    const card = battle.hand[item.index];
    drawCard(ctx, card, item.x, item.y, item.w, item.h, {
      selected: battle.selected === item.index,
      affordable: cardView(card).cost <= battle.energy,
      keyLabel: String(item.index + 1),
    });
  }
}
const NODE_STYLE = {
  battle: ['⚔', 'Battle', '#e07a4e'], elite: ['♛', 'Elite', ROSE], rest: ['☾', 'Rest', TEAL],
  shop: ['◉', 'Shop', GOLD], event: ['?', 'Event', '#c792ff'], boss: ['♜', 'BOSS', '#ff3d5e'],
};
function drawMap(ctx, run, t) {
  text(ctx, 'CHOOSE YOUR NEXT ROOM', 640, 96, 30, PAPER, 'center', 900);
  text(ctx, 'Every path ends at the Vault Leviathan. Elites guard relics; rest sites heal or upgrade.',
    640, 126, 16, MUTED, 'center', 600);
  const reachable = new Set(reachableNodes(run).map((node) => node.id));
  for (const node of run.map) {
    for (const nextId of node.next) {
      const target = run.map.find((other) => other.id === nextId);
      const active = node.id === run.nodeId && reachable.has(nextId);
      ctx.strokeStyle = active ? GOLD : 'rgba(122,154,196,0.35)';
      ctx.lineWidth = active ? 4 : 2;
      ctx.setLineDash(active ? [] : [5, 7]);
      ctx.beginPath(); ctx.moveTo(node.x, node.y); ctx.lineTo(target.x, target.y); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  for (const node of run.map) {
    const [glyph, label, color] = NODE_STYLE[node.type];
    const isReachable = reachable.has(node.id);
    const pulse = isReachable ? 1 + Math.sin(t * 5) * 0.07 : 1;
    ctx.save();
    ctx.translate(node.x, node.y);
    ctx.scale(pulse, pulse);
    if (isReachable) { ctx.shadowColor = GOLD; ctx.shadowBlur = 20; }
    ctx.fillStyle = node.done ? '#1d3a5f' : PANEL;
    ctx.beginPath(); ctx.arc(0, 0, node.type === 'boss' ? 33 : 24, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = isReachable ? GOLD : color;
    ctx.lineWidth = isReachable ? 4 : 2.5;
    ctx.beginPath(); ctx.arc(0, 0, node.type === 'boss' ? 33 : 24, 0, Math.PI * 2); ctx.stroke();
    text(ctx, glyph, 0, 1, node.type === 'boss' ? 28 : 21, node.done ? MUTED : color, 'center', 900);
    ctx.restore();
    text(ctx, label, node.x + 44, node.y, 13, isReachable ? GOLD : MUTED, 'left', 800);
  }
  text(ctx, `Deck: ${run.deck.length} cards · Relics: ${run.relics.map((id) => RELICS[id].name).join(', ')}`,
    640, 694, 14, MUTED, 'center', 600);
}
function drawChoicePanel(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(8,20,38,0.9)';
  roundRect(ctx, 150, 104, 980, 560, 22); ctx.fill();
  ctx.strokeStyle = EDGE; ctx.lineWidth = 2;
  roundRect(ctx, 150, 104, 980, 560, 22); ctx.stroke();
  text(ctx, title, 640, 152, 36, PAPER, 'center', 900);
  if (subtitle) text(ctx, subtitle, 640, 192, 17, MUTED, 'center', 600);
}
function drawReward(ctx, run) {
  drawChoicePanel(ctx, 'VICTORY — CHOOSE A CARD',
    `+${run.reward.gold} gold${run.reward.relic ? ` · Relic gained: ${RELICS[run.reward.relic].name} (${RELICS[run.reward.relic].text})` : ''}`);
  for (const item of layout(run).filter((entry) => entry.id === 'rewardCard')) {
    drawCard(ctx, run.reward.cards[item.index], item.x, item.y, item.w, item.h, {});
  }
  ctx.fillStyle = PANEL;
  roundRect(ctx, 540, 560, 200, 48, 12); ctx.fill();
  ctx.strokeStyle = EDGE; roundRect(ctx, 540, 560, 200, 48, 12); ctx.stroke();
  text(ctx, 'Skip card', 640, 584, 17, PAPER, 'center', 800);
}
function drawRest(ctx, run) {
  drawChoicePanel(ctx, 'A QUIET AIR POCKET', 'Bubbles rise through a crack in the vault roof. Rest, or sharpen your deck?');
  const options = [
    ['☾  REST', `Heal ${Math.round(run.maxHp * 0.35)} HP`, 330],
    ['✦  UPGRADE', 'Upgrade a random card (+)', 670],
  ];
  for (const [title, subtitle, x] of options) {
    ctx.fillStyle = '#1d3a5f';
    roundRect(ctx, x, 330, 280, 120, 16); ctx.fill();
    ctx.strokeStyle = TEAL; ctx.lineWidth = 2;
    roundRect(ctx, x, 330, 280, 120, 16); ctx.stroke();
    text(ctx, title, x + 140, 372, 26, PAPER, 'center', 900);
    text(ctx, subtitle, x + 140, 410, 16, MUTED, 'center', 600);
  }
}
function drawShop(ctx, run) {
  drawChoicePanel(ctx, 'THE WRECK MERCHANT', `Gold: ${run.gold} · Cards, mending and deck-thinning for a price.`);
  for (const item of layout(run).filter((entry) => entry.id === 'shopCard')) {
    const goods = run.shop.cards[item.index];
    ctx.globalAlpha = goods.sold ? 0.3 : 1;
    drawCard(ctx, goods.card, item.x, item.y, item.w, item.h, { affordable: run.gold >= goods.price });
    ctx.globalAlpha = 1;
    text(ctx, goods.sold ? 'SOLD' : `${goods.price} gold`, item.x + item.w / 2, item.y + item.h + 24, 17,
      goods.sold ? MUTED : GOLD, 'center', 900);
  }
  const services = [
    [`Heal 25 HP — ${run.shop.healPrice} gold`, 330, run.shop.healed],
    [`Remove a basic card — ${run.shop.removePrice} gold`, 670, run.shop.removed],
  ];
  for (const [label, x, used] of services) {
    ctx.fillStyle = used ? '#16283f' : '#1d3a5f';
    roundRect(ctx, x, 540, 280, 56, 13); ctx.fill();
    ctx.strokeStyle = EDGE; roundRect(ctx, x, 540, 280, 56, 13); ctx.stroke();
    text(ctx, used ? 'Done' : label, x + 140, 568, 16, used ? MUTED : PAPER, 'center', 800);
  }
  ctx.fillStyle = '#c65b39';
  roundRect(ctx, 1040, 640, 190, 48, 12); ctx.fill();
  text(ctx, 'Leave shop', 1135, 664, 17, '#ffffff', 'center', 800);
  if (run.message) text(ctx, run.message, 640, 664, 16, ROSE, 'center', 800);
}
function drawEvent(ctx, run) {
  drawChoicePanel(ctx, run.event.title.toUpperCase(), '');
  wrap(ctx, run.event.text, 640, 250, 700, 20, PAPER, 28);
  text(ctx, '✦', 640, 322, 40, GOLD, 'center', 900);
  run.event.choices.forEach((choice, index) => {
    const y = 380 + index * 84;
    ctx.fillStyle = '#1d3a5f';
    roundRect(ctx, 390, y, 500, 64, 14); ctx.fill();
    ctx.strokeStyle = TEAL; ctx.lineWidth = 2;
    roundRect(ctx, 390, y, 500, 64, 14); ctx.stroke();
    text(ctx, choice.label, 640, y + 32, 17, PAPER, 'center', 800);
  });
}
function drawTitle(ctx, run, t) {
  drawMapBackdrop(ctx, run, t);
  ctx.fillStyle = 'rgba(5,12,26,0.78)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, 'TIDEBOUND', 640, 150, 76, PAPER, 'center', 900);
  text(ctx, 'RELICS', 640, 224, 76, GOLD, 'center', 900);
  text(ctx, 'A roguelike deckbuilder in a drowned vault: build your deck room by room,', 640, 292, 20, PAPER, 'center', 600);
  text(ctx, 'read every enemy intent, and spend your Energy before the Leviathan wakes.', 640, 322, 20, PAPER, 'center', 600);
  const starter = ['harpoon', 'shell', 'charts'];
  starter.forEach((id, index) => {
    drawCard(ctx, { id, upgraded: index === 2 }, 430 + index * 150, 356, 136, 184, {});
  });
  ctx.fillStyle = '#c65b39';
  roundRect(ctx, 440, 560, 400, 64, 16); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
  roundRect(ctx, 440, 560, 400, 64, 16); ctx.stroke();
  text(ctx, 'BEGIN THE DESCENT', 640, 592, 24, '#ffffff', 'center', 900);
  text(ctx, 'Mouse or keys 1-8 + Enter · 8 floors · one boss · permadeath', 640, 664, 15, MUTED, 'center', 600);
}
function drawMapBackdrop(ctx, run, t) {
  drawMap(ctx, { ...run, floor: -1, nodeId: null }, t);
}
function drawEnd(ctx, run, victory) {
  ctx.fillStyle = 'rgba(5,12,26,0.82)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, victory ? 'THE VAULT IS YOURS!' : 'THE TIDE TAKES YOU', 640, 170, 54, victory ? GOLD : ROSE, 'center', 900);
  text(ctx, victory
    ? 'The Leviathan sinks back into the dark, and every relic sings.'
    : `You fell on floor ${run.floor + 1}. The deck scatters like shells.`, 640, 224, 19, PAPER, 'center', 600);
  const lines = [
    ['Battles won', String(run.battlesWon)],
    ['Cards played', String(run.cardsPlayed)],
    ['Final deck', `${run.deck.length} cards`],
    ['Relics', run.relics.map((id) => RELICS[id].name).join(', ')],
    ['Run score', String(runScore(run))],
  ];
  lines.forEach(([label, value], index) => {
    const y = 300 + index * 42;
    text(ctx, label, 440, y, 18, MUTED, 'left', 700);
    text(ctx, value, 840, y, 18, PAPER, 'right', 800);
  });
  ctx.fillStyle = '#c65b39';
  roundRect(ctx, 440, 560, 400, 64, 16); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
  roundRect(ctx, 440, 560, 400, 64, 16); ctx.stroke();
  text(ctx, 'NEW RUN', 640, 592, 24, '#ffffff', 'center', 900);
}
export function drawGame(ctx, run, t) {
  drawBackground(ctx, t);
  if (run.screen === 'battle') drawBattle(ctx, run, t);
  else if (run.screen === 'map') drawMap(ctx, run, t);
  else if (run.screen === 'reward') { drawMap(ctx, run, t); drawReward(ctx, run); }
  else if (run.screen === 'rest') { drawMap(ctx, run, t); drawRest(ctx, run); }
  else if (run.screen === 'shop') { drawMap(ctx, run, t); drawShop(ctx, run); }
  else if (run.screen === 'event') { drawMap(ctx, run, t); drawEvent(ctx, run); }
  drawTopBar(ctx, run);
  if (run.screen === 'title') drawTitle(ctx, run, t);
  if (run.screen === 'victory') drawEnd(ctx, run, true);
  if (run.screen === 'defeat') drawEnd(ctx, run, false);
  if (run.message && run.screen === 'battle') text(ctx, run.message, 640, 72, 16, ROSE, 'center', 800);
}
export { CARDS };
