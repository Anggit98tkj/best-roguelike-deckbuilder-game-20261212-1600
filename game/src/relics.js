// Relics and potions. Relics are permanent run modifiers with visible
// effects in combat; potions are one use bottles clicked mid fight.

export const RELICS = [
  { id: "ember_heart", name: "Ember Heart", glyph: "♥", color: "#ff5d6c",
    text: "Raise max HP by 12 and heal 12.", hook: "pickup" },
  { id: "salt_crown", name: "Salt Crown", glyph: "♛", color: "#e8e2d0",
    text: "Start each combat with 9 Block.", hook: "combatStartBlock", amt: 9 },
  { id: "tide_lens", name: "Tide Lens", glyph: "◎", color: "#39c2c9",
    text: "Draw 1 extra card on turn one.", hook: "firstTurnDraw", amt: 1 },
  { id: "wax_seal", name: "Wax Seal", glyph: "✉", color: "#f2c14e",
    text: "Gain 1 Energy on turn one.", hook: "firstTurnEnergy", amt: 1 },
  { id: "brass_compass", name: "Brass Compass", glyph: "✛", color: "#f2c14e",
    text: "Earn 40 percent more gold.", hook: "goldBonus" },
  { id: "glass_eel", name: "Glass Eel", glyph: "∿", color: "#7fb3c9",
    text: "Heal 5 HP after each combat.", hook: "afterCombatHeal", amt: 5 },
  { id: "storm_ink", name: "Storm Ink", glyph: "✒", color: "#9b7bff",
    text: "Your Burn applies 2 extra stacks.", hook: "burnBonus", amt: 2 },
  { id: "iron_spine", name: "Iron Spine", glyph: "†", color: "#c9d4e0",
    text: "Start each combat with 1 Strength.", hook: "combatStartStrength", amt: 1 },
  { id: "velvet_glove", name: "Velvet Glove", glyph: "✋", color: "#ff9db0",
    text: "Your first card each combat costs 0.", hook: "firstCardFree" },
  { id: "drowned_bell", name: "Drowned Bell", glyph: "♫", color: "#39c2c9",
    text: "Keep half your Block between turns.", hook: "blockRetain" },
  { id: "thorn_page", name: "Thorn Page", glyph: "❧", color: "#7fc96b",
    text: "Attackers take 3 damage back.", hook: "thorns", amt: 3 },
  { id: "golden_key", name: "Golden Key", glyph: "⚷", color: "#f2c14e",
    text: "Card rewards offer 4 choices.", hook: "rewardChoices", amt: 4 },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const POTIONS = [
  { id: "healing_draught", name: "Healing Draught", glyph: "♥", color: "#ff5d6c",
    text: "Heal 16 HP." },
  { id: "block_brew", name: "Block Brew", glyph: "⛨", color: "#39c2c9",
    text: "Gain 14 Block." },
  { id: "ember_flask", name: "Ember Flask", glyph: "♨", color: "#ff7a3c",
    text: "Deal 14 damage to ALL enemies." },
  { id: "tide_tonic", name: "Tide Tonic", glyph: "≋", color: "#7fb3c9",
    text: "Gain 2 Energy and draw 2." },
  { id: "strength_salt", name: "Strength Salt", glyph: "✦", color: "#f2c14e",
    text: "Gain 2 Strength." },
];

export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

export function rollRelic(rng, owned) {
  const pool = RELICS.filter((r) => !owned.includes(r.id));
  return pool.length ? rng.pick(pool).id : null;
}

export function rollPotion(rng) {
  return rng.pick(POTIONS).id;
}
