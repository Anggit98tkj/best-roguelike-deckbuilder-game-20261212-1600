// Entry point. Builds the game, binds input, runs the frame loop, and
// stages a deterministic scene when the page is opened with ?shot=.

import { Sound } from "./audio.js";
import { bindInput } from "./input.js";
import { seedFromUrl } from "./random.js";
import { draw } from "./render.js";
import { Game } from "./run.js";
import { stageShot } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const sound = new Sound();
const game = new Game(seedFromUrl(), sound);
const params = new URLSearchParams(location.search);
const shot = params.get("shot");
if (shot) stageShot(game, shot);

bindInput(canvas, game, sound, () => {
  game.newRun(Math.floor(Math.random() * 900000) + 100000);
  game.startClimb();
});

let last = performance.now();
let frames = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) game.update(dt);
  else game.time = 2.4;
  draw(ctx, game);
  frames++;
  if (shot && frames >= 12) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
