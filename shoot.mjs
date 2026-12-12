// Capture The Drowned Index scenes in headless Chrome over the DevTools
// protocol. Node has a global WebSocket, so this needs no dependencies.
// Reads shots.json, serves game/ on a spare port, opens each staged scene,
// waits for window.__shotReady, refuses blank frames and page errors, and
// writes screenshots at 1280 by 800 as JPEG.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const CHROME = process.env.CHROME_PATH || '/opt/meta-chromium/chrome';
const SERVE_PORT = 8129;
const DEBUG_PORT = 9229;
const ORIGIN = `http://127.0.0.1:${SERVE_PORT}`;
const PAGE = `${ORIGIN}/index.html`;
const POLICY_FILE = '/tmp/drowned-webgl-policy.txt';
const POLICY = 'hatch-webgl-all-origins-v1\n';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor(url, tries = 80) {
  for (let i = 0; i < tries; i++) {
    try {
      const response = await fetch(url);
      if (response.ok) return response;
    } catch { /* not up yet */ }
    await sleep(100);
  }
  throw new Error(`timed out waiting for ${url}`);
}

class CDP {
  constructor(url) {
    this.url = url;
    this.nextId = 1;
    this.pending = new Map();
    this.events = [];
  }
  async connect() {
    this.socket = new WebSocket(this.url);
    await new Promise((resolve, reject) => {
      this.socket.addEventListener('open', resolve, { once: true });
      this.socket.addEventListener('error', () => reject(new Error('CDP socket failed')), { once: true });
    });
    this.socket.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (message.id !== undefined) {
        const waiter = this.pending.get(message.id);
        if (!waiter) return;
        this.pending.delete(message.id);
        if (message.error) waiter.reject(new Error(message.error.message));
        else waiter.resolve(message.result);
      } else {
        this.events.push(message);
      }
    });
  }
  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }
  close() { this.socket?.close(); }
}

function collectErrors(events) {
  const out = [];
  for (const event of events) {
    if (event.method === 'Runtime.exceptionThrown') {
      const d = event.params.exceptionDetails;
      out.push(d.exception?.description || d.text || 'uncaught exception');
    } else if (event.method === 'Log.entryAdded' && event.params.entry.level === 'error') {
      out.push(event.params.entry.text);
    } else if (event.method === 'Runtime.consoleAPICalled' && event.params.type === 'error') {
      out.push(event.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
    }
  }
  return out;
}

async function evaluate(client, expression) {
  const result = await client.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  }
  return result.result.value;
}

async function inspectImage(client, base64) {
  return evaluate(client, `new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width; canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let sum = 0, sumSq = 0, n = 0;
      const colors = new Set();
      for (let i = 0; i < data.length; i += 4 * 29) {
        const v = (data[i] + data[i + 1] + data[i + 2]) / 3;
        sum += v; sumSq += v * v; n++;
        if (colors.size < 6000) colors.add((data[i] >> 4) + ',' + (data[i + 1] >> 4) + ',' + (data[i + 2] >> 4));
      }
      const mean = sum / n;
      resolve({ width: img.width, height: img.height, mean, variance: sumSq / n - mean * mean, colors: colors.size });
    };
    img.onerror = () => resolve({ error: 'image did not decode' });
    img.src = 'data:image/jpeg;base64,${base64}';
  })`);
}

const shots = JSON.parse(await readFile(join(here, 'shots.json'), 'utf8'));
await mkdir(join(here, 'screenshots'), { recursive: true });
const server = spawn(process.execPath, [join(here, 'serve.ts'), '--port', String(SERVE_PORT)], {
  cwd: here, stdio: ['ignore', 'pipe', 'pipe'],
});
server.stdout.on('data', (chunk) => process.stdout.write(String(chunk)));
server.stderr.on('data', (chunk) => process.stderr.write(String(chunk)));
await writeFile(POLICY_FILE, POLICY);
const policySha = createHash('sha256').update(POLICY).digest('hex');
const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
  '--no-default-browser-check', '--hide-scrollbars', '--mute-audio',
  '--allow-file-access-from-files',
  '--disable-features=LocalNetworkAccessChecks,LocalNetworkAccessChecksWarn,LocalNetworkAccessForNavigations,LocalNetworkAccessForSubframeNavigations,LocalNetworkAccessForWorkers,PrivateNetworkAccessSendPreflights',
  `--ip-address-space-overrides=127.0.0.1:${SERVE_PORT}=public`,
  '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
  `--hatch-webgl-allowed-domains-file=${POLICY_FILE}`,
  `--hatch-webgl-allowed-domains-sha256=${policySha}`,
  `--remote-debugging-port=${DEBUG_PORT}`,
  `--user-data-dir=/tmp/drowned-chrome-${process.pid}`,
  '--window-size=1280,800', PAGE,
], { stdio: ['ignore', 'ignore', 'pipe'] });
chrome.stderr.on('data', (chunk) => process.stderr.write(String(chunk)));

let failed = false;
try {
  await waitFor(`http://127.0.0.1:${DEBUG_PORT}/json/version`);
  await waitFor(`${ORIGIN}/index.html`);
  const listed = await (await waitFor(`http://127.0.0.1:${DEBUG_PORT}/json/list`)).json();
  const target = listed.find((t) => t.type === 'page' && t.url.startsWith(ORIGIN));
  if (!target) throw new Error('the game tab did not open');
  const client = new CDP(target.webSocketDebuggerUrl);
  await client.connect();
  await client.send('Page.enable');
  await client.send('Runtime.enable');
  await client.send('Log.enable');
  await client.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  for (const shot of shots) {
    client.events.length = 0;
    const loaded = new Promise((resolve) => {
      const timer = setInterval(() => {
        if (client.events.some((e) => e.method === 'Page.loadEventFired')) { clearInterval(timer); resolve(); }
      }, 50);
      setTimeout(() => { clearInterval(timer); resolve(); }, 20000);
    });
    await client.send('Page.navigate', { url: `${PAGE}${shot.query}` });
    await loaded;
    let ready = false;
    for (let i = 0; i < 300; i++) {
      ready = await evaluate(client, 'window.__shotReady === true');
      if (ready) break;
      await sleep(100);
    }
    if (!ready) throw new Error(`${shot.name}: scene never became ready ${collectErrors(client.events).join(' | ')}`);
    await sleep(400);
    const capture = await client.send('Page.captureScreenshot', { format: 'jpeg', quality: shot.quality || 85, captureBeyondViewport: false });
    const bytes = Buffer.from(capture.data, 'base64');
    const stats = await inspectImage(client, capture.data);
    const errors = collectErrors(client.events);
    const problems = [];
    if (errors.length) problems.push(`page errors: ${errors.join(' | ')}`);
    if (bytes.length > 262144) problems.push(`image is ${bytes.length} bytes, over the 256 KiB cap`);
    if (stats.error) problems.push(stats.error);
    else {
      if (stats.width !== 1280 || stats.height !== 800) problems.push(`unexpected size ${stats.width}x${stats.height}`);
      if (stats.mean < 8 || stats.mean > 246) problems.push(`nearly uniform mean ${stats.mean.toFixed(1)}`);
      if (stats.variance < 90) problems.push(`no detail variance ${stats.variance.toFixed(1)}`);
      if (stats.colors < 12) problems.push(`only ${stats.colors} colours`);
    }
    if (problems.length) {
      failed = true;
      console.error(`FAIL ${shot.name}: ${problems.join('; ')}`);
    } else {
      await writeFile(join(here, 'screenshots', shot.name), bytes);
      console.log(`ok ${shot.name} ${bytes.length} bytes ${stats.width}x${stats.height} mean ${stats.mean.toFixed(1)} variance ${stats.variance.toFixed(1)} colours ${stats.colors}`);
    }
  }
  client.close();
} catch (error) {
  failed = true;
  console.error('screenshot run failed:', error.message);
} finally {
  chrome.kill('SIGTERM');
  server.kill('SIGTERM');
}
process.exit(failed ? 1 : 0);
