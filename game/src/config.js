// Shared constants for The Drowned Index: canvas size, palette, run shape,
// combat numbers and the labels every screen agrees on.

export const W = 1280;
export const H = 800;

export const PALETTE = {
  ink: "#0b1622",
  deep: "#10233a",
  panel: "#16293f",
  panelSoft: "#1d3550",
  parchment: "#f3e5c3",
  parchmentDim: "#d9c69a",
  gold: "#f2c14e",
  ember: "#ff7a3c",
  emberHot: "#ffb347",
  tide: "#39c2c9",
  tideDeep: "#1b7f8c",
  coral: "#ff5d6c",
  violet: "#9b7bff",
  moss: "#7fc96b",
  bone: "#e8e2d0",
  muted: "#9db3c8",
  attack: "#c94f42",
  skill: "#2e7f9e",
  power: "#7a4fa3",
};

export const RUN = {
  startHp: 80,
  startGold: 90,
  rows: 8, // ordinary rows, then one boss room above them
  energyPerTurn: 3,
  handSize: 5,
  potionSlots: 3,
};

export const NODE_KINDS = {
  combat: { label: "FIGHT", glyph: "⚔", color: "#c94f42" },
  elite: { label: "ELITE", glyph: "♞", color: "#ff7a3c" },
  rest: { label: "REST", glyph: "☾", color: "#7fc96b" },
  shop: { label: "SHOP", glyph: "◈", color: "#f2c14e" },
  event: { label: "OMENS", glyph: "?", color: "#9b7bff" },
  treasure: { label: "VAULT", glyph: "✦", color: "#39c2c9" },
  boss: { label: "THE INDEXER", glyph: "♜", color: "#ff5d6c" },
};

export const FONT = {
  title: "Georgia, 'Times New Roman', serif",
  body: "'Segoe UI', Verdana, Geneva, sans-serif",
};
