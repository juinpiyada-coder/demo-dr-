import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/Admin/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright');
const BASE = 'http://localhost:5173';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
page.setDefaultTimeout(6000);
const t0 = Date.now();
const stamp = () => ((Date.now() - t0) / 1000).toFixed(2);
page.on('request', (r) => { if (/favicon/.test(r.url())) console.log(stamp(), 'REQ', r.url()); });
page.on('response', (r) => { if (/favicon/.test(r.url())) console.log(stamp(), 'RES', r.status()); });
page.on('requestfailed', (r) => console.log(stamp(), 'FAIL', r.url(), r.failure()?.errorText));

// favicon probe: resetData pattern
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(120);
console.log(stamp(), '--- after resetData, goto /');
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
await page.waitForTimeout(120);
console.log(stamp(), '--- after gotoRoute');
await page.waitForTimeout(600);

// NAV-007 probe
await page.goto(BASE + '/patients', { waitUntil: 'networkidle' });
await page.waitForTimeout(120);
await page.getByRole('button', { name: 'Register Patient', exact: true }).first().click();
let m = page.locator('form').first();
await m.waitFor();
const fill = async (m, fields) => { for (const [name, val] of Object.entries(fields)) { const loc = m.locator(`[name="${name}"]`); const tag = await loc.evaluate((el) => el.tagName); if (tag === 'SELECT') await loc.selectOption(val && typeof val === 'object' ? val : String(val)); else await loc.fill(String(val)); } };
await fill(m, { name: 'Reset Check', email: 'reset.check@example.com', phone: '9876511111', dob: '1990-01-01', gender: 'Male', bloodGroup: 'A+', emergencyContact: '9876522222', pinCode: '700001', address: '1 Reset Street, Kolkata' });
await m.locator('button[type=submit]').click();
await page.waitForTimeout(800);
console.log('NAV-007 forms:', await page.locator('form').count(), 'alerts:', await page.locator('[role=alert]').allTextContents(), 'toast:', await page.locator('div.fixed.bottom-5.right-5').allTextContents());
console.log('NAV-007 rows:', JSON.stringify(await page.locator('tbody tr').allTextContents()));
console.log('NAV-007 rowByText count:', await page.locator('tbody tr', { hasText: 'Reset Check' }).count());

// TECH-008 probe: tab sequence after fresh load
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
const readFocus = () => page.evaluate(() => {
  const a = document.activeElement;
  const f = (a && a.closest && a.closest('a,button,input,select,textarea')) || a;
  return { rawTag: a ? a.tagName : '', rawClass: a ? String(a.getAttribute('class') || '').slice(0, 40) : '', tag: f ? f.tagName : '', text: ((f && (f.innerText || f.getAttribute('aria-label') || f.textContent)) || '').replace(/\s+/g, ' ').trim().slice(0, 40) };
});
const seq = [];
for (let i = 0; i < 8; i++) { await page.keyboard.press('Tab'); seq.push(await readFocus()); }
console.log('TAB SEQ (fresh load):', JSON.stringify(seq, null, 0));

// UX-006 contrast probe with canvas-resolved colors
await page.goto(BASE + '/patients', { waitUntil: 'networkidle' });
await page.getByRole('button', { name: 'Register Patient', exact: true }).first().click();
m = page.locator('form').first(); await m.waitFor();
await m.locator('button[type=submit]').click();
await page.waitForTimeout(200);
const s = await page.evaluate(() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  const rgba = (css) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = '#000000'; ctx.fillStyle = css; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const effBg = (el) => {
    const layers = [];
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const c = rgba(getComputedStyle(n).backgroundColor);
      if (c[3] > 0) { layers.push(c); if (c[3] >= 1) break; }
    }
    let out = [255, 255, 255];
    for (let i = layers.length - 1; i >= 0; i--) { const [r, g, b, a] = layers[i]; out = [r * a + out[0] * (1 - a), g * a + out[1] * (1 - a), b * a + out[2] * (1 - a)]; }
    return out;
  };
  const f = (el) => ({ color: rgba(getComputedStyle(el).color), bg: effBg(el), rawColor: getComputedStyle(el).color, rawBg: getComputedStyle(el).backgroundColor });
  const main = document.querySelector('main');
  return {
    body: f(main.querySelector('h3')), subtitle: f(main.querySelector('h2 + p')), error: f(document.querySelector('form [role=alert]')),
    activeNav: f(document.querySelector('aside nav a.bg-sky-50')), inactiveNav: f(document.querySelector('aside nav a:not(.bg-sky-50)')),
    primaryButton: f(document.querySelector('form button[type=submit]')), cancelButton: f([...document.querySelectorAll('form button')].find((b) => b.textContent.trim() === 'Cancel')),
  };
});
const lum = (rgb) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]); };
const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
for (const [k, v] of Object.entries(s)) console.log('CONTRAST', k, ratio(v.color, v.bg).toFixed(2), 'fg', v.color.map((x) => Math.round(x)), 'bg', v.bg.map((x) => Math.round(x)), '| raw fg', v.rawColor, '| raw bg', v.rawBg);
await browser.close();
