// Boot and interaction wiring for Tidebound Relics: title, map, battle, rewards, rest,
// shop, events and run ends, with ?shot= scenes staged for screenshots.
import { cardView } from './cards.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { VIEW, drawGame } from './render.js';
import { stageShot } from './shots.js';
import {
  chooseReward, createRun, endTurn, enterNode, eventChoice, playCard,
  restChoice, shopBuy, shopService,
} from './world.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');
const audio = createAudio();
let run = shot ? stageShot(shot, seed) : createRun(seed);
function newRun() {
  run = createRun(seed + Math.floor(Math.random() * 100000));
  run.screen = 'map';
}
function tryPlay(index) {
  const battle = run.battle;
  if (!battle || !battle.hand[index]) return;
  const view = cardView(battle.hand[index]);
  run.message = '';
  if (view.target === 'enemy') {
    if (view.cost > battle.energy) { run.message = 'Not enough Energy.'; return; }
    battle.selected = battle.selected === index ? -1 : index;
    audio.card();
    return;
  }
  const result = playCard(run, index);
  if (result.ok) {
    audio.card();
    if (view.effect.block) audio.block();
    if (view.effect.damage) audio.hit();
    if (run.screen === 'reward') audio.coin();
    if (run.screen === 'victory') audio.win();
  }
}
createInput(canvas, () => run, {
  onItem(item) {
    audio.unlock();
    run.message = '';
    if (item.id === 'confirm') {
      if (run.screen === 'title') run.screen = 'map';
      else newRun();
    } else if (item.id === 'node') enterNode(run, item.node);
    else if (item.id === 'card') tryPlay(item.index);
    else if (item.id === 'enemy') {
      const battle = run.battle;
      if (battle && battle.selected >= 0) {
        const result = playCard(run, battle.selected, item.index);
        if (result.ok) {
          audio.hit();
          if (run.screen === 'reward') audio.coin();
          if (run.screen === 'victory') audio.win();
        }
      }
    } else if (item.id === 'endTurn') {
      const hpBefore = run.hp;
      endTurn(run);
      if (run.hp < hpBefore) audio.hurt(); else audio.turn();
      if (run.screen === 'defeat') audio.lose();
    } else if (item.id === 'rewardCard') { chooseReward(run, item.index); audio.coin(); }
    else if (item.id === 'skipReward') chooseReward(run, -1);
    else if (item.id === 'restHeal') restChoice(run, 'heal');
    else if (item.id === 'restUpgrade') restChoice(run, 'upgrade');
    else if (item.id === 'shopCard') { if (shopBuy(run, item.index)) audio.coin(); }
    else if (item.id === 'shopHeal') shopService(run, 'heal');
    else if (item.id === 'shopRemove') shopService(run, 'remove');
    else if (item.id === 'leaveShop') run.screen = 'map';
    else if (item.id === 'eventChoice') eventChoice(run, item.index);
  },
  onEmpty() {
    if (run.battle) run.battle.selected = -1;
  },
  onCardKey(index) {
    audio.unlock();
    if (run.screen === 'battle') tryPlay(index);
  },
  onConfirm() {
    audio.unlock();
    if (run.screen === 'title') run.screen = 'map';
    else if (run.screen === 'victory' || run.screen === 'defeat') newRun();
    else if (run.screen === 'battle') {
      const hpBefore = run.hp;
      endTurn(run);
      if (run.hp < hpBefore) audio.hurt(); else audio.turn();
      if (run.screen === 'defeat') audio.lose();
    }
  },
  onCancel() {
    if (run.battle) run.battle.selected = -1;
  },
  onMute() { audio.toggleMute(); },
});
const status = document.getElementById('status');
function frame(now) {
  if (run.battle) {
    for (const enemy of run.battle.enemies) enemy.flash = Math.max(0, enemy.flash - 0.03);
  }
  status.textContent = `Tidebound Relics, ${run.screen}, HP ${run.hp} of ${run.maxHp}, floor ${run.floor + 1}.`;
  drawGame(ctx, run, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
