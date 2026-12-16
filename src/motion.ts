/* Motion: the script half of the system.
   The tokens themselves live in src/motion.css, and this file reads them back
   out of the cascade so nothing here hardcodes a duration, an easing or a
   stagger step either.

   One shared IntersectionObserver, threshold 0, a rootMargin that fires just
   before an element reaches the viewport, one class toggle per element, and
   the element is unobserved after it fires. Anything already above the
   viewport is revealed on the first callback. If the observer never reports,
   a liveness check reveals everything so no page can be left blank. */

export const motionOff = () =>
    typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Read a token from the stylesheet, with a literal only as a last resort for
   environments where the stylesheet has not loaded yet. */
const token = (name: string, fallback: string) => {
    if (typeof window === 'undefined' || !window.getComputedStyle) return fallback;
    const v = window.getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
};

type Group = { sel: string; big?: boolean };

/* Every group below is shared by every route: page blocks, sections, grids,
   lists and headings are the same components on the home page and on a
   category, product, brand, make, shop, wishlist or search page. */
const GROUPS: Group[] = [
    { sel: '.pe-route > *', big: true },      /* page blocks, every route */
    { sel: '.pe-page > *', big: true },       /* inner page blocks */
    { sel: '.pe-section', big: true },
    { sel: '.pe-vpanel', big: true },
    { sel: '.pe-cats-panel', big: true },
    { sel: '.pe-compat', big: true },
    { sel: '.pe-engine-stage', big: true },
    { sel: '.pe-engine-parts', big: true },
    { sel: '.pe-footer', big: true },
    { sel: '.pe-brandrow > li' },
    { sel: '.pe-cattile' },
    { sel: '.pe-engine-rail > li' },
    { sel: '.pe-grid-5 > .pe-card' },
    { sel: '.pe-grid-4 > .pe-card' },
    { sel: '.pe-grid > .pe-card' },
    { sel: '.pe-sechead' },
    { sel: '.pe-footer-grid > *' },
    { sel: '.pe-footer-trust > li' },
    { sel: '.pe-request-grid > li' },
];

export function startMotion(scope: ParentNode): () => void {
    if (motionOff()) return () => {};

    const step = parseInt(token('--mv-step', '60ms'), 10) || 60;
    const els: HTMLElement[] = [];

    GROUPS.forEach((g) => {
        Array.from(scope.querySelectorAll<HTMLElement>(g.sel)).forEach((el) => {
            if (el.dataset.mv === '1') return;      /* first group to claim it wins */
            el.dataset.mv = '1';
            if (g.big) el.classList.add('mv-lg');
            els.push(el);
        });
    });

    /* Stagger siblings inside their own group: cards, tiles, brand logos,
       footer badges. Same step everywhere, capped so nothing waits long. */
    const groups: Array<[string, string]> = [
        ['.pe-brandrow', '> li'],
        ['.pe-cats-tiles', '> .pe-cattile'],
        ['.pe-grid', '> *'],
        ['.pe-grid-4', '> *'],
        ['.pe-grid-5', '> *'],
        ['.pe-request-grid', '> li'],
        ['.pe-footer-trust', '> li'],
        ['.pe-footer-grid', '> *'],
        ['.pe-engine-rail', '> li'],
    ];
    groups.forEach(([parent, child]) => {
        Array.from(scope.querySelectorAll<HTMLElement>(parent)).forEach((box) => {
            Array.from(box.querySelectorAll<HTMLElement>(':scope ' + child)).forEach((el, i) => {
                el.style.setProperty('--mv-d', Math.min(i, 6) * step + 'ms');
            });
        });
    });

    const counters = Array.from(scope.querySelectorAll<HTMLElement>('.pe-count[data-to]'));

    if (typeof IntersectionObserver === 'undefined') {
        els.forEach((el) => el.classList.add('mv-in'));
        counters.forEach((el) => { el.textContent = el.dataset.to || el.textContent; });
        return () => {};
    }

    let fired = false;
    const reveal = (el: HTMLElement) => {
        el.classList.add('mv-in');
        if (el.dataset.mvCount === '1') runCount(el);
    };

    const io = new IntersectionObserver((entries) => {
        fired = true;
        entries.forEach((e) => {
            if (!e.isIntersecting && e.boundingClientRect.top >= 0) return;
            const el = e.target as HTMLElement;
            reveal(el);
            io.unobserve(el);
        });
    }, { root: null, rootMargin: '0px 0px 96px 0px', threshold: 0 });

    els.forEach((el) => io.observe(el));
    counters.forEach((el) => { el.dataset.mvCount = '1'; io.observe(el); });

    /* If the observer never reports at all, nothing may stay invisible. */
    const safety = window.setTimeout(() => {
        if (fired) return;
        els.forEach(reveal);
        counters.forEach((el) => { el.textContent = el.dataset.to || el.textContent; });
        io.disconnect();
    }, 1200);

    return () => { window.clearTimeout(safety); io.disconnect(); };
}

/* The count-up reads the slow token, so it belongs to the same scale as
   everything else and cannot run long. */
function runCount(el: HTMLElement) {
    const to = Number(el.dataset.to || '0');
    if (!Number.isFinite(to) || to <= 0) return;
    if (motionOff()) { el.textContent = String(to); return; }
    const ms = parseInt(token('--mv-slow', '560ms'), 10) || 560;
    const start = performance.now();
    const step = (now: number) => {
        const p = Math.min(1, (now - start) / ms);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(to * eased));
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = String(to);
    };
    requestAnimationFrame(step);
}
