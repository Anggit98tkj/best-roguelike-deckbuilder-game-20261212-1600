// Every screen outside combat: the title, the branching MAP of rooms
// with the boss at the top, the card reward choice, rest, shop, omens,
// the vault, and the victory and defeat summaries that end a run.

import { FONT, NODE_KINDS, PALETTE, W } from "./config.js";
import { RELIC_BY_ID, POTION_BY_ID } from "./relics.js";
import { button, drawCard, panel, rr, text, wrapText } from "./paint.js";

export function drawScreen(ctx, game) {
  switch (game.screen) {
    case "title": return drawTitle(ctx, game);
    case "map": return drawMap(ctx, game);
    case "reward": return drawReward(ctx, game);
    case "rest": return drawRest(ctx, game);
    case "shop": return drawShop(ctx, game);
    case "event": return drawEvent(ctx, game);
    case "treasure": return drawTreasure(ctx, game);
    case "victory": return drawEnd(ctx, game, true);
    case "defeat": return drawEnd(ctx, game, false);
  }
}

function heading(ctx, title, sub, y = 104) {
  text(ctx, title, W / 2, y, 52, PALETTE.parchment, "center", "bold", FONT.title);
  if (sub) text(ctx, sub, W / 2, y + 42, 21, PALETTE.muted);
}

function drawTitle(ctx, game) {
  text(ctx, "THE DROWNED INDEX", W / 2, 150, 84, PALETTE.parchment, "center", "bold", FONT.title);
  text(ctx, "A roguelike deckbuilder in a flooded spire of books", W / 2, 208, 27, PALETTE.tide);
  wrapText(ctx,
    "You are the tide archivist. Climb nine floors of drowned rooms, build a deck " +
    "of salt, ember and ink, read every enemy INTENT before it lands, and close " +
    "the book on THE INDEXER at the top. Death ends the run. The tide reshuffles.",
    W / 2, 258, 880, 21, PALETTE.bone, 29);
  const demo = [
    { id: "ember_index", upgraded: false },
    { id: "floodgate", upgraded: true },
    { id: "barnacle_guard", upgraded: false },
  ];
  demo.forEach((card, i) => {
    drawCard(ctx, game, card, 470 + i * 170, 468, 154, 216, {
      angle: (i - 1) * 0.09, cost: [1, 2, 1][i],
    });
  });
  button(ctx, game, "start", W / 2 - 150, 622, 300, 66, "START THE CLIMB", "#8c3b2e", 26);
  text(ctx, "Click cards and rooms · Keys 1 to 9 play cards · E ends turn · D deck · M sound",
    W / 2, 724, 18, PALETTE.muted);
  text(ctx, `Seed ${game.seed} · every run differs by the draw`, W / 2, 754, 16, PALETTE.muted);
}

function nodePos(node) {
  return { x: 322 + node.x * 636, y: node.type === "boss" ? 176 : 704 - node.row * 64 };
}

function drawMap(ctx, game) {
  text(ctx, "MAP OF THE FLOODED SPIRE", W / 2, 90, 44, PALETTE.parchment, "center", "bold", FONT.title);
  text(ctx, "Choose a glowing room. Every road ends at the boss.", W / 2, 124, 19, PALETTE.muted);
  const available = game.availableNodes();
  // Roads first, walked roads in gold.
  for (const row of game.map.rows) {
    for (const node of row) {
      const from = nodePos(node);
      for (const childId of node.children) {
        const child = game.map.byId[childId];
        const to = nodePos(child);
        const walked = node.visited && child.visited;
        const open = available.includes(child) && (!game.currentNode || node === game.currentNode);
        ctx.strokeStyle = walked ? PALETTE.gold : open ? "rgba(127,201,107,0.85)" : "rgba(157,179,200,0.30)";
        ctx.lineWidth = walked || open ? 4 : 2.5;
        ctx.setLineDash(open ? [8, 7] : []);
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }
  for (const row of game.map.rows) {
    for (const node of row) {
      const { x, y } = nodePos(node);
      const kind = NODE_KINDS[node.type];
      const isOpen = available.includes(node);
      const r = node.type === "boss" ? 40 : 26;
      if (isOpen) {
        const pulse = 1 + Math.sin(game.time * 4) * 0.10;
        ctx.beginPath();
        ctx.arc(x, y, r * 1.35 * pulse, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(127,201,107,0.9)";
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = node.visited ? kind.color : isOpen ? "#22405e" : "#16293f";
      ctx.fill();
      ctx.strokeStyle = isOpen ? "#b7e6a3" : kind.color;
      ctx.lineWidth = isOpen ? 4 : 2.5;
      ctx.stroke();
      text(ctx, node.visited && node.type !== "boss" ? "✓" : kind.glyph, x, y + 1,
        node.type === "boss" ? 36 : 24, node.visited ? "#10233a" : kind.color);
      text(ctx, kind.label, x, y + r + 13, node.type === "boss" ? 18 : 13,
        isOpen ? "#b7e6a3" : PALETTE.muted);
      if (isOpen) game.ui.nodes.push({ node, x: x - r - 8, y: y - r - 8, w: (r + 8) * 2, h: (r + 8) * 2 });
    }
  }
  if (game.currentNode) {
    const { x, y } = nodePos(game.currentNode);
    text(ctx, "◂ YOU ARE HERE", x + 44, y, 15, PALETTE.gold, "left");
  }
  // Legend and run summary.
  panel(ctx, 1012, 170, 238, 372);
  text(ctx, "ROOMS", 1131, 200, 21, PALETTE.parchment);
  Object.values(NODE_KINDS).forEach((kind, i) => {
    const y = 240 + i * 42;
    ctx.beginPath();
    ctx.arc(1046, y, 16, 0, Math.PI * 2);
    ctx.fillStyle = "#16293f";
    ctx.fill();
    ctx.strokeStyle = kind.color;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    text(ctx, kind.glyph, 1046, y + 1, 17, kind.color);
    text(ctx, kind.label, 1074, y, 17, PALETTE.bone, "left");
  });
  panel(ctx, 30, 170, 238, 372);
  text(ctx, "YOUR RUN", 149, 200, 21, PALETTE.parchment);
  const run = game.run;
  const lines = [
    `Deck: ${run.deck.length} cards`,
    `Relics: ${run.relics.length}`,
    `Potions: ${run.potions.length} / 3`,
    `Rooms cleared: ${run.rooms}`,
    `Enemies slain: ${run.kills}`,
  ];
  lines.forEach((line, i) => text(ctx, line, 54, 240 + i * 34, 18, PALETTE.bone, "left", "600"));
  text(ctx, "RELICS HELD", 149, 428, 16, PALETTE.muted);
  if (!run.relics.length) text(ctx, "none yet, elites drop them", 149, 458, 15, PALETTE.muted);
  run.relics.slice(0, 4).forEach((id, i) => {
    const relic = RELIC_BY_ID[id];
    text(ctx, `${relic.glyph} ${relic.name}`, 54, 456 + i * 30, 17, relic.color, "left", "600");
  });
  if (game.message) text(ctx, game.message, W / 2, 762, 19, PALETTE.parchmentDim);
}

function relicShelf(ctx, game, y) {
  const run = game.run;
  panel(ctx, 240, y, 800, 74);
  text(ctx, "RELICS", 272, y + 37, 17, PALETTE.muted, "left");
  if (!run.relics.length) text(ctx, "none yet", 420, y + 37, 17, PALETTE.muted, "left");
  run.relics.slice(0, 5).forEach((id, i) => {
    const relic = RELIC_BY_ID[id];
    const x = 380 + i * 132;
    ctx.beginPath();
    ctx.arc(x, y + 30, 19, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.panelSoft;
    ctx.fill();
    ctx.strokeStyle = relic.color;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    text(ctx, relic.glyph, x, y + 31, 20, relic.color);
    text(ctx, relic.name, x, y + 60, 13, PALETTE.bone);
  });
}

function drawReward(ctx, game) {
  const reward = game.reward;
  heading(ctx, "VICTORY SPOILS", "Choose one card for your deck, or skip and stay lean.", 100);
  const spoils = [`◈ +${reward.gold} gold`];
  if (reward.relic) spoils.push(`${RELIC_BY_ID[reward.relic].glyph} ${RELIC_BY_ID[reward.relic].name}`);
  if (reward.potion) spoils.push(`${POTION_BY_ID[reward.potion].glyph} ${POTION_BY_ID[reward.potion].name}`);
  text(ctx, spoils.join("    "), W / 2, 172, 24, PALETTE.gold);
  const cards = reward.cards;
  const spacing = 238;
  const startX = W / 2 - (spacing * (cards.length - 1)) / 2;
  cards.forEach((card, i) => {
    const cx = startX + i * spacing;
    const hover = game.mouse.x >= cx - 98 && game.mouse.x <= cx + 98 &&
      game.mouse.y >= 222 && game.mouse.y <= 500;
    drawCard(ctx, game, card, cx, hover ? 348 : 362, 196, 274, { selected: hover });
    game.ui.picks.push({ kind: "reward", index: i, x: cx - 98, y: 222, w: 196, h: 280 });
  });
  button(ctx, game, "skipReward", W / 2 - 110, 528, 220, 56, "SKIP CARD", "#4a3350", 22);
  relicShelf(ctx, game, 622);
  text(ctx, `Deck grows to ${game.run.deck.length + 1} cards if you take one`, W / 2, 742, 17, PALETTE.muted);
}

function deckGrid(ctx, game, kind, top = 210) {
  const deck = game.run.deck;
  const perRow = 7;
  const cardW = 138;
  const cardH = 194;
  const startX = W / 2 - ((perRow - 1) * 158) / 2;
  deck.forEach((card, i) => {
    const cx = startX + (i % perRow) * 158;
    const cy = top + Math.floor(i / perRow) * 214 + cardH / 2;
    if (cy > 740) return;
    const dim = kind === "upgrade" && card.upgraded;
    drawCard(ctx, game, card, cx, cy, cardW, cardH, { affordable: !dim });
    if (!dim) {
      game.ui.picks.push({ kind, index: i, x: cx - cardW / 2, y: cy - cardH / 2, w: cardW, h: cardH });
    }
  });
}

function drawRest(ctx, game) {
  if (game.restMode === "upgrade") {
    heading(ctx, "REWRITE A CARD", "Pick one card to upgrade for the rest of the run.", 100);
    deckGrid(ctx, game, "upgrade", 176);
    return;
  }
  heading(ctx, "A DRY LANDING", "The lantern is lit. The tide waits outside.", 130);
  text(ctx, "☾", W / 2, 300, 120, PALETTE.moss);
  const heal = Math.round(game.run.maxHp * 0.3);
  button(ctx, game, "restHeal", W / 2 - 330, 440, 300, 72, `REST · HEAL ${heal} HP`, "#2e6b3e", 24);
  button(ctx, game, "restUpgrade", W / 2 + 30, 440, 300, 72, "REWRITE A CARD", PALETTE.power, 24);
  text(ctx, "Resting heals thirty percent of max HP. Rewriting upgrades one card forever.",
    W / 2, 566, 19, PALETTE.muted);
  relicShelf(ctx, game, 622);
}

function drawShop(ctx, game) {
  const shop = game.shop;
  if (game.removeMode) {
    heading(ctx, "TEAR OUT A PAGE", `Pick a card to remove forever. Cost ${shop.removePrice} gold.`, 100);
    deckGrid(ctx, game, "remove", 176);
    return;
  }
  heading(ctx, "THE DROWNED MARKET", "Cards, a relic, a potion, and a sharp pair of scissors.", 96);
  shop.cards.forEach((item, i) => {
    const cx = 330 + i * 240;
    drawCard(ctx, game, item.card, cx, 330, 190, 266, { affordable: !item.sold });
    if (item.sold) text(ctx, "SOLD", cx, 330, 40, PALETTE.coral);
    else {
      rr(ctx, cx - 62, 478, 124, 42, 10);
      ctx.fillStyle = game.run.gold >= item.price ? "#8a6a1a" : "#4a4a4a";
      ctx.fill();
      text(ctx, `◈ ${item.price} GOLD`, cx, 500, 20, "#ffffff");
      game.ui.picks.push({ kind: "shopCard", index: i, x: cx - 95, y: 196, w: 190, h: 330 });
    }
  });
  const sideX = 1010;
  panel(ctx, sideX, 196, 230, 330);
  if (shop.relic) {
    const relic = RELIC_BY_ID[shop.relic];
    text(ctx, relic.glyph, sideX + 115, 244, 46, relic.color);
    text(ctx, relic.name, sideX + 115, 288, 20, PALETTE.parchment);
    wrapText(ctx, relic.text, sideX + 115, 318, 200, 15, PALETTE.muted, 20);
    if (!shop.relicSold) button(ctx, game, "shopRelic", sideX + 25, 356, 180, 48, `BUY ◈ ${shop.relicPrice}`, "#8a6a1a", 20);
    else text(ctx, "SOLD", sideX + 115, 380, 22, PALETTE.coral);
  }
  const potion = POTION_BY_ID[shop.potion];
  text(ctx, `${potion.glyph} ${potion.name}`, sideX + 115, 438, 18, potion.color);
  if (!shop.potionSold) button(ctx, game, "shopPotion", sideX + 25, 462, 180, 48, `BUY ◈ ${shop.potionPrice}`, "#4a3350", 20);
  else text(ctx, "SOLD", sideX + 115, 486, 20, PALETTE.coral);
  button(ctx, game, "shopRemove", 330 - 150, 566, 300, 58, `REMOVE A CARD ◈ ${shop.removePrice}`, "#5a2436", 21);
  button(ctx, game, "leave", 570 + 40, 566, 260, 58, "LEAVE SHOP", PALETTE.tideDeep, 22);
  if (game.message) text(ctx, game.message, W / 2, 690, 18, PALETTE.parchmentDim);
}

function drawEvent(ctx, game) {
  const event = game.event;
  heading(ctx, "OMENS", "", 104);
  panel(ctx, 290, 150, 700, 470);
  text(ctx, event.title, W / 2, 214, 36, PALETTE.parchment, "center", "bold", FONT.title);
  wrapText(ctx, event.text, W / 2, 268, 600, 21, PALETTE.bone, 29);
  text(ctx, "?", W / 2, 356, 84, PALETTE.violet);
  event.choices.forEach((choice, i) => {
    const x = 350 + i * 310;
    const y = 446;
    const hover = game.mouse.x >= x && game.mouse.x <= x + 280 && game.mouse.y >= y && game.mouse.y <= y + 118;
    rr(ctx, x, y, 280, 118, 14);
    ctx.fillStyle = hover ? PALETTE.panelSoft : PALETTE.panel;
    ctx.fill();
    ctx.strokeStyle = hover ? PALETTE.gold : "rgba(243,229,195,0.4)";
    ctx.lineWidth = hover ? 3.5 : 2;
    ctx.stroke();
    wrapText(ctx, choice.label, x + 140, y + 34, 250, 22, PALETTE.parchment, 27);
    wrapText(ctx, choice.sub, x + 140, y + 82, 250, 17, PALETTE.muted, 22);
    game.ui.picks.push({ kind: "event", index: i, x, y, w: 280, h: 118 });
  });
}

function drawTreasure(ctx, game) {
  const treasure = game.treasure;
  heading(ctx, "THE VAULT", "A brass chest, dry inside, exactly as promised.", 120);
  text(ctx, "✦", W / 2, 290, 110, PALETTE.tide);
  if (treasure.relic) {
    const relic = RELIC_BY_ID[treasure.relic];
    text(ctx, `${relic.glyph} ${relic.name}`, W / 2, 400, 38, relic.color);
    text(ctx, relic.text, W / 2, 444, 22, PALETTE.bone);
  }
  text(ctx, `◈ +${treasure.gold} gold`, W / 2, 492, 28, PALETTE.gold);
  button(ctx, game, "treasure", W / 2 - 140, 548, 280, 64, "TAKE IT ALL", "#8a6a1a", 25);
  relicShelf(ctx, game, 656);
}

function drawEnd(ctx, game, won) {
  const run = game.run;
  text(ctx, won ? "THE INDEX IS CLOSED" : "THE TIDE TAKES THE PAGE", W / 2, 150, 62,
    won ? PALETTE.gold : PALETTE.coral, "center", "bold", FONT.title);
  text(ctx, won
    ? "You climbed the flooded spire and shelved the last monster."
    : "The run ends here. The deck you built tells the story.",
    W / 2, 206, 23, PALETTE.bone);
  text(ctx, won ? "♜" : "≋", W / 2, 316, 110, won ? PALETTE.gold : PALETTE.tide);
  panel(ctx, 390, 410, 500, 196);
  const stats = [
    ["Floors climbed", `${Math.max(0, run.floor)} / 9`],
    ["Rooms cleared", String(run.rooms)],
    ["Enemies slain", String(run.kills)],
    ["Cards played", String(run.cardsPlayed)],
    ["Final deck", `${run.deck.length} cards`],
    ["Relics held", String(run.relics.length)],
  ];
  stats.forEach(([label, value], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 440 + col * 250;
    const y = 452 + row * 56;
    text(ctx, label, x, y - 12, 15, PALETTE.muted, "left");
    text(ctx, value, x, y + 14, 25, PALETTE.parchment, "left");
  });
  button(ctx, game, "restart", W / 2 - 150, 648, 300, 64, "NEW RUN, NEW SEED", "#8c3b2e", 24);
  text(ctx, `Seed ${game.seed}`, W / 2, 744, 16, PALETTE.muted);
}
