// The combat engine. One turn loop: draw a hand, spend ENERGY on cards
// from the DECK, read each enemy INTENT, then end the turn and take what
// was telegraphed. Statuses make cards combine: Burn ticks at the start
// of the enemy turn, Vulnerable multiplies every hit including each hit
// of a multi hit card, Weak blunts the telegraphed attack, Strength
// feeds every strike, and Dexterity fattens every Block card.

import { RUN } from "./config.js";
import { CARD_BY_ID, cardFx } from "./cards.js";
import { ENEMIES, spawnEnemy } from "./enemies.js";

export const PLAYER_POS = { x: 238, y: 408 };

export function floater(game, x, y, text, color = "#f3e5c3", big = false) {
  game.floaters.push({ x, y, text, color, big, t: 0, life: big ? 1.6 : 1.15 });
}

export function banner(game, text, sub = "") {
  game.banner = { text, sub, t: 0, life: 1.5 };
}

function hasRelic(game, id) {
  return game.run.relics.includes(id);
}

export function startCombat(game, enemyIds, kind) {
  const rng = game.rng;
  game.combat = {
    kind,
    enemies: enemyIds.map((id) => spawnEnemy(rng, id, game.run.row)),
    drawPile: rng.shuffle(game.run.deck.map((c) => ({ ...c }))),
    hand: [],
    discard: [],
    exhausted: [],
    energy: RUN.energyPerTurn,
    maxEnergy: RUN.energyPerTurn,
    block: hasRelic(game, "salt_crown") ? 9 : 0,
    strength: hasRelic(game, "iron_spine") ? 1 : 0,
    dexterity: 0,
    vulnerable: 0,
    weak: 0,
    turn: 0,
    phase: "player",
    selected: -1,
    cardsPlayed: 0,
    powers: { energy: 0, draw: 0, burn: 0, thorns: 0 },
    freeCardUsed: false,
  };
  for (const enemy of game.combat.enemies) rollIntent(game, enemy);
  beginPlayerTurn(game, true);
  banner(game, kind === "boss" ? "THE INDEXER" : kind === "elite" ? "ELITE FIGHT" : "FIGHT",
    "Read the INTENT above each enemy");
}

export function rollIntent(game, enemy) {
  const def = ENEMIES[enemy.id];
  const move = def.pattern[enemy.patternAt % def.pattern.length];
  enemy.patternAt++;
  enemy.intent = { ...move, baseAmt: move.amt || 0 };
  refreshIntent(enemy);
}

// The telegraphed number is always the true number: Strength raises it,
// Weak lowers it, the moment either changes.
export function refreshIntent(enemy) {
  const intent = enemy.intent;
  if (!intent || !intent.baseAmt) return;
  let amt = intent.baseAmt + enemy.strength;
  if (enemy.weak > 0) amt = Math.floor(amt * 0.75);
  intent.amt = Math.max(0, amt);
}

function refreshAllIntents(game) {
  for (const enemy of game.combat.enemies) refreshIntent(enemy);
}

export function beginPlayerTurn(game, first = false) {
  const c = game.combat;
  c.turn++;
  c.phase = "player";
  c.selected = -1;
  if (!first) {
    c.block = hasRelic(game, "drowned_bell") ? Math.floor(c.block / 2) : 0;
  }
  c.energy = c.maxEnergy + c.powers.energy + (first && hasRelic(game, "wax_seal") ? 1 : 0);
  const draw = RUN.handSize + c.powers.draw + (first && hasRelic(game, "tide_lens") ? 1 : 0);
  drawCards(game, draw);
  if (!first) banner(game, `TURN ${c.turn}`, "Your move, archivist");
}

export function drawCards(game, n) {
  const c = game.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = game.rng.shuffle(c.discard);
      c.discard = [];
      floater(game, 120, 560, "DECK reshuffled", "#39c2c9");
    }
    if (c.hand.length >= 10) return;
    c.hand.push(c.drawPile.pop());
  }
}

export function cardCost(game, card) {
  return CARD_BY_ID[card.id].cost;
}

// What playing actually charges: the Velvet Glove makes the first card
// of each combat free, whatever its printed cost.
export function effectiveCost(game, card) {
  const c = game.combat;
  if (c && hasRelic(game, "velvet_glove") && !c.freeCardUsed) return 0;
  return CARD_BY_ID[card.id].cost;
}

export function canPlay(game, index) {
  const c = game.combat;
  if (!c || c.phase !== "player") return false;
  const card = c.hand[index];
  return !!card && effectiveCost(game, card) <= c.energy;
}

// Damage to one enemy, through Block, multiplied by Vulnerable.
export function damageEnemy(game, enemy, raw, source = "card") {
  if (enemy.dead || raw <= 0) return 0;
  let amt = raw;
  if (source === "card") {
    amt += game.combat.strength;
    if (game.combat.weak > 0) amt = Math.floor(amt * 0.75);
  }
  if (enemy.vulnerable > 0) amt = Math.floor(amt * 1.5);
  const blocked = Math.min(enemy.block, amt);
  enemy.block -= blocked;
  const dealt = amt - blocked;
  enemy.hp -= dealt;
  enemy.shake = 0.35;
  enemy.flash = 0.25;
  const x = enemy.x || 900;
  const y = (enemy.y || 330) - 90;
  floater(game, x, y, blocked && !dealt ? "BLOCKED" : `-${dealt}`, dealt ? "#ffb347" : "#9db3c8", dealt >= 14);
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    enemy.dead = true;
    floater(game, x, y - 44, "SLAIN", "#7fc96b", true);
    game.sound?.play("slay");
  } else {
    game.sound?.play("hit");
  }
  return dealt;
}

export function damagePlayer(game, raw) {
  const c = game.combat;
  let amt = raw;
  if (c.vulnerable > 0) amt = Math.floor(amt * 1.5);
  const blocked = Math.min(c.block, amt);
  c.block -= blocked;
  const dealt = amt - blocked;
  game.run.hp -= dealt;
  game.playerShake = 0.35;
  floater(game, PLAYER_POS.x, PLAYER_POS.y - 130,
    blocked && !dealt ? "BLOCKED" : `-${dealt}`, dealt ? "#ff5d6c" : "#9db3c8", dealt >= 14);
  game.sound?.play(dealt ? "hurt" : "block");
  return dealt;
}

export function gainBlock(game, amt) {
  const total = amt + game.combat.dexterity;
  game.combat.block += total;
  floater(game, PLAYER_POS.x, PLAYER_POS.y - 130, `+${total} BLOCK`, "#39c2c9");
  game.sound?.play("block");
}

function livingEnemies(game) {
  return game.combat.enemies.filter((e) => !e.dead);
}

// Play the hand card at index. Enemy targeted cards need a target index
// into combat.enemies; the input layer selects first, then aims.
export function playCard(game, index, targetIndex = -1) {
  const c = game.combat;
  if (!canPlay(game, index)) {
    game.sound?.play("deny");
    return false;
  }
  const card = c.hand[index];
  const def = CARD_BY_ID[card.id];
  const fx = cardFx(card);
  if (def.target === "enemy") {
    const target = c.enemies[targetIndex];
    if (!target || target.dead) return false;
  }
  c.energy -= effectiveCost(game, card);
  c.freeCardUsed = true;
  c.hand.splice(index, 1);
  c.selected = -1;
  c.cardsPlayed++;
  game.run.cardsPlayed++;
  game.sound?.play(def.type === "attack" ? "swing" : def.type === "power" ? "power" : "card");

  const targets = def.target === "all" ? livingEnemies(game)
    : def.target === "enemy" ? [c.enemies[targetIndex]] : [];
  for (const enemy of targets) {
    if (fx.dmg) {
      const hits = fx.hits || 1;
      for (let h = 0; h < hits; h++) damageEnemy(game, enemy, fx.dmg);
    }
    if (fx.bonusIfBurn && enemy.burn > 0 && !enemy.dead) {
      damageEnemy(game, enemy, fx.bonusIfBurn);
    }
    const burnBonus = hasRelic(game, "storm_ink") ? 2 : 0;
    const attackBurn = def.type === "attack" ? c.powers.burn : 0;
    if ((fx.burn || attackBurn) && !enemy.dead) {
      enemy.burn += (fx.burn || 0) + attackBurn + (fx.burn ? burnBonus : 0);
      floater(game, enemy.x || 900, (enemy.y || 330) - 130, `BURN ${enemy.burn}`, "#ff7a3c");
    }
    if (fx.vuln && !enemy.dead) enemy.vulnerable += fx.vuln;
    if (fx.weak && !enemy.dead) enemy.weak += fx.weak;
  }
  if (fx.burnAll) {
    const bonus = hasRelic(game, "storm_ink") ? 2 : 0;
    for (const enemy of livingEnemies(game)) enemy.burn += fx.burnAll + bonus;
  }
  if (fx.powerEnergy) c.powers.energy += fx.powerEnergy;
  if (fx.powerDraw) c.powers.draw += fx.powerDraw;
  if (fx.powerBurn) c.powers.burn += fx.powerBurn;
  if (fx.powerThorns) c.powers.thorns += fx.powerThorns;
  if (def.type === "power") {
    floater(game, PLAYER_POS.x, PLAYER_POS.y - 170, "POWER IN PLAY", "#9b7bff", true);
  }
  if (fx.block) gainBlock(game, fx.block);
  if (fx.strength) {
    c.strength += fx.strength;
    floater(game, PLAYER_POS.x, PLAYER_POS.y - 130, `+${fx.strength} STRENGTH`, "#f2c14e", true);
  }
  if (fx.dexterity) {
    c.dexterity += fx.dexterity;
    floater(game, PLAYER_POS.x, PLAYER_POS.y - 130, `+${fx.dexterity} DEXTERITY`, "#39c2c9", true);
  }
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) healPlayer(game, fx.heal);
  if (fx.draw) drawCards(game, fx.draw);
  refreshAllIntents(game);

  if (fx.exhaust || def.type === "power") c.exhausted.push(card);
  else c.discard.push(card);
  return checkCombatEnd(game);
}

export function healPlayer(game, amt) {
  const before = game.run.hp;
  game.run.hp = Math.min(game.run.maxHp, game.run.hp + amt);
  if (game.run.hp > before) {
    floater(game, PLAYER_POS.x, PLAYER_POS.y - 130, `+${game.run.hp - before} HP`, "#7fc96b");
  }
}

export function endTurn(game) {
  const c = game.combat;
  if (!c || c.phase !== "player") return;
  c.phase = "enemy";
  c.selected = -1;
  const kept = [];
  for (const card of c.hand) {
    if (cardFx(card).retain) kept.push(card);
    else c.discard.push(card);
  }
  c.hand = kept;
  game.sound?.play("endturn");
  enemyTurn(game);
}

function enemyTurn(game) {
  const c = game.combat;
  banner(game, "ENEMY TURN", "The telegraphed intents land");
  for (const enemy of livingEnemies(game)) {
    enemy.block = 0;
    if (enemy.burn > 0) {
      const tick = enemy.burn;
      enemy.burn = Math.max(0, enemy.burn - 1);
      damageEnemy(game, enemy, tick, "burn");
      if (enemy.dead) continue;
    }
    actOnIntent(game, enemy);
    if (game.run.hp <= 0) break;
  }
  if (checkCombatEnd(game)) return;
  for (const enemy of c.enemies) {
    enemy.vulnerable = Math.max(0, enemy.vulnerable - 1);
    enemy.weak = Math.max(0, enemy.weak - 1);
    if (!enemy.dead) rollIntent(game, enemy);
  }
  c.vulnerable = Math.max(0, c.vulnerable - 1);
  c.weak = Math.max(0, c.weak - 1);
  beginPlayerTurn(game);
}

function actOnIntent(game, enemy) {
  const c = game.combat;
  const intent = enemy.intent;
  if (!intent) return;
  if (intent.kind === "attack" || intent.kind === "attackDebuff") {
    const hits = intent.hits || 1;
    for (let h = 0; h < hits; h++) damagePlayer(game, intent.amt);
    const thorns = c.powers.thorns + (hasRelic(game, "thorn_page") ? 3 : 0);
    if (thorns > 0 && !enemy.dead) damageEnemy(game, enemy, thorns, "thorns");
    if (intent.weak) c.weak += intent.weak;
  } else if (intent.kind === "defend") {
    enemy.block += intent.amt;
    floater(game, enemy.x || 900, (enemy.y || 330) - 130, `+${intent.amt} BLOCK`, "#39c2c9");
    game.sound?.play("block");
  } else if (intent.kind === "buff") {
    enemy.strength += intent.strength;
    floater(game, enemy.x || 900, (enemy.y || 330) - 130, `+${intent.strength} STRENGTH`, "#f2c14e", true);
    game.sound?.play("power");
  } else if (intent.kind === "debuff") {
    if (intent.weak) c.weak += intent.weak;
    if (intent.vuln) c.vulnerable += intent.vuln;
    floater(game, PLAYER_POS.x, PLAYER_POS.y - 130,
      intent.vuln ? "VULNERABLE" : "WEAK", "#9b7bff", true);
    game.sound?.play("debuff");
  }
}

// Potions are clicked from the belt in the top bar, any time on your turn.
export function usePotion(game, index) {
  const c = game.combat;
  const id = game.run.potions[index];
  if (!c || c.phase !== "player" || !id) return false;
  game.run.potions.splice(index, 1);
  game.sound?.play("heal");
  if (id === "healing_draught") healPlayer(game, 16);
  else if (id === "block_brew") gainBlock(game, 14);
  else if (id === "ember_flask") {
    for (const enemy of livingEnemies(game)) damageEnemy(game, enemy, 14, "potion");
  } else if (id === "tide_tonic") {
    c.energy += 2;
    drawCards(game, 2);
  } else if (id === "strength_salt") {
    c.strength += 2;
    floater(game, PLAYER_POS.x, PLAYER_POS.y - 130, "+2 STRENGTH", "#f2c14e", true);
  }
  game.message = "Potion used.";
  return checkCombatEnd(game);
}

// Returns true when the fight is over, and hands the result to the run.
export function checkCombatEnd(game) {
  const c = game.combat;
  if (!c || c.phase === "won" || c.phase === "lost") return true;
  if (game.run.hp <= 0) {
    game.run.hp = 0;
    c.phase = "lost";
    game.onCombatLost();
    return true;
  }
  if (livingEnemies(game).length === 0) {
    c.phase = "won";
    game.onCombatWon();
    return true;
  }
  return false;
}
