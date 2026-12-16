#!/usr/bin/env node
/*
 * import-catalogue.mjs — turn a supplier sheet into the catalogue the site already reads.
 *
 * Reads a CSV, TSV or XLSX file, maps its columns onto the Product shape in src/data.ts,
 * validates every row, and writes a module the app can import unchanged:
 *
 *     import { importedProducts } from './data-imported';
 *
 * It never edits src/data.ts and never writes a partial catalogue silently.
 *
 * Usage:
 *   node src/scripts/import-catalogue.mjs supplier.csv                 # write src/data-imported.ts
 *   node src/scripts/import-catalogue.mjs supplier.xlsx --dry-run      # show what it would import
 *   node src/scripts/import-catalogue.mjs supplier.csv --skip-bad      # import valid rows, list the rest
 *   node src/scripts/import-catalogue.mjs supplier.xlsx --sheet 2 --report report.json
 *
 * Options:
 *   --dry-run          print exactly what would be imported; write nothing
 *   --out <path>       output module (default src/data-imported.ts)
 *   --report <path>    write a JSON report of the mapping, counts and rejected rows
 *   --skip-bad         write the rows that mapped cleanly, and list the ones that did not
 *   --sheet <n|name>   XLSX only: pick a sheet (default: the first one)
 *   --limit <n>        only read the first n data rows, for a quick look
 *
 * Requires Node 18 or newer. No dependencies.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.resolve(SCRIPT_DIR, '..');

/* ------------------------------------------------------------------ CLI */

function parseArgs(argv) {
    const opts = { input: null, out: path.join(SRC_DIR, 'data-imported.ts'), report: null, dryRun: false, skipBad: false, sheet: null, limit: 0 };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === '--dry-run') opts.dryRun = true;
        else if (a === '--skip-bad') opts.skipBad = true;
        else if (a === '--out') opts.out = path.resolve(argv[++i]);
        else if (a === '--report') opts.report = path.resolve(argv[++i]);
        else if (a === '--sheet') opts.sheet = argv[++i];
        else if (a === '--limit') opts.limit = parseInt(argv[++i], 10) || 0;
        else if (a === '-h' || a === '--help') { opts.help = true; }
        else if (a.startsWith('-')) throw new Error('unknown option ' + a);
        else if (!opts.input) opts.input = path.resolve(a);
        else throw new Error('more than one input file given: ' + a);
    }
    return opts;
}

const HELP = `
Usage: node src/scripts/import-catalogue.mjs <file.csv|file.tsv|file.xlsx> [options]

  --dry-run         print exactly what would be imported, write nothing
  --out <path>      output module (default src/data-imported.ts)
  --report <path>   write a JSON report (mapping, counts, rejected rows)
  --skip-bad        import the valid rows and list the rest (default: refuse on any bad row)
  --sheet <n|name>  XLSX only: which sheet to read (default: the first)
  --limit <n>       read only the first n data rows
`;

/* ------------------------------------------------------------- CSV / TSV */

function parseDelimited(text, delimiter) {
    const rows = [];
    let row = [];
    let cell = '';
    let quoted = false;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (quoted) {
            if (c === '"') {
                if (text[i + 1] === '"') { cell += '"'; i++; }
                else quoted = false;
            } else cell += c;
            continue;
        }
        if (c === '"') { quoted = true; continue; }
        if (c === delimiter) { row.push(cell); cell = ''; continue; }
        if (c === '\r') continue;
        if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; continue; }
        cell += c;
    }
    if (cell.length || row.length) { row.push(cell); rows.push(row); }
    return rows;
}

function sniffDelimiter(text) {
    const line = text.split(/\r?\n/).find((l) => l.trim().length) || '';
    const counts = [[',', 0], [';', 0], ['\t', 0], ['|', 0]];
    let quoted = false;
    for (const c of line) {
        if (c === '"') quoted = !quoted;
        if (quoted) continue;
        for (const pair of counts) if (c === pair[0]) pair[1]++;
    }
    counts.sort((a, b) => b[1] - a[1]);
    return counts[0][1] === 0 ? ',' : counts[0][0];
}

function readDelimitedFile(file) {
    let text = fs.readFileSync(file, 'utf8');
    if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
    const delimiter = /\.tsv$/i.test(file) ? '\t' : sniffDelimiter(text);
    return { rows: parseDelimited(text, delimiter), sheetName: path.basename(file), delimiter };
}

/* ------------------------------------------------------------------ XLSX */

// A small, dependency-free XLSX reader: the format is a zip of XML parts, so we
// unzip the entries we need with Node's zlib and read cells out of the sheet XML.
function readZipEntries(buf) {
    let eocd = -1;
    for (let i = buf.length - 22; i >= 0 && i > buf.length - 66000; i--) {
        if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('not a zip file (no end-of-central-directory record)');
    const count = buf.readUInt16LE(eocd + 10);
    let off = buf.readUInt32LE(eocd + 16);
    const entries = new Map();
    for (let n = 0; n < count; n++) {
        if (buf.readUInt32LE(off) !== 0x02014b50) break;
        const method = buf.readUInt16LE(off + 10);
        const compSize = buf.readUInt32LE(off + 20);
        const nameLen = buf.readUInt16LE(off + 28);
        const extraLen = buf.readUInt16LE(off + 30);
        const commentLen = buf.readUInt16LE(off + 32);
        const localOff = buf.readUInt32LE(off + 42);
        const name = buf.toString('utf8', off + 46, off + 46 + nameLen);
        const lNameLen = buf.readUInt16LE(localOff + 26);
        const lExtraLen = buf.readUInt16LE(localOff + 28);
        const dataStart = localOff + 30 + lNameLen + lExtraLen;
        const raw = buf.subarray(dataStart, dataStart + compSize);
        entries.set(name, method === 0 ? raw : zlib.inflateRawSync(raw));
        off += 46 + nameLen + extraLen + commentLen;
    }
    return entries;
}

const xmlText = (s) => s
    .replace(/<[^>]*>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(+d))
    .replace(/&amp;/g, '&');

function columnIndex(ref) {
    const letters = (ref.match(/^[A-Z]+/) || ['A'])[0];
    let n = 0;
    for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64);
    return n - 1;
}

function readXlsxFile(file, wantedSheet) {
    const entries = readZipEntries(fs.readFileSync(file));
    const shared = [];
    const sst = entries.get('xl/sharedStrings.xml');
    if (sst) {
        for (const si of sst.toString('utf8').match(/<si>[\s\S]*?<\/si>/g) || []) shared.push(xmlText(si));
    }
    const wb = entries.get('xl/workbook.xml').toString('utf8');
    const sheets = (wb.match(/<sheet\b[^>]*>/g) || []).map((tag) => ({
        name: xmlText((tag.match(/name="([^"]*)"/) || [, ''])[1]),
        rid: (tag.match(/r:id="([^"]*)"/) || [, ''])[1],
    }));
    const rels = entries.get('xl/_rels/workbook.xml.rels').toString('utf8');
    const targets = {};
    for (const rel of rels.match(/<Relationship\b[^>]*>/g) || []) {
        const id = (rel.match(/Id="([^"]*)"/) || [, ''])[1];
        const target = (rel.match(/Target="([^"]*)"/) || [, ''])[1];
        if (id) targets[id] = target.replace(/^\/?xl\//, '');
    }
    let sheet = sheets[0];
    if (wantedSheet != null) {
        sheet = /^\d+$/.test(String(wantedSheet))
            ? sheets[parseInt(wantedSheet, 10) - 1]
            : sheets.find((s) => s.name.trim() === String(wantedSheet).trim());
        if (!sheet) throw new Error('sheet "' + wantedSheet + '" not found; workbook has: ' + sheets.map((s) => s.name).join(', '));
    }
    const part = entries.get('xl/' + (targets[sheet.rid] || 'worksheets/sheet1.xml'));
    if (!part) throw new Error('worksheet part for sheet "' + sheet.name + '" is missing from the file');
    const xml = part.toString('utf8');
    const rows = [];
    for (const rowXml of xml.match(/<row\b[\s\S]*?<\/row>/g) || []) {
        const row = [];
        for (const c of rowXml.match(/<c\b[\s\S]*?(?:\/>|<\/c>)/g) || []) {
            const ref = (c.match(/r="([A-Z]+\d+)"/) || [, ''])[1];
            const type = (c.match(/t="([^"]*)"/) || [, ''])[1];
            let value = '';
            if (type === 'inlineStr') {
                value = xmlText((c.match(/<is>[\s\S]*?<\/is>/) || [''])[0]);
            } else {
                const v = c.match(/<v>([\s\S]*?)<\/v>/);
                value = v ? xmlText(v[1]) : '';
                if (type === 's' && value !== '') value = shared[parseInt(value, 10)] ?? '';
            }
            const idx = ref ? columnIndex(ref) : row.length;
            while (row.length < idx) row.push('');
            row[idx] = value;
        }
        rows.push(row);
    }
    return { rows, sheetName: sheet.name, delimiter: 'xlsx' };
}

/* ------------------------------------------------------- text normalising */

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

function latinDigits(s) {
    return String(s).replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
        .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)));
}

function normalizeAr(s) {
    return String(s)
        .replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g, '')
        .replace(/[أإآٱ]/g, 'ا')
        .replace(/ى/g, 'ي')
        .replace(/ؤ/g, 'و')
        .replace(/ئ/g, 'ي')
        .replace(/ة/g, 'ه')
        .replace(/\u200f|\u200e/g, '');
}

function normalizeKey(s) {
    const base = normalizeAr(latinDigits(String(s))).toLowerCase();
    return base
        .replace(/[^\p{L}\p{N}]+/gu, ' ')
        .trim()
        .split(' ')
        .filter(Boolean)
        .map((w) => (w.length > 3 && w.startsWith('ال') ? w.slice(2) : w))
        .join(' ');
}

/* --------------------------------------------------------- header mapping */

const ALIASES = {
    name: ['name', 'part name', 'product name', 'item', 'item name', 'description', 'desc', 'title', 'اسم', 'اسم القطعه', 'اسم الصنف', 'اسم المنتج', 'الوصف', 'البيان', 'الصنف'],
    nameEn: ['name en', 'english name', 'name english', 'en name', 'الاسم بالانجليزي', 'الاسم الانجليزي', 'اسم انجليزي'],
    brand: ['brand', 'brand name', 'manufacturer', 'mfr', 'maker', 'ماركه', 'علامه تجاريه', 'شركه مصنعه', 'براند', 'الماركه', 'الصانع'],
    oem: ['oem', 'oem no', 'oem number', 'part number', 'part no', 'partno', 'part num', 'code', 'ref', 'reference', 'sku', 'رقم القطعه', 'رقم الصنف', 'كود', 'الكود', 'رقم المرجع', 'مرجع', 'رقم oem', 'رقم الموديل', 'كود القطعه', 'كود الصنف', 'كود المنتج'],
    alt: ['alt', 'alt refs', 'alt ref', 'alternative', 'alternate', 'alternative numbers', 'cross reference', 'cross ref', 'oe number', 'oe numbers', 'oem alt', 'ارقام بديله', 'رقم بديل', 'مرادفات', 'ارقام مرادفه', 'بديل'],
    fitment: ['fitment', 'fits', 'fit', 'compatibility', 'compatible', 'application', 'vehicle', 'vehicles', 'models', 'model', 'car model', 'يناسب', 'الموديلات', 'التوافق', 'الموديل', 'موديل السياره', 'السيارات', 'تطابق'],
    make: ['car make', 'vehicle make', 'make of car', 'ماركه السياره', 'نوع السياره', 'الشركه المصنعه للسياره'],
    fromYear: ['from year', 'year from', 'start year', 'year start', 'من سنه', 'من سنة', 'سنه من', 'من'],
    toYear: ['to year', 'year to', 'end year', 'year end', 'الى سنه', 'الي سنة', 'سنه الى', 'الي', 'حتي'],
    category: ['category', 'type', 'group', 'section', 'family', 'قسم', 'فئه', 'نوع', 'تصنيف', 'المجموعه'],
    price: ['price', 'unit price', 'sell price', 'selling price', 'retail price', 'our price', 'سعر', 'سعر البيع', 'سعر القطعه', 'الثمن', 'سعر الجمهور'],
    listPrice: ['list price', 'msrp', 'was price', 'before price', 'old price', 'سعر القائمه', 'السعر قبل الخصم', 'سعر قديم'],
    stock: ['stock', 'qty', 'quantity', 'on hand', 'available', 'availability', 'inventory', 'مخزون', 'الكميه', 'الكميه المتاحه', 'المتاح', 'الرصيد'],
    warranty: ['warranty', 'guarantee', 'warranty months', 'ضمان', 'الضمان', 'مده الضمان', 'ضمانه'],
};

const ALIAS_LOOKUP = (() => {
    const list = [];
    for (const [field, words] of Object.entries(ALIASES)) {
        for (const w of words) list.push([field, normalizeKey(w)]);
    }
    list.sort((a, b) => b[1].length - a[1].length);
    return list;
})();

// Header matching scores the shape of the match, not just containment, so that
// "كود القطعة" maps to the part number and not to the word "قطعة".
function matchHeader(header) {
    const key = normalizeKey(header);
    if (!key) return null;
    const keyFirst = key.split(' ')[0];
    let best = null;
    let bestScore = 0;
    for (const [field, alias] of ALIAS_LOOKUP) {
        if (!alias) continue;
        let score = 0;
        if (alias === key) score = 1000 + alias.length;
        else if (alias === keyFirst) score = 500 + alias.length;
        else if (key === alias.split(' ')[0]) score = 400 + alias.length;
        else if (alias.length >= 3 && (textHas(key, alias) || textHas(alias, key))) score = 100 + alias.length;
        if (score > bestScore) { bestScore = score; best = field; }
    }
    return best;
}

/* ------------------------------------------------------------ value parsing */

const CURRENCY = /(ج\.?\s?م|جنيه|جنية|egp|le\b|l\.e|usd|\$|ريال|sar|درهم|aed|دينار|kwd|٪|%)/gi;

function parseNumber(raw) {
    if (raw == null) return null;
    let s = latinDigits(String(raw)).replace(CURRENCY, '').replace(/\s/g, '');
    if (!s) return null;
    s = s.replace(/[^\d.,-]/g, '');
    if (!s || !/\d/.test(s)) return null;
    const neg = s.startsWith('-');
    s = s.replace(/-/g, '');
    const lastComma = s.lastIndexOf(',');
    const lastDot = s.lastIndexOf('.');
    let normalized;
    if (lastComma > -1 && lastDot > -1) {
        // both present: the later one is the decimal separator
        if (lastComma > lastDot) normalized = s.replace(/\./g, '').replace(',', '.');
        else normalized = s.replace(/,/g, '');
    } else if (lastComma > -1) {
        const parts = s.split(',');
        const decimal = parts.length === 2 && parts[1].length !== 3;
        normalized = decimal ? parts.join('.') : parts.join('');
    } else if (lastDot > -1) {
        const parts = s.split('.');
        // "1.850" is a thousands separator in supplier sheets; "1.85" is a decimal
        const thousands = parts.length > 2 || (parts.length === 2 && parts[1].length === 3);
        normalized = thousands ? parts.join('') : s;
    } else normalized = s;
    const n = Number(normalized);
    if (!Number.isFinite(n)) return null;
    return neg ? -n : n;
}

const UNIVERSAL = /(كل الموديلات|جميع الموديلات|كل السيارات|جميع السيارات|عام|universal|all models|all cars|any model)/i;

function parseStock(raw, qty) {
    const text = normalizeKey(String(raw ?? ''));
    if (/\b(out|no stock|sold out|unavailable|مش متوفر|غير متوفر|خلص|نفد)\b/.test(text)) return 'out';
    if (/\b(low|limited|اخر قطعه|قليل|كميه قليله)\b/.test(text)) return 'low';
    if (/\b(in|in stock|yes|available|متوفر|موجود|متاح)\b/.test(text)) return 'in';
    const n = parseNumber(raw);
    if (n != null) return n > 3 ? 'in' : n > 0 ? 'low' : 'out';
    if (qty != null) return qty > 3 ? 'in' : qty > 0 ? 'low' : 'out';
    return null;
}

function parseWarranty(raw) {
    const n = parseNumber(raw);
    if (n != null) return Math.round(n);
    const m = latinDigits(String(raw ?? '')).match(/(\d+)/);
    return m ? parseInt(m[1], 10) : null;
}

/* ------------------------------------------------------------- site data */

// The site keeps its taxonomy in src/data.ts as JSON literals. Read it from there
// instead of duplicating it, so the importer always validates against the live lists.
function readSiteData(srcDir = SRC_DIR) {
    const file = path.join(srcDir, 'data.ts');
    const text = fs.readFileSync(file, 'utf8');
    const readArray = (name) => {
        const at = text.indexOf('export const ' + name);
        if (at < 0) throw new Error('could not find "export const ' + name + '" in ' + file);
        const start = text.indexOf('[', text.indexOf('=', at));
        let depth = 0;
        let inString = false;
        let escaped = false;
        for (let i = start; i < text.length; i++) {
            const c = text[i];
            if (inString) {
                if (escaped) escaped = false;
                else if (c === '\\') escaped = true;
                else if (c === '"') inString = false;
                continue;
            }
            if (c === '"') { inString = true; continue; }
            if (c === '[') depth++;
            else if (c === ']') {
                depth--;
                if (depth === 0) return JSON.parse(text.slice(start, i + 1));
            }
        }
        throw new Error('unterminated array for ' + name);
    };
    const categories = readArray('categories');
    const makes = readArray('makes');
    const products = readArray('products');
    return { categories, makes, products, brands: Array.from(new Set(products.map((p) => p.brand))) };
}

/* -------------------------------------------------------------- fitment */

const MODEL_INDEX = (site) => {
    const list = [];
    for (const make of site.makes) {
        for (const model of make.models) {
            list.push({
                make: make.slug,
                model: model.slug,
                from: model.from,
                to: model.to,
                keys: [model.slug, model.nameEn, model.name].map((k) => normalizeKey(k)).filter(Boolean),
            });
        }
    }
    list.sort((a, b) => Math.max(...b.keys.map((k) => k.length)) - Math.max(...a.keys.map((k) => k.length)));
    return list;
};

function makeKeys(site) {
    return site.makes.map((m) => ({ slug: m.slug, keys: [m.slug, m.nameEn, m.name].map((k) => normalizeKey(k)).filter(Boolean) }));
}

function textHas(text, key) {
    if (!key) return false;
    return new RegExp('(^|[^\\p{L}\\p{N}])' + key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^\\p{L}\\p{N}])', 'u').test(text);
}

/**
 * Turn one free-text fitment cell into the site's Fit[].
 * Understands "Corolla 2014-2019", "Toyota Corolla 2014–2019, Camry 2015-2020",
 * "كورولا 2014 الى 2019", a bare make ("Toyota"), or a universal marker.
 */
function parseFitment(raw, site, models, makes) {
    const text = normalizeKey(raw);
    if (!text) return { error: 'fitment cell is empty' };
    if (UNIVERSAL.test(normalizeAr(String(raw)))) return { fitsAll: true, fits: [] };

    const fits = [];
    const warnings = [];
    const segments = String(raw).split(/[;،,\n|]+/).map((s) => s.trim()).filter(Boolean);

    for (const segment of segments) {
        const seg = normalizeKey(segment);
        let from = null;
        let to = null;
        const range = latinDigits(segment).match(/(\d{4})\s*(?:-|–|—|to|through|until|الى|الي|حتي|~)\s*(\d{4})/i);
        if (range) { from = +range[1]; to = +range[2]; }
        else {
            const single = latinDigits(segment).match(/(19|20)\d{2}/);
            if (single) { from = +single[0]; to = +single[0]; }
        }

        const makeHit = makes.find((m) => m.keys.some((k) => textHas(seg, k)));
        const modelHits = models.filter((m) => (!makeHit || m.make === makeHit.slug) && m.keys.some((k) => textHas(seg, k)));

        if (modelHits.length) {
            for (const m of modelHits) {
                let a = from ?? m.from;
                let b = to ?? m.to;
                if (a < m.from || b > m.to) {
                    warnings.push('"' + segment + '": years ' + a + '-' + b + ' clipped to the ' + m.make + ' ' + m.model + ' range ' + m.from + '-' + m.to);
                    a = Math.max(a, m.from);
                    b = Math.min(b, m.to);
                }
                if (a > b) { warnings.push('"' + segment + '": no overlap with ' + m.make + ' ' + m.model + ' years, skipped'); continue; }
                if (!fits.some((f) => f.make === m.make && f.model === m.model && f.from === a && f.to === b)) fits.push({ make: m.make, model: m.model, from: a, to: b });
            }
            continue;
        }

        if (makeHit) {
            const make = site.makes.find((m) => m.slug === makeHit.slug);
            for (const model of make.models) {
                const a = Math.max(from ?? model.from, model.from);
                const b = Math.min(to ?? model.to, model.to);
                if (a > b) continue;
                fits.push({ make: make.slug, model: model.slug, from: a, to: b });
            }
            continue;
        }

        return { error: 'fitment "' + segment + '" names no make or model the site knows' };
    }

    if (!fits.length) return { error: 'fitment "' + String(raw).trim() + '" matched no model' };
    return { fitsAll: false, fits, warnings };
}

/* -------------------------------------------------------------- category */

const CATEGORY_EXTRA = {
    brakes: ['فرامل', 'تيل', 'طنابير', 'brake', 'brakes', 'pad', 'pads', 'disc', 'rotor'],
    engine: ['محرك', 'موتور', 'engine', 'motor', 'بوجيهات', 'plug'],
    filters: ['فلاتر', 'فلتر', 'filter', 'filters', 'زيت', 'هوا'],
    suspension: ['تعليق', 'مساعدين', 'suspension', 'shock', 'strut', 'مقصات', 'عفشه', 'عفشة', 'عفش'],
    electrical: ['كهرباء', 'بطاريه', 'بطارية', 'electrical', 'battery', 'دينامو', 'مارش'],
    cooling: ['تبريد', 'رادياتير', 'cooling', 'radiator', 'مروحه'],
    transmission: ['فتيس', 'ناقل', 'transmission', 'gearbox', 'كلتش', 'clutch'],
    body: ['بودي', 'جسم', 'body', 'panel', 'مرايا', 'اكصدام'],
    oils: ['زيوت', 'oil', 'oils', 'شحم'],
};

function categoryMatcher(site) {
    const entries = [];
    for (const c of site.categories) {
        entries.push({ slug: c.slug, keys: [c.slug, c.name, c.nameEn].map(normalizeKey).filter(Boolean) });
        for (const extra of CATEGORY_EXTRA[c.slug] || []) entries.push({ slug: c.slug, keys: [normalizeKey(extra)] });
    }
    return (raw) => {
        const key = normalizeKey(raw);
        if (!key) return null;
        const exact = entries.find((e) => e.keys.includes(key));
        if (exact) return exact.slug;
        const hit = entries.find((e) => e.keys.some((k) => k.length >= 3 && textHas(key, k)));
        return hit ? hit.slug : null;
    };
}

/* ---------------------------------------------------------------- mapping */

function slugify(s) {
    return String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60);
}

function findHeaderRow(rows) {
    for (let i = 0; i < Math.min(rows.length, 15); i++) {
        const filled = rows[i].filter((c) => String(c ?? '').trim() !== '');
        if (filled.length < 2) continue;
        const mapped = rows[i].filter((c) => matchHeader(c)).length;
        if (mapped >= 2) return i;
    }
    return -1;
}

function mapRows(rows, site) {
    const headerRow = findHeaderRow(rows);
    if (headerRow < 0) throw new Error('no header row found: the first 15 rows contain no recognisable column names');

    const headers = rows[headerRow].map((h) => String(h ?? '').trim());
    const columns = [];
    const mapping = {};
    const extras = [];
    const used = new Set();
    headers.forEach((header, index) => {
        if (!header) return;
        const field = matchHeader(header);
        if (field && !used.has(field)) { used.add(field); columns.push({ index, field, header }); mapping[header] = field; }
        else if (field) { extras.push({ index, header }); mapping[header] = 'kept as a spec (duplicate of ' + field + ')'; }
        else { extras.push({ index, header }); mapping[header] = 'kept as a spec'; }
    });

    const required = ['name', 'oem', 'price', 'category'];
    const missing = required.filter((f) => !used.has(f));
    if (!used.has('fitment') && !used.has('make') && !used.has('model')) missing.push('fitment');
    if (missing.length) throw new Error('the sheet is missing a column for: ' + missing.join(', '));

    const models = MODEL_INDEX(site);
    const makes = makeKeys(site);
    const matchCategory = categoryMatcher(site);
    const knownBrands = new Map(site.brands.map((b) => [normalizeKey(b), b]));
    const brandSeen = new Set();

    const imported = [];
    const errors = [];
    const warnings = [];
    const ids = new Set();
    if (!used.has('nameEn')) warnings.push('no English name column: the Arabic name is used on the English pages too');

    rows.slice(headerRow + 1).forEach((row, n) => {
        const rowNo = headerRow + 2 + n; // 1-based line in the sheet
        if (!row || row.every((c) => String(c ?? '').trim() === '')) return;
        const cell = (field) => {
            const col = columns.find((c) => c.field === field);
            return col ? String(row[col.index] ?? '').trim() : '';
        };
        const fail = (reason) => errors.push({ row: rowNo, reason });

        const name = cell('name');
        const nameEn = cell('nameEn');
        if (!name && !nameEn) return fail('no part name');
        const oem = cell('oem');
        if (!oem) return fail('no OEM / part number');
        const price = parseNumber(cell('price'));
        if (price == null) return fail('price is not a number: "' + cell('price') + '"');
        if (price <= 0) return fail('price is zero or negative');

        const categoryRaw = cell('category');
        const category = matchCategory(categoryRaw);
        if (!category) return fail('category "' + categoryRaw + '" matches none of the site categories (' + site.categories.map((c) => c.slug).join(', ') + ')');

        const stockRaw = cell('stock');
        const stock = parseStock(stockRaw, parseNumber(stockRaw));
        if (!stock) return fail('stock is missing or unreadable: "' + stockRaw + '"');

        let fitmentRaw = cell('fitment');
        if (!fitmentRaw && (cell('make') || cell('model'))) {
            fitmentRaw = [cell('make'), cell('model'), cell('fromYear'), cell('toYear')].filter(Boolean).join(' ').replace(/\s+(\d{4})\s+(\d{4})$/, ' $1-$2');
        }
        const fit = parseFitment(fitmentRaw, site, models, makes);
        if (fit.error) return fail(fit.error);
        if (fit.warnings) warnings.push(...fit.warnings.map((w) => 'row ' + rowNo + ': ' + w));

        const brandRaw = cell('brand');
        let brand = brandRaw;
        if (brandRaw) {
            const known = knownBrands.get(normalizeKey(brandRaw));
            if (known) brand = known;
            else if (!brandSeen.has(brandRaw)) { brandSeen.add(brandRaw); warnings.push('row ' + rowNo + ': brand "' + brandRaw + '" is not in the current catalogue; it will be added as a new brand name'); }
        } else warnings.push('row ' + rowNo + ': no brand given');

        const warranty = parseWarranty(cell('warranty'));
        if (warranty == null) warnings.push('row ' + rowNo + ': no warranty column value, imported with 0');
        const listPrice = parseNumber(cell('listPrice'));

        const altRefs = cell('alt').split(/[;،,\n/]+/).map((s) => s.trim()).filter(Boolean);
        const specs = [];
        if (altRefs.length) specs.push({ label: 'أرقام بديلة', value: altRefs.join(' · ') });
        for (const extra of extras) {
            const value = String(row[extra.index] ?? '').trim();
            if (value) specs.push({ label: extra.header, value });
        }

        let id = 'imp-' + (slugify(oem) || slugify(nameEn || name) || 'part');
        let unique = id;
        let k = 2;
        while (ids.has(unique)) unique = id + '-' + k++;
        ids.add(unique);

        const fitsText = fit.fitsAll
            ? 'يناسب كل الموديلات'
            : fit.fits.map((f) => {
                const mk = site.makes.find((m) => m.slug === f.make);
                const md = mk.models.find((m) => m.slug === f.model);
                return mk.name + ' ' + md.name + ' ' + f.from + '-' + f.to;
            }).join('، ');

        imported.push({
            product: {
                id: unique,
                name: name || nameEn,
                nameEn: nameEn || name,
                category,
                brand: brand || '',
                oem,
                price,
                listPrice: listPrice != null && listPrice > price ? listPrice : null,
                stock,
                rating: 0,
                sold: 0,
                warranty: warranty ?? 0,
                fitsAll: !!fit.fitsAll,
                fits: fit.fits,
                specs: specs.slice(0, 8),
                desc: [name || nameEn, brand ? 'من ' + brand : '', oem ? 'رقم القطعة ' + oem + '.' : '', 'يناسب ' + fitsText + '.'].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim(),
            },
            row: rowNo,
            fitsText,
        });
    });

    return { headers, headerRow, columns, mapping, extras, imported, errors, warnings };
}

/* ----------------------------------------------------------------- output */

function renderModule(records, source) {
    const lines = [];
    lines.push('// Generated by src/scripts/import-catalogue.mjs. Do not edit by hand.');
    lines.push('// Source: ' + path.basename(source) + ' · ' + records.length + ' products · ' + new Date().toISOString().slice(0, 10));
    lines.push('// Nothing imports this module yet: src/data.ts is still the catalogue the site reads.');
    lines.push("import type { Product } from './data';");
    lines.push('');
    lines.push('export const importedProducts: Product[] = [');
    for (const record of records) lines.push('    ' + JSON.stringify(record.product) + ',');
    lines.push('];');
    lines.push('');
    return lines.join('\n');
}

function printPreview(result, opts) {
    const out = [];
    out.push('columns found in the sheet:');
    for (const [header, field] of Object.entries(result.mapping)) out.push('  ' + header + '  ->  ' + field);
    out.push('');
    out.push('rows: ' + (result.imported.length + result.errors.length) + ' read, ' + result.imported.length + ' mapped, ' + result.errors.length + ' rejected');
    if (result.warnings.length) {
        out.push('');
        out.push('warnings (' + result.warnings.length + '):');
        for (const w of result.warnings.slice(0, 20)) out.push('  ' + w);
        if (result.warnings.length > 20) out.push('  … ' + (result.warnings.length - 20) + ' more');
    }
    if (result.errors.length) {
        out.push('');
        out.push('rejected rows:');
        for (const e of result.errors) out.push('  row ' + e.row + ': ' + e.reason);
    }
    out.push('');
    out.push('what would be imported:');
    for (const r of result.imported) {
        const p = r.product;
        out.push('  row ' + r.row + '  ' + p.name + ' | ' + p.brand + ' | ' + p.oem + ' | ' + p.category + ' | ' + p.price + ' | ' + p.stock + ' | fits: ' + (p.fitsAll ? 'all models' : p.fits.length + ' model(s)'));
    }
    if (opts.dryRun) out.push('');
    return out.join('\n');
}

/* ------------------------------------------------------------------- main */

function main() {
    let opts;
    try { opts = parseArgs(process.argv.slice(2)); }
    catch (e) { console.error('error: ' + e.message + '\n' + HELP); process.exit(2); }
    if (opts.help || !opts.input) { console.log(HELP.trim()); process.exit(opts.help ? 0 : 2); }
    if (!fs.existsSync(opts.input)) { console.error('error: no such file: ' + opts.input); process.exit(2); }

    let sheet;
    try {
        sheet = /\.xlsx$/i.test(opts.input) ? readXlsxFile(opts.input, opts.sheet) : readDelimitedFile(opts.input);
    } catch (e) {
        console.error('error: could not read ' + path.basename(opts.input) + ': ' + e.message);
        process.exit(2);
    }
    if (/\.xls$/i.test(opts.input)) { console.error('error: .xls (the old binary format) is not supported — save the sheet as .xlsx or .csv'); process.exit(2); }

    const rows = opts.limit ? sheet.rows.slice(0, opts.limit + 1) : sheet.rows;
    let site;
    try { site = readSiteData(); }
    catch (e) { console.error('error: could not read the site taxonomy: ' + e.message); process.exit(2); }

    let result;
    try { result = mapRows(rows, site); }
    catch (e) { console.error('error: ' + e.message); process.exit(1); }

    console.log(printPreview(result, opts));
    console.log('sheet: ' + sheet.sheetName + (sheet.delimiter !== 'xlsx' ? ' (delimiter "' + (sheet.delimiter === '\t' ? 'tab' : sheet.delimiter) + '")' : ''));

    if (opts.report) {
        fs.writeFileSync(opts.report, JSON.stringify({
            source: path.basename(opts.input),
            sheet: sheet.sheetName,
            generatedAt: new Date().toISOString(),
            mapping: result.mapping,
            rowsRead: result.imported.length + result.errors.length,
            imported: result.imported.length,
            rejected: result.errors.length,
            errors: result.errors,
            warnings: result.warnings,
            products: result.imported.map((r) => r.product),
        }, null, 2));
        console.log('report written to ' + path.relative(process.cwd(), opts.report));
    }

    if (result.errors.length && !opts.skipBad) {
        console.error('');
        console.error('REFUSED: ' + result.errors.length + ' row(s) could not be mapped, so nothing was written.');
        console.error('Fix the sheet, or run again with --skip-bad to import the ' + result.imported.length + ' valid row(s) and leave the rest out.');
        process.exit(1);
    }
    if (!result.imported.length) {
        console.error('error: no rows could be imported; nothing was written');
        process.exit(1);
    }

    if (opts.dryRun) {
        console.log('');
        console.log('dry run: ' + result.imported.length + ' product(s) would be written to ' + path.relative(process.cwd(), opts.out) + '; nothing was changed.');
        return;
    }

    fs.writeFileSync(opts.out, renderModule(result.imported, opts.input));
    console.log('');
    console.log('wrote ' + result.imported.length + ' product(s) to ' + path.relative(process.cwd(), opts.out));
    if (result.errors.length) console.log('skipped ' + result.errors.length + ' row(s) — see the list above and the report file.');
    console.log('src/data.ts was not touched.');
}

main();
