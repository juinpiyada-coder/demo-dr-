import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/Admin/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright');

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});
const page = await browser.newPage();
const errs = [];
page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
page.on('pageerror', (e) => errs.push('PAGEERROR: ' + e.message));
await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
console.log('TITLE:', await page.title());
console.log('H1:', await page.locator('h1').first().textContent());
console.log('H2:', await page.locator('h2').first().textContent());
console.log('SVGs:', await page.locator('svg.recharts-surface').count());
console.log('ERRS:', errs);
await browser.close();
