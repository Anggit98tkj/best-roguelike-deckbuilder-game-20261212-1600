// Mouse and keyboard input. Click a card to lift it, click an enemy to
// strike it; untargeted cards play on the click. Keys 1 to 9 pick cards,
// E or Space ends the turn, D shows the deck, M mutes, R restarts a run.

import { W, H } from "./config.js";
import { CARD_BY_ID } from "./cards.js";
import { canPlay, endTurn, playCard, usePotion } from "./combat.js";

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function bindInput(canvas, game, sound, onRestart) {
  function toGame(event) {
    const box = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - box.left) * (W / box.width),
      y: (event.clientY - box.top) * (H / box.height),
    };
  }

  canvas.addEventListener("mousemove", (event) => {
    game.mouse = toGame(event);
  });

  canvas.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    if (game.combat) game.combat.selected = -1;
  });

  canvas.addEventListener("click", (event) => {
    sound.ensure();
    const { x, y } = toGame(event);
    game.mouse = { x, y };
    handleClick(game, x, y, onRestart);
  });

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (key === "m") {
      game.message = sound.toggleMute() ? "Sound off." : "Sound on.";
      return;
    }
    if (key === "d") {
      game.showDeck = !game.showDeck;
      return;
    }
    if (game.showDeck) {
      game.showDeck = false;
      return;
    }
    if (key === "r" && (game.screen === "victory" || game.screen === "defeat" || game.screen === "title")) {
      onRestart();
      return;
    }
    if (key === "enter" || key === " ") {
      if (game.screen === "title") { game.startClimb(); return; }
      if (game.screen === "victory" || game.screen === "defeat") { onRestart(); return; }
    }
    if (game.screen !== "combat" || !game.combat) return;
    if (key === "e" || key === " ") {
      event.preventDefault();
      endTurn(game);
      return;
    }
    if (key === "escape") {
      game.combat.selected = -1;
      return;
    }
    const num = Number(key);
    if (Number.isInteger(num) && num >= 1 && num <= 9) {
      pickCard(game, num - 1);
    }
  });
}

export function pickCard(game, index) {
  const c = game.combat;
  if (!c || c.phase !== "player" || !c.hand[index]) return;
  if (!canPlay(game, index)) {
    game.sound?.play("deny");
    game.message = "Not enough ENERGY for that card.";
    return;
  }
  const def = CARD_BY_ID[c.hand[index].id];
  if (def.target === "enemy") {
    const living = c.enemies.map((e, i) => (e.dead ? -1 : i)).filter((i) => i >= 0);
    if (living.length === 1) playCard(game, index, living[0]);
    else {
      c.selected = c.selected === index ? -1 : index;
      game.sound?.play("card");
    }
  } else {
    playCard(game, index);
  }
}

export function handleClick(game, x, y, onRestart) {
  if (game.showDeck) {
    game.showDeck = false;
    return;
  }
  const ui = game.ui;
  for (const button of ui.buttons) {
    if (inside(button, x, y)) {
      pressButton(game, button.id, onRestart);
      return;
    }
  }
  if (game.screen === "map") {
    for (const spot of ui.nodes) {
      if (inside(spot, x, y)) {
        game.chooseNode(spot.node);
        return;
      }
    }
  }
  if (game.screen === "combat" && game.combat) {
    const c = game.combat;
    for (const spot of ui.enemies) {
      if (inside(spot, x, y) && c.selected >= 0) {
        playCard(game, c.selected, spot.index);
        return;
      }
    }
    // Topmost card first, since the fan overlaps.
    for (let i = ui.cards.length - 1; i >= 0; i--) {
      if (inside(ui.cards[i], x, y)) {
        pickCard(game, ui.cards[i].index);
        return;
      }
    }
    for (const spot of ui.picks) {
      if (inside(spot, x, y) && spot.kind === "potion") {
        usePotion(game, spot.index);
        return;
      }
    }
    c.selected = -1;
    return;
  }
  for (const spot of ui.picks) {
    if (!inside(spot, x, y)) continue;
    if (spot.kind === "reward") game.chooseReward(spot.index);
    else if (spot.kind === "upgrade") game.restUpgrade(spot.index);
    else if (spot.kind === "shopCard") game.shopBuyCard(spot.index);
    else if (spot.kind === "remove") game.shopRemove(spot.index);
    else if (spot.kind === "event") game.eventChoice(spot.index);
    return;
  }
}

function pressButton(game, id, onRestart) {
  if (id === "start") game.startClimb();
  else if (id === "restart") onRestart();
  else if (id === "endTurn") endTurn(game);
  else if (id === "skipReward") game.skipReward();
  else if (id === "restHeal") game.restHeal();
  else if (id === "restUpgrade") { game.restMode = "upgrade"; game.sound?.play("card"); }
  else if (id === "shopRelic") game.shopBuyRelic();
  else if (id === "shopPotion") game.shopBuyPotion();
  else if (id === "shopRemove") { game.removeMode = true; game.sound?.play("card"); }
  else if (id === "leave") game.leaveToMap();
  else if (id === "treasure") game.takeTreasure();
  else if (id === "deck") game.showDeck = true;
}
