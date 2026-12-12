// Seeded random source. One seed builds one whole run: the map, every
// shuffle, every card reward and every enemy intent, so a run can be
// replayed and the screenshots can be staged from a fixed seed.

export class Rng {
  constructor(seed) {
    this.state = (seed >>> 0) || 1;
  }
  next() {
    // mulberry32
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(lo, hi) {
    return lo + Math.floor(this.next() * (hi - lo + 1));
  }
  pick(list) {
    return list[Math.floor(this.next() * list.length)];
  }
  chance(p) {
    return this.next() < p;
  }
  shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  sample(list, n) {
    return this.shuffle(list).slice(0, n);
  }
}

export function seedFromUrl() {
  const params = new URLSearchParams(location.search);
  const raw = Number(params.get("seed"));
  if (Number.isInteger(raw) && raw > 0) return raw;
  return Math.floor(Math.random() * 900000) + 100000;
}
