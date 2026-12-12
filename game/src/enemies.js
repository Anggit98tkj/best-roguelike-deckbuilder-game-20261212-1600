// The bestiary of the flooded spire. Each enemy telegraphs one INTENT
// before it acts, drawn from its own pattern, so the player plans the
// turn around what is coming: block the heavy blow, race the buffer,
// or burn the one that is about to defend.

export const ENEMIES = {
  silt_crab: {
    name: "Silt Crab", hp: 29, hue: "#c96f4a", shape: "crab",
    pattern: [
      { kind: "attack", amt: 7, label: "Snap" },
      { kind: "defend", amt: 8, label: "Shell Up" },
      { kind: "attack", amt: 11, label: "Crusher Claw" },
    ],
  },
  drowned_scribe: {
    name: "Drowned Scribe", hp: 24, hue: "#7fb3c9", shape: "scribe",
    pattern: [
      { kind: "debuff", weak: 1, label: "Smudged Ink" },
      { kind: "attack", amt: 6, hits: 2, label: "Quill Flurry" },
      { kind: "buff", strength: 2, label: "Margin Notes" },
      { kind: "attack", amt: 9, label: "Heavy Tome" },
    ],
  },
  lantern_eel: {
    name: "Lantern Eel", hp: 26, hue: "#f2c14e", shape: "eel",
    pattern: [
      { kind: "attack", amt: 5, hits: 3, label: "Spark Bites" },
      { kind: "attack", amt: 13, label: "Arc Lunge" },
      { kind: "defend", amt: 6, label: "Coil" },
    ],
  },
  barnacle_brute: {
    name: "Barnacle Brute", hp: 45, hpScale: 1.15, hue: "#8fae6b", shape: "brute",
    pattern: [
      { kind: "attack", amt: 10, label: "Harbour Slam" },
      { kind: "buff", strength: 3, label: "Swell" },
      { kind: "attack", amt: 8, hits: 2, label: "Double Fists" },
      { kind: "defend", amt: 14, label: "Reef Guard" },
    ],
  },
  gull_wraith: {
    name: "Gull Wraith", hp: 22, hue: "#e8e2d0", shape: "wraith",
    pattern: [
      { kind: "attack", amt: 8, label: "Screech Dive" },
      { kind: "debuff", vuln: 2, label: "Marked Prey" },
      { kind: "attack", amt: 6, hits: 2, label: "Wing Knives" },
    ],
  },
  tide_priest: {
    name: "Tide Priest", hp: 34, hue: "#39c2c9", shape: "priest",
    pattern: [
      { kind: "buff", strength: 2, label: "Chant of Salt" },
      { kind: "attack", amt: 12, label: "Wave Spear" },
      { kind: "defend", amt: 12, label: "Foam Aegis" },
      { kind: "attackDebuff", amt: 8, weak: 1, label: "Cold Current" },
    ],
  },
  vault_warden: {
    name: "Vault Warden", hp: 66, hue: "#ff7a3c", shape: "warden", elite: true,
    pattern: [
      { kind: "attack", amt: 14, label: "Gatebreaker" },
      { kind: "defend", amt: 16, label: "Seal the Door" },
      { kind: "attack", amt: 7, hits: 3, label: "Keyring Flail" },
      { kind: "buff", strength: 3, label: "Oath of Iron" },
    ],
  },
  the_indexer: {
    name: "THE INDEXER", hp: 136, hue: "#ff5d6c", shape: "indexer", boss: true,
    pattern: [
      { kind: "attack", amt: 16, label: "Final Entry" },
      { kind: "debuff", weak: 2, vuln: 1, label: "Cross Reference" },
      { kind: "attack", amt: 9, hits: 3, label: "Page Storm" },
      { kind: "defend", amt: 22, label: "Close the Book" },
      { kind: "buff", strength: 3, label: "Rewrite" },
      { kind: "attack", amt: 24, label: "Last Chapter" },
    ],
  },
};

// Which enemies can appear, by how deep the run has climbed.
export function encounterFor(rng, row, kind) {
  if (kind === "boss") return ["the_indexer"];
  if (kind === "elite") return rng.chance(0.5) ? ["vault_warden"] : ["barnacle_brute", "tide_priest"];
  const early = ["silt_crab", "drowned_scribe", "gull_wraith"];
  const mid = ["lantern_eel", "drowned_scribe", "gull_wraith", "tide_priest"];
  const late = ["barnacle_brute", "tide_priest", "lantern_eel", "gull_wraith"];
  const pool = row <= 1 ? early : row <= 4 ? mid : late;
  const count = row === 0 ? 1 : rng.chance(0.55) ? 2 : rng.chance(0.3) ? 3 : 1;
  const out = [];
  for (let i = 0; i < count; i++) out.push(rng.pick(pool));
  return out;
}

// One living enemy instance with its telegraphed intent for this turn.
export function spawnEnemy(rng, id, row) {
  const def = ENEMIES[id];
  const scale = def.boss || def.elite ? 1 : 1 + row * 0.04;
  const hp = Math.round(def.hp * scale * (0.92 + rng.next() * 0.16));
  return {
    id, name: def.name, hue: def.hue, shape: def.shape,
    hp, maxHp: hp, block: 0, strength: 0,
    burn: 0, vulnerable: 0, weak: 0,
    patternAt: rng.int(0, def.pattern.length - 1),
    intent: null, shake: 0, flash: 0, dead: false,
  };
}

export function intentText(intent) {
  if (!intent) return "";
  if (intent.kind === "attack") {
    return intent.hits > 1 ? `ATTACK ${intent.amt} x${intent.hits}` : `ATTACK ${intent.amt}`;
  }
  if (intent.kind === "attackDebuff") return `ATTACK ${intent.amt} + WEAK`;
  if (intent.kind === "defend") return `DEFEND ${intent.amt}`;
  if (intent.kind === "buff") return `BUFF +${intent.strength} STR`;
  if (intent.kind === "debuff") return intent.vuln ? "DEBUFF VULNERABLE" : "DEBUFF WEAK";
  return intent.label.toUpperCase();
}
