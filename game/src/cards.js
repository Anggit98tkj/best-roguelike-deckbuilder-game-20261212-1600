// The card catalogue of The Drowned Index. Every card is plain data: a
// cost, a kind, a target and an fx bundle the combat engine interprets,
// so cards combine into plans. Burn ticks down, Vulnerable deepens every
// hit, Weak blunts attacks, Strength feeds multi hit cards, and drawing
// or gaining energy lets a whole hand chain in one turn.

export const CARDS = [
  // Starter cards, the tide archivist basics.
  { id: "salt_sabre", name: "Salt Sabre", cost: 1, type: "attack", rarity: "starter", target: "enemy",
    text: "Deal 7 damage.", fx: { dmg: 7 }, up: { dmg: 10 } },
  { id: "wax_shield", name: "Wax Shield", cost: 1, type: "skill", rarity: "starter", target: "self",
    text: "Gain 6 Block.", fx: { block: 6 }, up: { block: 9 } },
  { id: "ink_dart", name: "Ink Dart", cost: 0, type: "attack", rarity: "starter", target: "enemy",
    text: "Deal 3 damage. Draw 1 card.", fx: { dmg: 3, draw: 1 }, up: { dmg: 5 } },

  // Common attacks and skills.
  { id: "ember_index", name: "Ember Index", cost: 1, type: "attack", rarity: "common", target: "enemy",
    text: "Deal 5 damage. Apply 3 Burn.", fx: { dmg: 5, burn: 3 }, up: { dmg: 7, burn: 4 } },
  { id: "tide_lash", name: "Tide Lash", cost: 1, type: "attack", rarity: "common", target: "enemy",
    text: "Deal 4 damage twice.", fx: { dmg: 4, hits: 2 }, up: { dmg: 5 } },
  { id: "gull_swoop", name: "Gull Swoop", cost: 1, type: "attack", rarity: "common", target: "enemy",
    text: "Deal 8 damage. Apply 1 Weak.", fx: { dmg: 8, weak: 1 }, up: { dmg: 11, weak: 2 } },
  { id: "barnacle_guard", name: "Barnacle Guard", cost: 1, type: "skill", rarity: "common", target: "self",
    text: "Gain 8 Block. Apply 2 Burn to ALL enemies.", fx: { block: 8, burnAll: 2 }, up: { block: 11 } },
  { id: "quick_catalogue", name: "Quick Catalogue", cost: 0, type: "skill", rarity: "common", target: "self",
    text: "Draw 2 cards. Exhaust.", fx: { draw: 2, exhaust: true }, up: { draw: 3 } },
  { id: "second_wind", name: "Second Wind", cost: 1, type: "skill", rarity: "common", target: "self",
    text: "Gain 6 Block. Draw 1 card.", fx: { block: 6, draw: 1 }, up: { block: 9 } },
  { id: "marked_page", name: "Marked Page", cost: 1, type: "skill", rarity: "common", target: "enemy",
    text: "Apply 2 Vulnerable. Draw 1 card.", fx: { vuln: 2, draw: 1 }, up: { vuln: 3 } },
  { id: "harpoon_hook", name: "Harpoon Hook", cost: 2, type: "attack", rarity: "common", target: "enemy",
    text: "Deal 14 damage.", fx: { dmg: 14 }, up: { dmg: 19 } },
  { id: "lantern_oil", name: "Lantern Oil", cost: 0, type: "skill", rarity: "common", target: "self",
    text: "Gain 1 Energy. Exhaust.", fx: { energy: 1, exhaust: true }, up: { energy: 2 } },

  // Uncommon cards that bend a turn around a plan.
  { id: "floodgate", name: "Floodgate", cost: 2, type: "attack", rarity: "uncommon", target: "all",
    text: "Deal 9 damage to ALL enemies.", fx: { dmg: 9 }, up: { dmg: 13 } },
  { id: "cinder_rain", name: "Cinder Rain", cost: 1, type: "attack", rarity: "uncommon", target: "all",
    text: "Apply 4 Burn to ALL enemies.", fx: { burn: 4 }, up: { burn: 6 } },
  { id: "deep_breath", name: "Deep Breath", cost: 1, type: "skill", rarity: "uncommon", target: "self",
    text: "Gain 2 Energy. Draw 1 card. Exhaust.", fx: { energy: 2, draw: 1, exhaust: true }, up: { draw: 2 } },
  { id: "iron_bookmark", name: "Iron Bookmark", cost: 1, type: "power", rarity: "uncommon", target: "self",
    text: "Gain 2 Strength.", fx: { strength: 2 }, up: { strength: 3 } },
  { id: "salt_armour", name: "Salt Armour", cost: 1, type: "power", rarity: "uncommon", target: "self",
    text: "Gain 2 Dexterity. Block cards give more.", fx: { dexterity: 2 }, up: { dexterity: 3 } },
  { id: "glass_dagger", name: "Glass Dagger", cost: 1, type: "attack", rarity: "uncommon", target: "enemy",
    text: "Deal 7 damage. If the target Burns, deal 7 again.", fx: { dmg: 7, bonusIfBurn: 7 }, up: { dmg: 9, bonusIfBurn: 9 } },
  { id: "undertow", name: "Undertow", cost: 2, type: "skill", rarity: "uncommon", target: "all",
    text: "Apply 2 Weak and 2 Vulnerable to ALL enemies.", fx: { weak: 2, vuln: 2 }, up: { weak: 3, vuln: 3 } },
  { id: "keeper_stance", name: "Keeper Stance", cost: 2, type: "skill", rarity: "uncommon", target: "self",
    text: "Gain 14 Block. Retain.", fx: { block: 14, retain: true }, up: { block: 19 } },
  { id: "riposte", name: "Riposte", cost: 1, type: "attack", rarity: "uncommon", target: "enemy",
    text: "Deal 6 damage. Gain 6 Block.", fx: { dmg: 6, block: 6 }, up: { dmg: 9, block: 9 } },
  { id: "second_skin", name: "Second Skin", cost: 1, type: "skill", rarity: "uncommon", target: "self",
    text: "Gain 7 Block. Heal 4 HP.", fx: { block: 7, heal: 4 }, up: { block: 10, heal: 6 } },
  { id: "thorn_binding", name: "Thorn Binding", cost: 1, type: "power", rarity: "uncommon", target: "self",
    text: "Attackers take 4 damage back.", fx: { powerThorns: 4 }, up: { powerThorns: 6 } },

  // Rare cards and the powers that reshape every later turn.
  { id: "tide_engine", name: "Tide Engine", cost: 2, type: "power", rarity: "rare", target: "self",
    text: "At the start of your turn, gain 1 Energy.", fx: { powerEnergy: 1 }, up: { powerEnergy: 1, draw: 1 } },
  { id: "archive_heart", name: "Archive Heart", cost: 2, type: "power", rarity: "rare", target: "self",
    text: "Draw 1 extra card each turn.", fx: { powerDraw: 1 }, up: { powerDraw: 1, block: 8 } },
  { id: "storm_lantern", name: "Storm Lantern", cost: 1, type: "power", rarity: "rare", target: "self",
    text: "Your attacks apply 2 Burn.", fx: { powerBurn: 2 }, up: { powerBurn: 3 } },
  { id: "grand_flood", name: "Grand Flood", cost: 3, type: "attack", rarity: "rare", target: "all",
    text: "Deal 16 damage and apply 1 Weak to ALL enemies.", fx: { dmg: 16, weak: 1 }, up: { dmg: 21 } },
  { id: "last_chapter", name: "Last Chapter", cost: 3, type: "attack", rarity: "rare", target: "enemy",
    text: "Deal 24 damage. Apply 2 Vulnerable.", fx: { dmg: 24, vuln: 2 }, up: { dmg: 32 } },
  { id: "perfect_catalogue", name: "Perfect Catalogue", cost: 1, type: "skill", rarity: "rare", target: "self",
    text: "Draw 3 cards. Gain 1 Energy. Exhaust.", fx: { draw: 3, energy: 1, exhaust: true }, up: { draw: 4 } },
  { id: "ember_saint", name: "Ember Saint", cost: 2, type: "attack", rarity: "rare", target: "enemy",
    text: "Deal 9 damage twice. Apply 3 Burn.", fx: { dmg: 9, hits: 2, burn: 3 }, up: { dmg: 11 } },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function starterDeck() {
  return [
    "salt_sabre", "salt_sabre", "salt_sabre", "salt_sabre",
    "wax_shield", "wax_shield", "wax_shield", "wax_shield",
    "ink_dart", "ember_index",
  ].map((id) => ({ id, upgraded: false }));
}

// Rules text built from the fx bundle itself, so an upgraded card always
// prints its true numbers instead of a stale hand written line.
export function describeFx(def, fx) {
  const parts = [];
  const all = def.target === "all" ? " to ALL enemies" : "";
  if (fx.dmg) parts.push(fx.hits > 1
    ? `Deal ${fx.dmg} damage ${fx.hits} times${all}.`
    : `Deal ${fx.dmg} damage${all}.`);
  if (fx.bonusIfBurn) parts.push(`If the target Burns, deal ${fx.bonusIfBurn} again.`);
  if (fx.burn) parts.push(`Apply ${fx.burn} Burn${all}.`);
  if (fx.burnAll) parts.push(`Apply ${fx.burnAll} Burn to ALL enemies.`);
  if (fx.vuln) parts.push(`Apply ${fx.vuln} Vulnerable${all}.`);
  if (fx.weak) parts.push(`Apply ${fx.weak} Weak${all}.`);
  if (fx.block) parts.push(`Gain ${fx.block} Block.`);
  if (fx.heal) parts.push(`Heal ${fx.heal} HP.`);
  if (fx.strength) parts.push(`Gain ${fx.strength} Strength.`);
  if (fx.dexterity) parts.push(`Gain ${fx.dexterity} Dexterity.`);
  if (fx.powerEnergy) parts.push("At the start of your turn, gain 1 Energy.");
  if (fx.powerDraw) parts.push("Draw 1 extra card each turn.");
  if (fx.powerBurn) parts.push(`Your attacks apply ${fx.powerBurn} Burn.`);
  if (fx.powerThorns) parts.push(`Attackers take ${fx.powerThorns} damage back.`);
  if (fx.energy) parts.push(`Gain ${fx.energy} Energy.`);
  if (fx.draw) parts.push(`Draw ${fx.draw} card${fx.draw > 1 ? "s" : ""}.`);
  if (fx.retain) parts.push("Retain.");
  if (fx.exhaust) parts.push("Exhaust.");
  return parts.join(" ");
}

// The printed text of one physical card, upgraded or not.
export function cardText(card) {
  const def = CARD_BY_ID[card.id];
  if (!card.upgraded) return def.text;
  return describeFx(def, cardFx(card));
}

export function cardFx(card) {
  const def = CARD_BY_ID[card.id];
  return card.upgraded ? { ...def.fx, ...(def.up || {}) } : { ...def.fx };
}

export function cardName(card) {
  const def = CARD_BY_ID[card.id];
  return def.name + (card.upgraded ? "+" : "");
}

// Three reward choices, weighted by rarity, never a starter card.
export function rollCardRewards(rng, count = 3) {
  const pool = CARDS.filter((c) => c.rarity !== "starter");
  const weights = { common: 62, uncommon: 30, rare: 8 };
  const chosen = [];
  let guard = 0;
  while (chosen.length < count && guard++ < 200) {
    let roll = rng.int(1, 100);
    let rarity = "common";
    for (const [name, w] of Object.entries(weights)) {
      if (roll <= w) { rarity = name; break; }
      roll -= w;
    }
    const options = pool.filter((c) => c.rarity === rarity && !chosen.includes(c.id));
    if (!options.length) continue;
    chosen.push(rng.pick(options).id);
  }
  return chosen.map((id) => ({ id, upgraded: false }));
}
