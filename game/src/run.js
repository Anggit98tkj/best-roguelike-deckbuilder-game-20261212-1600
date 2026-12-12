// Run state and the branching map of rooms. A run is one climb: choose a
// road up the flooded spire through fights, elites, rests, a shop, omens
// and vaults, growing the deck and relic shelf as you go, until the boss
// room at the top ends the run in victory or the tide ends it first.

import { RUN } from "./config.js";
import { Rng } from "./random.js";
import { rollCardRewards, starterDeck } from "./cards.js";
import { encounterFor } from "./enemies.js";
import { RELIC_BY_ID, rollPotion, rollRelic } from "./relics.js";
import { banner, floater, healPlayer, startCombat, PLAYER_POS } from "./combat.js";

const EVENTS = [
  {
    title: "The Sunken Reading Room",
    text: "A dry pocket of air. Shelves of tide charts, one still warm.",
    choices: [
      { label: "Study the charts", sub: "Upgrade a random card", effect: "upgradeRandom" },
      { label: "Rest in the quiet", sub: "Heal 14 HP", effect: "heal14" },
    ],
  },
  {
    title: "A Gull With a Brass Key",
    text: "It watches you. The key glints. It wants something shiny back.",
    choices: [
      { label: "Trade 40 gold", sub: "Gain a random relic", effect: "buyRelic40" },
      { label: "Shoo it away", sub: "Gain 25 gold it drops", effect: "gold25" },
    ],
  },
  {
    title: "The Weeping Fountain",
    text: "The water runs uphill and whispers page numbers.",
    choices: [
      { label: "Drink deep", sub: "Lose 6 HP, gain a rare card", effect: "bloodCard" },
      { label: "Fill a bottle", sub: "Gain a random potion", effect: "potion" },
    ],
  },
  {
    title: "Flooded Shrine of Margins",
    text: "Offerings of ribbon and salt. The shrine accepts edits.",
    choices: [
      { label: "Tear out a page", sub: "Remove a random starter card", effect: "thinDeck" },
      { label: "Pray for strength", sub: "Gain 30 gold", effect: "gold30" },
    ],
  },
];

export class Game {
  constructor(seed, sound) {
    this.sound = sound;
    this.mouse = { x: -99, y: -99 };
    this.ui = { buttons: [], cards: [], enemies: [], nodes: [], picks: [] };
    this.floaters = [];
    this.banner = null;
    this.playerShake = 0;
    this.showDeck = false;
    this.time = 0;
    this.newRun(seed);
    this.screen = "title";
  }

  newRun(seed) {
    this.seed = seed;
    this.rng = new Rng(seed);
    this.run = {
      hp: RUN.startHp, maxHp: RUN.startHp, gold: RUN.startGold,
      deck: starterDeck(), relics: [], potions: ["healing_draught"],
      row: -1, floor: 0, kills: 0, cardsPlayed: 0, rooms: 0,
    };
    this.map = buildMap(this.rng);
    this.currentNode = null;
    this.combat = null;
    this.reward = null;
    this.shop = null;
    this.event = null;
    this.treasure = null;
    this.restMode = "menu";
    this.removeMode = false;
    this.message = "";
    this.floaters = [];
    this.banner = null;
    this.screen = "map";
  }

  startClimb() {
    this.screen = "map";
    banner(this, "THE DROWNED INDEX", "Choose a room. The boss waits at the top.");
    this.sound?.play("power");
  }

  availableNodes() {
    if (!this.currentNode) return this.map.rows[0];
    return this.currentNode.children.map((id) => this.map.byId[id]);
  }

  chooseNode(node) {
    if (!this.availableNodes().includes(node)) return;
    node.visited = true;
    this.currentNode = node;
    this.run.row = node.row;
    this.run.floor = node.row + 1;
    this.run.rooms++;
    this.sound?.play("card");
    if (node.type === "combat" || node.type === "elite" || node.type === "boss") {
      this.screen = "combat";
      startCombat(this, encounterFor(this.rng, node.row, node.type), node.type);
    } else if (node.type === "rest") {
      this.screen = "rest";
      this.restMode = "menu";
    } else if (node.type === "shop") {
      this.screen = "shop";
      this.removeMode = false;
      this.shop = {
        cards: rollCardRewards(this.rng, 3).map((card) => ({
          card, price: this.rng.int(45, 85), sold: false,
        })),
        relic: rollRelic(this.rng, this.run.relics),
        relicPrice: 150, relicSold: false,
        potion: rollPotion(this.rng), potionPrice: 45, potionSold: false,
        removePrice: 75,
      };
    } else if (node.type === "event") {
      this.screen = "event";
      this.event = this.rng.pick(EVENTS);
    } else if (node.type === "treasure") {
      this.screen = "treasure";
      this.treasure = {
        relic: rollRelic(this.rng, this.run.relics),
        gold: this.rng.int(35, 70),
      };
    }
  }

  gainRelic(id) {
    if (!id || this.run.relics.includes(id)) return;
    this.run.relics.push(id);
    if (id === "ember_heart") {
      this.run.maxHp += 12;
      this.run.hp = Math.min(this.run.maxHp, this.run.hp + 12);
    }
    this.message = `Relic gained: ${RELIC_BY_ID[id].name}. ${RELIC_BY_ID[id].text}`;
    this.sound?.play("relic");
  }

  gainPotion(id) {
    if (this.run.potions.length >= RUN.potionSlots) return false;
    this.run.potions.push(id);
    return true;
  }

  gainGold(amt) {
    const total = this.run.relics.includes("brass_compass") ? Math.round(amt * 1.4) : amt;
    this.run.gold += total;
    return total;
  }

  onCombatWon() {
    const kind = this.combat.kind;
    this.run.kills += this.combat.enemies.length;
    if (this.run.relics.includes("glass_eel")) healPlayer(this, 5);
    if (kind === "boss") {
      this.screen = "victory";
      this.sound?.play("victory");
      return;
    }
    const base = kind === "elite" ? this.rng.int(45, 70) : this.rng.int(18, 38);
    const choices = this.run.relics.includes("golden_key") ? 4 : 3;
    this.reward = {
      cards: rollCardRewards(this.rng, choices),
      gold: this.gainGold(base),
      relic: kind === "elite" ? rollRelic(this.rng, this.run.relics) : null,
      potion: this.rng.chance(0.35) ? rollPotion(this.rng) : null,
    };
    if (this.reward.relic) this.gainRelic(this.reward.relic);
    if (this.reward.potion && !this.gainPotion(this.reward.potion)) this.reward.potion = null;
    this.screen = "reward";
    this.sound?.play("victory");
  }

  onCombatLost() {
    this.screen = "defeat";
    this.sound?.play("defeat");
  }

  chooseReward(index) {
    const card = this.reward?.cards[index];
    if (card) this.run.deck.push(card);
    this.reward = null;
    this.screen = "map";
    this.sound?.play("card");
  }

  skipReward() {
    this.reward = null;
    this.screen = "map";
  }

  restHeal() {
    const amt = Math.round(this.run.maxHp * 0.3);
    this.run.hp = Math.min(this.run.maxHp, this.run.hp + amt);
    this.message = `You rest by the lantern. Healed ${amt} HP.`;
    this.screen = "map";
    this.sound?.play("heal");
  }

  restUpgrade(index) {
    const card = this.run.deck[index];
    if (!card || card.upgraded) return;
    card.upgraded = true;
    this.message = "The card is rewritten in brighter ink.";
    this.screen = "map";
    this.sound?.play("relic");
  }

  shopBuyCard(index) {
    const item = this.shop?.cards[index];
    if (!item || item.sold || this.run.gold < item.price) return this.deny();
    this.run.gold -= item.price;
    item.sold = true;
    this.run.deck.push(item.card);
    this.sound?.play("coin");
  }

  shopBuyRelic() {
    const s = this.shop;
    if (!s?.relic || s.relicSold || this.run.gold < s.relicPrice) return this.deny();
    this.run.gold -= s.relicPrice;
    s.relicSold = true;
    this.gainRelic(s.relic);
    this.sound?.play("coin");
  }

  shopBuyPotion() {
    const s = this.shop;
    if (!s || s.potionSold || this.run.gold < s.potionPrice) return this.deny();
    if (!this.gainPotion(s.potion)) return this.deny();
    this.run.gold -= s.potionPrice;
    s.potionSold = true;
    this.sound?.play("coin");
  }

  shopRemove(index) {
    const s = this.shop;
    if (!s || this.run.gold < s.removePrice || !this.run.deck[index]) return this.deny();
    this.run.gold -= s.removePrice;
    this.run.deck.splice(index, 1);
    this.removeMode = false;
    this.message = "A page is torn out. The deck is leaner.";
    this.sound?.play("card");
  }

  deny() {
    this.sound?.play("deny");
  }

  eventChoice(index) {
    const choice = this.event?.choices[index];
    if (!choice) return;
    const rng = this.rng;
    if (choice.effect === "upgradeRandom") {
      const plain = this.run.deck.filter((c) => !c.upgraded);
      if (plain.length) rng.pick(plain).upgraded = true;
      this.message = "The charts sharpen one of your cards.";
    } else if (choice.effect === "heal14") {
      this.run.hp = Math.min(this.run.maxHp, this.run.hp + 14);
      this.message = "Quiet, dry air, fourteen HP back.";
    } else if (choice.effect === "buyRelic40") {
      if (this.run.gold >= 40) {
        this.run.gold -= 40;
        this.gainRelic(rollRelic(rng, this.run.relics));
      } else {
        this.message = "Not enough gold. The gull keeps the key.";
      }
    } else if (choice.effect === "gold25") {
      this.message = `It drops ${this.gainGold(25)} gold and flees.`;
    } else if (choice.effect === "bloodCard") {
      this.run.hp = Math.max(1, this.run.hp - 6);
      const rare = rollCardRewards(rng, 3);
      this.run.deck.push(rare[0]);
      this.message = "The fountain trades blood for a bright page.";
    } else if (choice.effect === "potion") {
      this.message = this.gainPotion(rollPotion(rng))
        ? "A bottle of whispering water, pocketed." : "Your potion belt is full.";
    } else if (choice.effect === "thinDeck") {
      const at = this.run.deck.findIndex((c) => c.id === "salt_sabre" || c.id === "wax_shield");
      if (at >= 0) this.run.deck.splice(at, 1);
      this.message = "The shrine accepts the torn page.";
    } else if (choice.effect === "gold30") {
      this.message = `Salt and ribbon become ${this.gainGold(30)} gold.`;
    }
    this.event = null;
    this.screen = "map";
    this.sound?.play("relic");
  }

  takeTreasure() {
    if (this.treasure) {
      this.gainGold(this.treasure.gold);
      this.gainRelic(this.treasure.relic);
    }
    this.treasure = null;
    this.screen = "map";
  }

  leaveToMap() {
    this.shop = null;
    this.removeMode = false;
    this.screen = "map";
  }

  update(dt) {
    this.time += dt;
    for (const f of this.floaters) f.t += dt;
    this.floaters = this.floaters.filter((f) => f.t < f.life);
    if (this.banner) {
      this.banner.t += dt;
      if (this.banner.t > this.banner.life) this.banner = null;
    }
    this.playerShake = Math.max(0, this.playerShake - dt);
    if (this.combat) {
      for (const e of this.combat.enemies) {
        e.shake = Math.max(0, e.shake - dt);
        e.flash = Math.max(0, e.flash - dt);
      }
    }
  }
}

function nodeTypeFor(rng, row) {
  if (row === 0) return "combat";
  const table = [
    ["combat", 46], ["elite", row >= 2 ? 13 : 0], ["rest", row >= 2 ? 13 : 6],
    ["shop", 9], ["event", 12], ["treasure", 7],
  ];
  let roll = rng.int(1, table.reduce((s, [, w]) => s + w, 0));
  for (const [type, w] of table) {
    if (roll <= w) return type;
    roll -= w;
  }
  return "combat";
}

export function buildMap(rng) {
  const rows = [];
  const byId = {};
  let nextId = 0;
  for (let row = 0; row < RUN.rows; row++) {
    const count = row === 0 ? 3 : rng.int(3, 4);
    const nodes = [];
    for (let col = 0; col < count; col++) {
      const node = {
        id: nextId++, row, col,
        x: (col + 0.5) / count + rng.next() * 0.06 - 0.03,
        type: nodeTypeFor(rng, row),
        children: [], visited: false,
      };
      nodes.push(node);
      byId[node.id] = node;
    }
    // Guarantee the shape of a good climb: a vault midway, a rest late.
    if (row === 3) nodes[rng.int(0, count - 1)].type = "treasure";
    if (row === RUN.rows - 1) nodes[rng.int(0, count - 1)].type = "rest";
    rows.push(nodes);
  }
  const boss = {
    id: nextId++, row: RUN.rows, col: 0, x: 0.5,
    type: "boss", children: [], visited: false,
  };
  byId[boss.id] = boss;
  rows.push([boss]);

  for (let row = 0; row < RUN.rows; row++) {
    const here = rows[row];
    const above = rows[row + 1];
    for (const node of here) {
      const sorted = above.slice().sort((a, b) =>
        Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.children.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.children.push(sorted[1].id);
    }
    for (const up of above) {
      const hasParent = here.some((n) => n.children.includes(up.id));
      if (!hasParent) {
        const nearest = here.slice().sort((a, b) =>
          Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.children.push(up.id);
      }
    }
  }
  return { rows, byId, boss };
}
