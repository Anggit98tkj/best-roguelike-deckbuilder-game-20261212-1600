// Shared canvas painting: rounded panels, wrapped text, the top status
// bar with HP, gold, relics and potions, and the card face itself, drawn
// big and legible so a hand reads at a glance even shrunk small.

import { FONT, PALETTE, W } from "./config.js";
import { CARD_BY_ID, cardFx, cardName, cardText } from "./cards.js";
import { RELIC_BY_ID, POTION_BY_ID } from "./relics.js";
import { cardCost } from "./combat.js";

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, fill = PALETTE.panel, stroke = "rgba(243,229,195,0.25)") {
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function text(ctx, str, x, y, size, color = PALETTE.bone, align = "center", weight = "bold", font = FONT.body) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function wrapText(ctx, str, x, y, maxWidth, size, color, lineHeight = size * 1.25, align = "center") {
  ctx.font = `600 ${size}px ${FONT.body}`;
  const words = str.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => text(ctx, l, x, y + i * lineHeight, size, color, align, "600"));
  return lines.length;
}

export function button(ctx, game, id, x, y, w, h, label, color = PALETTE.tideDeep, size = 22) {
  const hover = game.mouse.x >= x && game.mouse.x <= x + w && game.mouse.y >= y && game.mouse.y <= y + h;
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = hover ? lighten(color) : color;
  ctx.fill();
  ctx.strokeStyle = "rgba(243,229,195,0.65)";
  ctx.lineWidth = hover ? 3 : 2;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, "#ffffff");
  game.ui.buttons.push({ id, x, y, w, h });
}

export function lighten(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, (n >> 16) + 34);
  const g = Math.min(255, ((n >> 8) & 255) + 34);
  const b = Math.min(255, (n & 255) + 34);
  return `rgb(${r},${g},${b})`;
}

export function hpBar(ctx, x, y, w, hp, maxHp, h = 20) {
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fill();
  const frac = Math.max(0, Math.min(1, hp / maxHp));
  if (frac > 0) {
    rr(ctx, x + 2, y + 2, Math.max(h - 4, (w - 4) * frac), h - 4, (h - 4) / 2);
    ctx.fillStyle = frac > 0.45 ? "#7fc96b" : frac > 0.22 ? "#f2c14e" : "#ff5d6c";
    ctx.fill();
  }
  ctx.font = `bold ${h - 4}px ${FONT.body}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(8,17,32,0.8)";
  ctx.strokeText(`${hp} / ${maxHp}`, x + w / 2, y + h / 2 + 1);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(`${hp} / ${maxHp}`, x + w / 2, y + h / 2 + 1);
}

// The always visible run status: HP, gold, floor, deck size, relics, potions.
export function topBar(ctx, game) {
  ctx.fillStyle = "rgba(8,17,32,0.92)";
  ctx.fillRect(0, 0, W, 56);
  ctx.fillStyle = "rgba(242,193,78,0.5)";
  ctx.fillRect(0, 56, W, 2);
  const run = game.run;
  text(ctx, "♥ HP", 26, 29, 20, PALETTE.coral, "left");
  hpBar(ctx, 86, 17, 170, run.hp, run.maxHp, 24);
  text(ctx, `◈ GOLD ${run.gold}`, 282, 29, 20, PALETTE.gold, "left");
  text(ctx, `FLOOR ${Math.max(0, run.floor)} / 9`, 448, 29, 20, PALETTE.bone, "left");
  const deckHover = game.mouse.x >= 606 && game.mouse.x <= 716 && game.mouse.y <= 56;
  rr(ctx, 606, 10, 110, 36, 9);
  ctx.fillStyle = deckHover ? PALETTE.panelSoft : PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = "rgba(243,229,195,0.4)";
  ctx.stroke();
  text(ctx, `DECK ${run.deck.length}`, 661, 29, 18, PALETTE.parchment);
  game.ui.buttons.push({ id: "deck", x: 606, y: 10, w: 110, h: 36 });

  // Relic shelf.
  let x = 736;
  text(ctx, "RELICS", x, 29, 15, PALETTE.muted, "left");
  x += 66;
  if (!run.relics.length) text(ctx, "none yet", x + 34, 29, 15, PALETTE.muted);
  for (const id of run.relics.slice(0, 7)) {
    const relic = RELIC_BY_ID[id];
    ctx.beginPath();
    ctx.arc(x + 16, 28, 16, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.panelSoft;
    ctx.fill();
    ctx.strokeStyle = relic.color;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, relic.glyph, x + 16, 29, 17, relic.color);
    x += 38;
  }
  // Potion belt, clickable in combat.
  let px = W - 26 - 3 * 44;
  text(ctx, "POTIONS", px - 8, 29, 15, PALETTE.muted, "right");
  run.potions.forEach((id, i) => {
    const potion = POTION_BY_ID[id];
    const cx = px + i * 44 + 18;
    ctx.beginPath();
    ctx.arc(cx, 28, 17, 0, Math.PI * 2);
    ctx.fillStyle = "#241a30";
    ctx.fill();
    ctx.strokeStyle = potion.color;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    text(ctx, potion.glyph, cx, 29, 17, potion.color);
    game.ui.picks.push({ kind: "potion", index: i, x: cx - 18, y: 10, w: 36, h: 36 });
  });
}

const RARITY_COLOR = { starter: "#9db3c8", common: "#e8e2d0", uncommon: "#39c2c9", rare: "#f2c14e" };

function cardGlyph(def, fx) {
  if (fx.burn || fx.burnAll) return "♨";
  if (fx.draw && def.type === "skill") return "≋";
  if (fx.energy) return "✦";
  if (def.type === "attack") return fx.hits > 1 ? "⚔⚔" : "⚔";
  if (def.type === "power") return "♜";
  return "⛨";
}

// One card face. Origin is the centre, so the hand fan can rotate it.
export function drawCard(ctx, game, card, cx, cy, w, h, opts = {}) {
  const def = CARD_BY_ID[card.id];
  const fx = cardFx(card);
  const cost = opts.cost ?? (game.combat ? cardCost(game, card) : def.cost);
  const affordable = opts.affordable !== false;
  ctx.save();
  ctx.translate(cx, cy);
  if (opts.angle) ctx.rotate(opts.angle);
  if (!affordable) ctx.globalAlpha = 0.55;
  const x = -w / 2;
  const y = -h / 2;
  // Shadow and body.
  rr(ctx, x + 4, y + 7, w, h, 14);
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fill();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, "#f7ecd2");
  grad.addColorStop(1, "#e3d0a4");
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = opts.selected ? PALETTE.gold : PALETTE[def.type];
  ctx.lineWidth = opts.selected ? 5 : 3.5;
  ctx.stroke();
  // Header band by type.
  rr(ctx, x + 5, y + 5, w - 10, h * 0.17, 9);
  ctx.fillStyle = PALETTE[def.type];
  ctx.fill();
  const nameSize = w * 0.105;
  wrapText(ctx, cardName(card), 12, y + h * 0.085 - nameSize * 0.32, w - 52, nameSize, "#ffffff", nameSize * 1.12);
  // Art window.
  const artY = y + h * 0.21;
  const artH = h * 0.34;
  const art = ctx.createLinearGradient(x, artY, x, artY + artH);
  art.addColorStop(0, "#1d3550");
  art.addColorStop(1, def.type === "attack" ? "#5a2b33" : def.type === "power" ? "#38254f" : "#17424e");
  rr(ctx, x + 8, artY, w - 16, artH, 9);
  ctx.fillStyle = art;
  ctx.fill();
  ctx.save();
  rr(ctx, x + 8, artY, w - 16, artH, 9);
  ctx.clip();
  ctx.fillStyle = "rgba(57,194,201,0.35)";
  ctx.beginPath();
  ctx.moveTo(x + 8, artY + artH);
  for (let i = 0; i <= 8; i++) {
    ctx.lineTo(x + 8 + (w - 16) * (i / 8), artY + artH - 8 - Math.sin(i * 1.4) * 6);
  }
  ctx.lineTo(x + w - 8, artY + artH);
  ctx.fill();
  ctx.fillStyle = "rgba(242,193,78,0.9)";
  ctx.beginPath();
  ctx.arc(x + w - 30, artY + 22, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  text(ctx, cardGlyph(def, fx), 0, artY + artH / 2 - 4, w * 0.34, "#f3e5c3");
  // Type and rarity line.
  text(ctx, def.type.toUpperCase(), -w / 2 + 14, artY + artH + h * 0.055, w * 0.082, PALETTE[def.type], "left");
  ctx.beginPath();
  ctx.arc(w / 2 - 16, artY + artH + h * 0.055, 6, 0, Math.PI * 2);
  ctx.fillStyle = RARITY_COLOR[def.rarity];
  ctx.fill();
  ctx.strokeStyle = "#8a744a";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Rules text, large enough to read shrunk.
  wrapText(ctx, cardText(card), 0, artY + artH + h * 0.13, w - 22, w * 0.098, "#26313d", w * 0.122);
  // Cost orb.
  ctx.beginPath();
  ctx.arc(x + 4, y + 4, w * 0.135, 0, Math.PI * 2);
  ctx.fillStyle = affordable ? PALETTE.ember : "#8a8a8a";
  ctx.fill();
  ctx.strokeStyle = "#fff3d6";
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, String(cost), x + 4, y + 5, w * 0.16, "#ffffff");
  if (card.upgraded) text(ctx, "UPGRADED", 0, y + h - 13, w * 0.07, "#a8741a");
  ctx.restore();
}
