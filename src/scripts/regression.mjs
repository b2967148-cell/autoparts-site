#!/usr/bin/env node
/*
 * regression.mjs — the checks that run before a publish.
 *
 * The one that matters most: with a vehicle saved in storage, the home page
 * used to throw "ReferenceError: add is not defined" and render an empty body.
 * Every earlier check loaded the home page with an empty basket, which is why it
 * shipped. This script loads the three states that matter:
 *
 *   1. home with no vehicle stored
 *   2. home with a vehicle stored  (the crash state)
 *   3. product page -> click a fit chip -> home, in the same session
 *
 * It also re-measures the motion system per route: elements hidden before any
 * scrolling, and all of them revealed after scrolling.
 *
 * Usage: node src/scripts/regression.mjs http://127.0.0.1:8099
 * Needs puppeteer-core and a Chrome binary: set CHROME_PATH if it is not
 * /usr/bin/google-chrome.
 */
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

/* puppeteer-core is not vendored with the source; point AUTOPARTS_DEPS at a
   node_modules that has it (and set CHROME_PATH if Chrome is elsewhere). */
const deps = resolve(process.env.AUTOPARTS_DEPS || 'node_modules');
const puppeteer = createRequire(resolve(deps, 'noop.js'))('puppeteer-core');

const base = process.argv[2] || 'http://127.0.0.1:8099';
const chrome = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const VEHICLE = { make: 'toyota', model: 'corolla', year: 2022 };
const results = [];
let failed = 0;

function record(name, ok, detail) {
    results.push({ name, ok, detail });
    if (!ok) failed += 1;
}

const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });

let errors = [];
page.on('pageerror', (e) => errors.push(e.message));
/* The deploy folder ships no favicon, so the browser's automatic /favicon.ico
   request 404s. That is a real gap but not a page failure: it is counted
   separately so it cannot mask a script error. */
const ignored = [];
const isIgnorable = (text) => /favicon\.ico/.test(text) || /Failed to load resource.*404/.test(text);
page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const text = 'console: ' + m.text();
    if (isIgnorable(text)) ignored.push(text); else errors.push(text);
});

const settle = (ms = 1200) => new Promise((r) => setTimeout(r, ms));
const bodyText = () => page.evaluate(() => document.body.innerText.trim().length);
const elementCount = () => page.evaluate(() => document.querySelectorAll('.pe-root *').length);

async function loadHome() {
    await page.goto(base + '/?p=/', { waitUntil: 'networkidle2', timeout: 45000 });
    await settle();
}

/* 1. home with nothing stored */
await page.goto(base + '/?p=/', { waitUntil: 'domcontentloaded' });
await page.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch {} });
errors = [];
await loadHome();
{
    const text = await bodyText();
    const els = await elementCount();
    record('home, no vehicle: renders', text > 500 && els > 100 && errors.length === 0,
        { bodyText: text, elements: els, errors: errors.slice(0, 2) });
}

/* 2. home with a vehicle stored — the state that used to crash */
await page.evaluate((v) => localStorage.setItem('autoparts.vehicle.v1', JSON.stringify(v)), VEHICLE);
errors = [];
await loadHome();
{
    const text = await bodyText();
    const els = await elementCount();
    const showsCar = await page.evaluate(() => {
        const s = document.querySelector('.pe-yourcar');
        return s ? s.innerText.slice(0, 60) : null;
    });
    record('home, vehicle stored: renders', text > 500 && els > 100 && errors.length === 0,
        { bodyText: text, elements: els, yourCar: showsCar, errors: errors.slice(0, 2) });
}

/* 3. product page -> fit chip -> home, same session */
errors = [];
await page.goto(base + '/?p=/p/tiel-faramel-amami', { waitUntil: 'networkidle2', timeout: 45000 });
await settle();
await page.evaluate(() => { const c = document.querySelector('.pe-fit-row .pe-chip'); if (c) c.click(); });
await settle(600);
const bannerAfterChip = await page.evaluate(() => (document.querySelector('.pe-fitmine') || {}).innerText || '');
await page.evaluate(() => { window.location.href = window.location.pathname + '?p=/'; });
await settle(2000);
{
    const text = await bodyText();
    const els = await elementCount();
    record('product -> fit chip -> home: renders', text > 500 && els > 100 && errors.length === 0,
        { bodyText: text, elements: els, chipBanner: bannerAfterChip.slice(0, 50), errors: errors.slice(0, 2) });
}

/* 4. motion system per route */
const motion = {};
for (const route of ['/', '/shop', '/c/brakes', '/p/teqm-esaf', '/brands']) {
    await page.goto(base + '/?p=' + route, { waitUntil: 'networkidle2', timeout: 45000 });
    await settle(1000);
    const before = await page.evaluate(() => {
        const els = [...document.querySelectorAll('[data-mv]')];
        return { total: els.length, hidden: els.filter((e) => parseFloat(getComputedStyle(e).opacity) < 1).length };
    });
    const after = await page.evaluate(async () => {
        let sc = null;
        for (const el of [document.scrollingElement, ...document.querySelectorAll('div')]) {
            if (el && el.scrollHeight > el.clientHeight + 20) { sc = el; break; }
        }
        sc = sc || document.scrollingElement;
        for (let y = 0; y <= sc.scrollHeight; y += 400) { sc.scrollTop = y; await new Promise((r) => setTimeout(r, 70)); }
        await new Promise((r) => setTimeout(r, 700));
        const els = [...document.querySelectorAll('[data-mv]')];
        return els.filter((e) => parseFloat(getComputedStyle(e).opacity) < 1).length;
    });
    motion[route] = { tagged: before.total, hiddenBeforeScroll: before.hidden, hiddenAfterScroll: after };
    record('motion ' + route + ': all revealed after scroll', after === 0, motion[route]);
}

await browser.close();

console.log(JSON.stringify({ results, motion, ignoredConsole: [...new Set(ignored)], failed }, null, 1));
process.exit(failed === 0 ? 0 : 1);
