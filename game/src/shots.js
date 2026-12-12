// Deterministic staging for screenshots. Each scene is the real game at
// a fixed seed, placed mid run so the cover shows the actual loop: a
// HAND of cards, the ENERGY orb, the DECK and DISCARD piles, enemies
// with readable INTENT pills, damage numbers, and a MAP that ends at
// the boss. Nothing here is a mock up; it is the shipped code staged.

import { startCombat } from "./combat.js";

function midRun(game) {
  game.run.hp = 54;
  game.run.gold = 137;
  game.run.relics = ["salt_crown", "storm_ink", "tide_lens"];
  game.run.potions = ["healing_draught", "ember_flask"];
  game.run.deck.push(
    { id: "floodgate", upgraded: false },
    { id: "marked_page", upgraded: false },
    { id: "tide_lash", upgraded: true },
    { id: "keeper_stance", upgraded: false },
  );
  game.run.kills = 7;
  game.run.rooms = 4;
}

function stageHand(game, hand, drawCount, discardCount) {
  const c = game.combat;
  c.hand = hand;
  c.drawPile = game.run.deck.slice(0, drawCount).map((card) => ({ ...card }));
  c.discard = game.run.deck.slice(0, discardCount).map((card) => ({ ...card }));
  c.exhausted = [{ id: "quick_catalogue", upgraded: false }];
}

export function stageShot(game, name) {
  if (name === "cover") {
    midRun(game);
    game.run.floor = 4;
    game.run.row = 3;
    game.screen = "combat";
    startCombat(game, ["barnacle_brute", "lantern_eel"], "combat");
    const c = game.combat;
    c.turn = 3;
    c.energy = 2;
    c.block = 11;
    c.strength = 2;
    stageHand(game, [
      { id: "ember_index", upgraded: true },
      { id: "tide_lash", upgraded: true },
      { id: "marked_page", upgraded: false },
      { id: "floodgate", upgraded: false },
      { id: "wax_shield", upgraded: true },
    ], 6, 4);
    const [brute, eel] = c.enemies;
    brute.hp = 31;
    brute.burn = 5;
    brute.vulnerable = 2;
    brute.intent = { kind: "attack", amt: 13, baseAmt: 13, label: "Harbour Slam" };
    eel.hp = 19;
    eel.weak = 1;
    eel.block = 6;
    eel.intent = { kind: "attack", amt: 4, baseAmt: 5, hits: 3, label: "Spark Bites" };
    game.banner = null;
    game.message = "The Brute intends 13. Burn it down or block.";
    game.floaters = [
      { x: 742, y: 268, text: "-18", color: "#ffb347", big: true, t: 0.25, life: 1.6 },
      { x: 1046, y: 282, text: "BURN 5", color: "#ff7a3c", big: false, t: 0.4, life: 1.15 },
      { x: 238, y: 278, text: "+11 BLOCK", color: "#39c2c9", big: false, t: 0.55, life: 1.15 },
    ];
    return;
  }
  if (name === "map") {
    midRun(game);
    game.run.hp = 58;
    game.run.gold = 164;
    let node = game.map.rows[0][1];
    for (let row = 0; row < 4; row++) {
      node.visited = true;
      game.currentNode = node;
      const next = node.children.map((id) => game.map.byId[id]);
      node = next[Math.min(1, next.length - 1)];
    }
    game.run.floor = 4;
    game.run.row = 3;
    game.screen = "map";
    game.banner = null;
    game.message = "Four floors climbed. The boss waits at the top of the MAP.";
    return;
  }
  if (name === "reward") {
    midRun(game);
    game.run.floor = 5;
    game.run.row = 4;
    game.reward = {
      cards: [
        { id: "grand_flood", upgraded: false },
        { id: "tide_engine", upgraded: false },
        { id: "glass_dagger", upgraded: false },
      ],
      gold: 34,
      relic: "storm_ink",
      potion: "ember_flask",
    };
    game.screen = "reward";
    game.banner = null;
    return;
  }
  if (name === "boss") {
    midRun(game);
    game.run.hp = 47;
    game.run.gold = 210;
    game.run.relics = ["salt_crown", "storm_ink", "tide_lens", "ember_heart", "thorn_page"];
    game.run.maxHp = 84;
    game.run.potions = ["healing_draught", "ember_flask", "tide_tonic"];
    game.run.floor = 9;
    game.run.row = 8;
    game.run.kills = 16;
    game.screen = "combat";
    startCombat(game, ["the_indexer"], "boss");
    const c = game.combat;
    c.turn = 6;
    c.energy = 3;
    c.block = 14;
    c.strength = 3;
    c.powers.burn = 2;
    stageHand(game, [
      { id: "last_chapter", upgraded: false },
      { id: "ember_saint", upgraded: true },
      { id: "keeper_stance", upgraded: false },
      { id: "perfect_catalogue", upgraded: false },
      { id: "salt_sabre", upgraded: true },
    ], 7, 5);
    const boss = c.enemies[0];
    boss.hp = 96;
    boss.burn = 7;
    boss.vulnerable = 2;
    boss.strength = 3;
    boss.intent = { kind: "attack", amt: 24, baseAmt: 24, label: "Last Chapter" };
    game.banner = null;
    game.message = "THE INDEXER intends 24. Spend all 3 ENERGY well.";
    game.floaters = [
      { x: 900, y: 234, text: "-32", color: "#ffb347", big: true, t: 0.25, life: 1.6 },
      { x: 1064, y: 308, text: "BURN 7", color: "#ff7a3c", big: false, t: 0.45, life: 1.15 },
    ];
  }
}
