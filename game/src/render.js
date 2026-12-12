// Combat rendering: the flooded archive arena, the archivist, each enemy
// with a huge readable INTENT pill, the fanned HAND, the DECK and DISCARD
// piles, the ENERGY orb and the END TURN button. Damage numbers float,
// hits shake, and the selected card lifts while it waits for a target.

import { FONT, H, PALETTE, W } from "./config.js";
import { CARD_BY_ID, cardName, cardText } from "./cards.js";
import { intentText } from "./enemies.js";
import { PLAYER_POS, canPlay } from "./combat.js";
import { button, drawCard, hpBar, panel, rr, text, topBar, wrapText } from "./paint.js";
import { drawScreen } from "./screens.js";

export function draw(ctx, game) {
  game.ui = { buttons: [], cards: [], enemies: [], nodes: [], picks: [] };
  drawBackdrop(ctx, game);
  if (game.screen === "combat") drawCombat(ctx, game);
  else drawScreen(ctx, game);
  if (game.screen !== "title") topBar(ctx, game);
  drawFloaters(ctx, game);
  drawBanner(ctx, game);
  if (game.showDeck) drawDeckOverlay(ctx, game);
}

export function drawBackdrop(ctx, game) {
  const boss = game.combat?.kind === "boss" && game.screen === "combat";
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, boss ? "#2a1420" : "#10233a");
  grad.addColorStop(0.62, boss ? "#1c1024" : "#0d1c30");
  grad.addColorStop(1, "#081120");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  // Arched windows with tide light.
  for (let i = 0; i < 5; i++) {
    const x = 90 + i * 275;
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x, 190);
    ctx.arc(x + 75, 190, 75, Math.PI, 0);
    ctx.lineTo(x + 150, 470);
    ctx.closePath();
    const win = ctx.createLinearGradient(0, 110, 0, 470);
    win.addColorStop(0, boss ? "rgba(255,93,108,0.20)" : "rgba(57,194,201,0.20)");
    win.addColorStop(1, "rgba(16,35,58,0.05)");
    ctx.fillStyle = win;
    ctx.fill();
    ctx.strokeStyle = "rgba(243,229,195,0.16)";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 75, 118);
    ctx.lineTo(x + 75, 470);
    ctx.stroke();
  }
  // Moon and drifting motes.
  ctx.beginPath();
  ctx.arc(1130, 128, 34, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(243,229,195,0.85)";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1114, 118, 30, 0, Math.PI * 2);
  ctx.fillStyle = boss ? "#2a1420" : "#10233a";
  ctx.fill();
  for (let i = 0; i < 46; i++) {
    const x = (i * 173 + Math.sin(game.time * 0.4 + i) * 14) % W;
    const y = 90 + ((i * 97) % 430) + Math.cos(game.time * 0.5 + i * 1.7) * 7;
    ctx.fillStyle = `rgba(242,193,78,${0.10 + (i % 5) * 0.035})`;
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Flooded floor with reflections.
  ctx.fillStyle = "#0a1a2c";
  ctx.fillRect(0, 520, W, H - 520);
  ctx.strokeStyle = "rgba(57,194,201,0.20)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const y = 538 + i * 30;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const yy = y + Math.sin(x * 0.02 + game.time * 1.6 + i) * 3;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Hanging lanterns.
  for (const x of [180, 640, 1100]) {
    ctx.strokeStyle = "rgba(243,229,195,0.35)";
    ctx.beginPath();
    ctx.moveTo(x, 56);
    ctx.lineTo(x, 108);
    ctx.stroke();
    const glow = ctx.createRadialGradient(x, 128, 4, x, 128, 72);
    glow.addColorStop(0, "rgba(255,179,71,0.55)");
    glow.addColorStop(1, "rgba(255,179,71,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, 128, 72, 0, Math.PI * 2);
    ctx.fill();
    rr(ctx, x - 13, 108, 26, 38, 7);
    ctx.fillStyle = "#ffb347";
    ctx.fill();
    ctx.strokeStyle = "#8a5a1a";
    ctx.stroke();
  }
}

function statusChips(ctx, chips, cx, y) {
  if (!chips.length) return;
  const widths = chips.map(([label]) => 18 + label.length * 8.4);
  const total = widths.reduce((a, b) => a + b, 0) + (chips.length - 1) * 8;
  let x = cx - total / 2;
  chips.forEach(([label, color], i) => {
    rr(ctx, x, y, widths[i], 27, 13);
    ctx.fillStyle = "rgba(8,17,32,0.85)";
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, label, x + widths[i] / 2, y + 14, 15, color);
    x += widths[i] + 8;
  });
}

function drawPlayer(ctx, game) {
  const c = game.combat;
  const shake = game.playerShake > 0 ? Math.sin(game.time * 70) * 7 * game.playerShake : 0;
  const x = PLAYER_POS.x + shake;
  const y = PLAYER_POS.y;
  const bob = Math.sin(game.time * 2.1) * 4;
  // Lantern glow.
  const glow = ctx.createRadialGradient(x + 78, y - 30 + bob, 6, x + 78, y - 30 + bob, 130);
  glow.addColorStop(0, "rgba(255,179,71,0.5)");
  glow.addColorStop(1, "rgba(255,179,71,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x + 78, y - 30 + bob, 130, 0, Math.PI * 2);
  ctx.fill();
  // Cloak.
  ctx.beginPath();
  ctx.moveTo(x - 62, y + 112);
  ctx.quadraticCurveTo(x - 70, y - 60 + bob, x, y - 108 + bob);
  ctx.quadraticCurveTo(x + 70, y - 60 + bob, x + 62, y + 112);
  ctx.quadraticCurveTo(x, y + 128, x - 62, y + 112);
  ctx.fillStyle = "#1b7f8c";
  ctx.fill();
  ctx.strokeStyle = "#0d3d47";
  ctx.lineWidth = 4;
  ctx.stroke();
  // Hood and face.
  ctx.beginPath();
  ctx.arc(x, y - 78 + bob, 40, 0, Math.PI * 2);
  ctx.fillStyle = "#155e6b";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - 72 + bob, 27, 0, Math.PI * 2);
  ctx.fillStyle = "#f0c8a0";
  ctx.fill();
  ctx.fillStyle = "#26313d";
  ctx.beginPath();
  ctx.arc(x - 10, y - 76 + bob, 3.4, 0, Math.PI * 2);
  ctx.arc(x + 10, y - 76 + bob, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#26313d";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, y - 62 + bob, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Scarf, satchel book, lantern arm.
  ctx.fillStyle = PALETTE.ember;
  rr(ctx, x - 30, y - 44 + bob, 60, 17, 8);
  ctx.fill();
  rr(ctx, x - 58, y + 18 + bob, 46, 58, 6);
  ctx.fillStyle = "#7a4a2b";
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  text(ctx, "≋", x - 35, y + 48 + bob, 30, PALETTE.gold);
  ctx.strokeStyle = "#155e6b";
  ctx.lineWidth = 15;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + 42, y - 6 + bob);
  ctx.lineTo(x + 76, y - 34 + bob);
  ctx.stroke();
  rr(ctx, x + 62, y - 58 + bob, 32, 48, 8);
  ctx.fillStyle = "#ffb347";
  ctx.fill();
  ctx.strokeStyle = "#8a5a1a";
  ctx.lineWidth = 3;
  ctx.stroke();
  // Block bubble.
  if (c && c.block > 0) {
    ctx.beginPath();
    ctx.arc(x, y - 6, 108, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(57,194,201,0.75)";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x - 92, y - 78, 27, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.tideDeep;
    ctx.fill();
    ctx.strokeStyle = "#bff3f5";
    ctx.lineWidth = 3;
    ctx.stroke();
    text(ctx, `⛨ ${c.block}`, x - 92, y - 77, 20, "#ffffff");
  }
  text(ctx, "TIDE ARCHIVIST", x, y + 142, 19, PALETTE.parchment);
  const chips = [];
  if (c?.strength) chips.push([`STR +${c.strength}`, PALETTE.gold]);
  if (c?.dexterity) chips.push([`DEX +${c.dexterity}`, PALETTE.tide]);
  if (c?.vulnerable) chips.push([`VULNERABLE ${c.vulnerable}`, PALETTE.coral]);
  if (c?.weak) chips.push([`WEAK ${c.weak}`, PALETTE.violet]);
  statusChips(ctx, chips, x, y + 156);
}

const INTENT_STYLE = {
  attack: ["⚔", PALETTE.coral],
  attackDebuff: ["⚔", PALETTE.coral],
  defend: ["⛨", PALETTE.tide],
  buff: ["↑", PALETTE.gold],
  debuff: ["↓", PALETTE.violet],
};

function drawIntent(ctx, enemy, cx, y) {
  if (enemy.dead || !enemy.intent) return;
  const [glyph, color] = INTENT_STYLE[enemy.intent.kind] || ["?", PALETTE.bone];
  const w = 252;
  rr(ctx, cx - w / 2, y, w, 62, 14);
  ctx.fillStyle = "rgba(8,17,32,0.92)";
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  text(ctx, "INTENT", cx, y + 15, 14, PALETTE.muted);
  text(ctx, `${glyph} ${intentText(enemy.intent)}`, cx, y + 42, 27, color);
}

function drawCreature(ctx, game, enemy, cx, cy, scale) {
  const shake = enemy.shake > 0 ? Math.sin(game.time * 75 + cx) * 9 * enemy.shake : 0;
  const x = cx + shake;
  const bob = Math.sin(game.time * 2.4 + cx * 0.01) * 5;
  const y = cy + bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (enemy.dead) ctx.globalAlpha = 0.22;
  const hue = enemy.hue;
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(8,17,32,0.65)";
  const blob = (rx, ry, fill, dy = 0) => {
    ctx.beginPath();
    ctx.ellipse(0, dy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.stroke();
  };
  if (enemy.shape === "crab") {
    ctx.strokeStyle = hue;
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(s * 52, 34 + i * 12);
      ctx.lineTo(s * (92 + i * 8), 74 + i * 14);
      ctx.stroke();
    }
    blob(78, 54, hue, 18);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(s * 88, -34, 34, 0, Math.PI * 2);
      ctx.fillStyle = hue;
      ctx.fill();
      ctx.strokeStyle = "rgba(8,17,32,0.65)";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 88, -62);
      ctx.lineTo(s * 70, -34);
      ctx.lineTo(s * 104, -30);
      ctx.fillStyle = "#10233a";
      ctx.fill();
    }
    for (const s of [-1, 1]) {
      ctx.strokeStyle = hue;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(s * 22, -26);
      ctx.lineTo(s * 26, -58);
      ctx.stroke();
    }
  } else if (enemy.shape === "eel") {
    ctx.strokeStyle = hue;
    ctx.lineWidth = 34;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-86, 66);
    ctx.bezierCurveTo(-30, 6, 30, 96, 44, 22);
    ctx.bezierCurveTo(54, -30, 20, -62, 58, -82);
    ctx.stroke();
    blob(34, 27, hue, -84);
    ctx.translate(58, -84);
    const glow = ctx.createRadialGradient(26, -34, 3, 26, -34, 52);
    glow.addColorStop(0, "rgba(255,211,77,0.9)");
    glow.addColorStop(1, "rgba(255,211,77,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(26, -34, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(26, -34, 13, 0, Math.PI * 2);
    ctx.fillStyle = "#ffd34d";
    ctx.fill();
    ctx.translate(-58, 84);
  } else if (enemy.shape === "wraith") {
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 26, -30);
      ctx.quadraticCurveTo(s * 118, -88, s * 104, 6);
      ctx.quadraticCurveTo(s * 66, -18, s * 40, 26);
      ctx.fillStyle = "rgba(232,226,208,0.75)";
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-44, 92);
    ctx.quadraticCurveTo(-52, -70, 0, -88);
    ctx.quadraticCurveTo(52, -70, 44, 92);
    ctx.quadraticCurveTo(22, 66, 0, 92);
    ctx.quadraticCurveTo(-22, 66, -44, 92);
    ctx.fillStyle = hue;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.ember;
    ctx.beginPath();
    ctx.moveTo(-8, -34);
    ctx.lineTo(16, -26);
    ctx.lineTo(-8, -16);
    ctx.fill();
  } else if (enemy.shape === "indexer") {
    // A walking catalogue: huge book body, one great eye, ribbon arms.
    rr(ctx, -86, -108, 172, 216, 16);
    ctx.fillStyle = "#5a2436";
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 5;
    ctx.stroke();
    rr(ctx, -70, -92, 140, 184, 10);
    ctx.fillStyle = "#f3e5c3";
    ctx.fill();
    ctx.strokeStyle = "rgba(38,49,61,0.5)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(-52, 18 + i * 15);
      ctx.lineTo(52 - (i % 3) * 16, 18 + i * 15);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, -44, 34, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#26313d";
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -44, 16, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.coral;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -44, 7, 0, Math.PI * 2);
    ctx.fillStyle = "#10233a";
    ctx.fill();
    ctx.strokeStyle = PALETTE.coral;
    ctx.lineWidth = 13;
    ctx.lineCap = "round";
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 84, -30);
      ctx.quadraticCurveTo(s * 138, 10, s * 118, 84);
      ctx.stroke();
    }
    text(ctx, "INDEX", 0, 100, 19, PALETTE.gold, "center", "bold", FONT.title);
  } else {
    // Robed and armoured figures share a body with different regalia.
    ctx.beginPath();
    ctx.moveTo(-64, 104);
    ctx.quadraticCurveTo(-58, -56, 0, -92);
    ctx.quadraticCurveTo(58, -56, 64, 104);
    ctx.quadraticCurveTo(0, 122, -64, 104);
    ctx.fillStyle = hue;
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -66, 34, 0, Math.PI * 2);
    ctx.fillStyle = enemy.shape === "warden" ? "#c9d4e0" : "#e9dcc0";
    ctx.fill();
    ctx.stroke();
    if (enemy.shape === "scribe") {
      rr(ctx, -46, 6, 92, 64, 7);
      ctx.fillStyle = "#f3e5c3";
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(38,49,61,0.55)";
      ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(-34, 22 + i * 12);
        ctx.lineTo(34, 22 + i * 12);
        ctx.stroke();
      }
      text(ctx, "✒", 52, -6, 40, PALETTE.violet);
    } else if (enemy.shape === "priest") {
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, -112, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#8a5a1a";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(66, 96);
      ctx.lineTo(66, -84);
      ctx.stroke();
      text(ctx, "≋", 66, -104, 42, PALETTE.tide);
      text(ctx, "≋", 0, 34, 56, "rgba(255,255,255,0.75)");
    } else if (enemy.shape === "warden") {
      rr(ctx, -52, -30, 104, 96, 12);
      ctx.fillStyle = "#5b6b7d";
      ctx.fill();
      ctx.stroke();
      text(ctx, "⚷", 0, 20, 64, PALETTE.gold);
      ctx.fillStyle = PALETTE.ember;
      ctx.beginPath();
      ctx.moveTo(0, -132);
      ctx.quadraticCurveTo(30, -96, 0, -92);
      ctx.quadraticCurveTo(-30, -96, 0, -132);
      ctx.fill();
    } else if (enemy.shape === "brute") {
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(s * 78, 28, 30, 58, s * 0.35, 0, Math.PI * 2);
        ctx.fillStyle = hue;
        ctx.fill();
        ctx.stroke();
      }
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.arc(-44 + (i % 3) * 44, -22 + Math.floor(i / 3) * 42, 10, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(243,229,195,0.55)";
        ctx.fill();
        ctx.stroke();
      }
    }
  }
  // Eyes for the creatures that have a face here.
  if (!["indexer", "wraith"].includes(enemy.shape)) {
    const ey = enemy.shape === "crab" ? -66 : enemy.shape === "eel" ? -90 : -70;
    const ex = enemy.shape === "eel" ? 66 : 0;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(ex + s * 13, ey, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#10233a";
      ctx.fill();
    }
  }
  if (enemy.flash > 0) {
    ctx.globalAlpha = Math.min(0.65, enemy.flash * 2.4);
    ctx.beginPath();
    ctx.ellipse(0, 0, 96, 104, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  if (enemy.burn > 0 && !enemy.dead) {
    text(ctx, "♨", cx + 74 * scale, cy - 74 * scale, 38, PALETTE.ember);
  }
}

function enemyLayout(game) {
  const enemies = game.combat.enemies;
  if (enemies.length === 1) return [{ x: 900, y: enemies[0].shape === "indexer" ? 376 : 392, s: enemies[0].shape === "indexer" ? 1.12 : 1.08 }];
  if (enemies.length === 2) return [{ x: 742, y: 398, s: 0.98 }, { x: 1046, y: 398, s: 0.98 }];
  return [{ x: 628, y: 402, s: 0.86 }, { x: 884, y: 386, s: 0.86 }, { x: 1130, y: 402, s: 0.86 }];
}

function pile(ctx, x, y, count, label, color) {
  rr(ctx, x + 5, y + 5, 104, 146, 12);
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.fill();
  rr(ctx, x, y, 104, 146, 12);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = PALETTE.parchment;
  ctx.lineWidth = 3;
  ctx.stroke();
  rr(ctx, x + 10, y + 10, 84, 126, 9);
  ctx.strokeStyle = "rgba(243,229,195,0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, "≋", x + 52, y + 58, 52, PALETTE.parchment);
  text(ctx, String(count), x + 52, y + 108, 34, "#ffffff");
  text(ctx, label, x + 52, y + 166, 19, PALETTE.parchment);
}

function drawCombat(ctx, game) {
  const c = game.combat;
  drawPlayer(ctx, game);
  const spots = enemyLayout(game);
  c.enemies.forEach((enemy, i) => {
    const spot = spots[i];
    enemy.x = spot.x;
    enemy.y = spot.y;
    drawIntent(ctx, enemy, spot.x, 128);
    drawCreature(ctx, game, enemy, spot.x, spot.y, spot.s);
    if (!enemy.dead) {
      text(ctx, enemy.name.toUpperCase(), spot.x, 518, 20, PALETTE.parchment);
      hpBar(ctx, spot.x - 96, 532, 192, enemy.hp, enemy.maxHp, 23);
      if (enemy.block > 0) {
        ctx.beginPath();
        ctx.arc(spot.x - 118, 543, 24, 0, Math.PI * 2);
        ctx.fillStyle = PALETTE.tideDeep;
        ctx.fill();
        ctx.strokeStyle = "#bff3f5";
        ctx.lineWidth = 3;
        ctx.stroke();
        text(ctx, `⛨${enemy.block}`, spot.x - 118, 544, 17, "#ffffff");
      }
      const chips = [];
      if (enemy.burn) chips.push([`BURN ${enemy.burn}`, PALETTE.ember]);
      if (enemy.vulnerable) chips.push([`VULN ${enemy.vulnerable}`, PALETTE.coral]);
      if (enemy.weak) chips.push([`WEAK ${enemy.weak}`, PALETTE.violet]);
      if (enemy.strength) chips.push([`STR +${enemy.strength}`, PALETTE.gold]);
      statusChips(ctx, chips, spot.x, 562);
    }
    game.ui.enemies.push({ index: i, x: spot.x - 120, y: 196, w: 240, h: 330 });
  });

  // Turn and prompt line.
  text(ctx, `TURN ${c.turn}`, 640, 84, 22, PALETTE.muted);
  if (c.selected >= 0) {
    text(ctx, "Choose a target", 640, 112, 26, PALETTE.gold);
  } else if (game.message) {
    text(ctx, game.message, 640, 112, 19, PALETTE.parchmentDim);
  }

  // Bottom band: piles, energy, hand, end turn.
  ctx.fillStyle = "rgba(6,13,24,0.72)";
  ctx.fillRect(0, 596, W, H - 596);
  ctx.fillStyle = "rgba(242,193,78,0.35)";
  ctx.fillRect(0, 596, W, 2);
  pile(ctx, 30, 618, c.drawPile.length, "DECK", "#1b4a63");
  pile(ctx, W - 134, 618, c.discard.length, "DISCARD", "#4a3350");

  // Energy orb.
  const ex = 212;
  const ey = 688;
  const glow = ctx.createRadialGradient(ex, ey, 6, ex, ey, 76);
  glow.addColorStop(0, "rgba(255,122,60,0.65)");
  glow.addColorStop(1, "rgba(255,122,60,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(ex, ey, 76, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ex, ey, 50, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.ember;
  ctx.fill();
  ctx.strokeStyle = "#ffe3b3";
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, `${c.energy}/${c.maxEnergy}`, ex, ey - 4, 36, "#ffffff");
  text(ctx, "ENERGY", ex, ey + 70, 19, PALETTE.emberHot);

  button(ctx, game, "endTurn", W - 314, 622, 168, 62, "END TURN ▸", "#8c3b2e", 24);
  text(ctx, "E or Space", W - 230, 706, 16, PALETTE.muted);
  text(ctx, `EXHAUSTED ${c.exhausted.length}`, W - 230, 738, 16, PALETTE.muted);

  // The hand, fanned. Hover and selection lift the card clear.
  const hand = c.hand;
  const cardW = 146;
  const cardH = 200;
  const spacing = hand.length > 1 ? Math.min(132, 560 / (hand.length - 1)) : 0;
  const startX = 618 - (spacing * (hand.length - 1)) / 2;
  rr(ctx, 468, 558, 104, 30, 15);
  ctx.fillStyle = "rgba(8,17,32,0.9)";
  ctx.fill();
  ctx.strokeStyle = "rgba(242,193,78,0.7)";
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, "HAND", 520, 574, 17, PALETTE.gold);
  hand.forEach((card, i) => {
    const cx = startX + i * spacing;
    const angle = (i - (hand.length - 1) / 2) * 0.045;
    const baseY = 686 + Math.abs(i - (hand.length - 1) / 2) * 6;
    const hover = game.mouse.x >= cx - cardW / 2 && game.mouse.x <= cx + cardW / 2 &&
      game.mouse.y >= baseY - cardH / 2 && game.mouse.y <= baseY + cardH / 2;
    const selected = c.selected === i;
    const lift = selected ? 58 : hover ? 34 : 0;
    drawCard(ctx, game, card, cx, baseY - lift, cardW, cardH, {
      angle: selected || hover ? 0 : angle,
      selected,
      affordable: canPlay(game, i),
    });
    text(ctx, String(i + 1), cx - cardW / 2 + 12, baseY - lift + cardH / 2 - 14, 17, "rgba(38,49,61,0.75)");
    game.ui.cards.push({ index: i, x: cx - cardW / 2, y: baseY - lift - cardH / 2, w: cardW, h: cardH });
  });
}

function drawFloaters(ctx, game) {
  for (const f of game.floaters) {
    const p = f.t / f.life;
    ctx.globalAlpha = p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3;
    const y = f.y - p * 74;
    const size = f.big ? 44 : 30;
    ctx.font = `bold ${size}px ${FONT.body}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 6;
    ctx.strokeStyle = "rgba(8,17,32,0.85)";
    ctx.strokeText(f.text, f.x, y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, y);
  }
  ctx.globalAlpha = 1;
}

function drawBanner(ctx, game) {
  if (!game.banner) return;
  const b = game.banner;
  const p = b.t / b.life;
  const alpha = p < 0.15 ? p / 0.15 : p > 0.75 ? (1 - p) / 0.25 : 1;
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = "rgba(8,17,32,0.72)";
  ctx.fillRect(0, 300, W, 118);
  ctx.fillStyle = "rgba(242,193,78,0.8)";
  ctx.fillRect(0, 300, W, 3);
  ctx.fillRect(0, 415, W, 3);
  text(ctx, b.text, W / 2, 348, 54, PALETTE.parchment, "center", "bold", FONT.title);
  if (b.sub) text(ctx, b.sub, W / 2, 392, 21, PALETTE.muted);
  ctx.globalAlpha = 1;
}

function drawDeckOverlay(ctx, game) {
  ctx.fillStyle = "rgba(5,10,18,0.88)";
  ctx.fillRect(0, 0, W, H);
  text(ctx, `YOUR DECK · ${game.run.deck.length} CARDS`, W / 2, 64, 36, PALETTE.parchment, "center", "bold", FONT.title);
  text(ctx, "Click anywhere or press D to close", W / 2, 102, 18, PALETTE.muted);
  const counts = new Map();
  for (const card of game.run.deck) {
    const key = card.id + (card.upgraded ? "+" : "");
    counts.set(key, { card, n: (counts.get(key)?.n || 0) + 1 });
  }
  const entries = [...counts.values()].sort((a, b) => cardName(a.card).localeCompare(cardName(b.card)));
  entries.forEach((entry, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 120 + col * 370;
    const y = 150 + row * 62;
    if (y > H - 60) return;
    panel(ctx, x, y, 340, 52, PALETTE.panel);
    const def = CARD_BY_ID[entry.card.id];
    ctx.beginPath();
    ctx.arc(x + 28, y + 26, 17, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.ember;
    ctx.fill();
    text(ctx, String(def.cost), x + 28, y + 27, 19, "#ffffff");
    text(ctx, `${cardName(entry.card)} x${entry.n}`, x + 56, y + 19, 19, PALETTE.parchment, "left");
    text(ctx, cardText(entry.card), x + 56, y + 39, 14, PALETTE.muted, "left", "600");
  });
}
