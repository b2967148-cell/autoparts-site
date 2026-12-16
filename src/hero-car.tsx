/* Hero vehicle: real photographs of cars the store covers, rotating in one panel.
   Each photo fills the panel edge to edge with a cover crop, and a gradient layer
   on top melts its edges into the navy page so the panel never reads as a pasted
   rectangle. Two widths per photo, WebP first with a JPEG fallback.
   The first photo is the one painted on load; the rest are lazy.
   Credits for the photos are in the footer (following the visible slide) and in
   MODEL-SOURCES.md. */

import { useEffect, useRef, useState } from 'react';
import { useI18n } from './i18n';
import c760 from './photos/hero-corolla-night-760.webp';
import c1200 from './photos/hero-corolla-night-1200.webp';
import cj760 from './photos/hero-corolla-night-760.jpg';
import cj1200 from './photos/hero-corolla-night-1200.jpg';
import k760 from './photos/hero-sportage-night-760.webp';
import k1200 from './photos/hero-sportage-night-1200.webp';
import kj760 from './photos/hero-sportage-night-760.jpg';
import kj1200 from './photos/hero-sportage-night-1200.jpg';
import a760 from './photos/hero-accent-night-760.webp';
import a1200 from './photos/hero-accent-night-1200.webp';
import aj760 from './photos/hero-accent-night-760.jpg';
import aj1200 from './photos/hero-accent-night-1200.jpg';

const SIZES = '(max-width: 900px) 94vw, 46vw';
const HOLD_MS = 6000;

type Slide = {
    id: string;
    webp: string;
    jpg: string;
    pos: string;
    alt: { ar: string; en: string };
};

const SLIDES: Slide[] = [
    {
        id: 'corolla',
        webp: c760 + ' 760w, ' + c1200 + ' 1200w',
        jpg: cj760 + ' 760w, ' + cj1200 + ' 1200w',
        pos: '50% 52%',
        alt: {
            ar: 'تويوتا كورولا 2024 ليلًا في جراج، منظر أمامي جانبي',
            en: 'A 2024 Toyota Corolla at night in a car park, front three-quarter view',
        },
    },
    {
        id: 'sportage',
        webp: k760 + ' 760w, ' + k1200 + ' 1200w',
        jpg: kj760 + ' 760w, ' + kj1200 + ' 1200w',
        pos: '100% 52%',
        alt: {
            ar: 'كيا سبورتاج 2023 ليلًا، منظر أمامي جانبي',
            en: 'A 2023 Kia Sportage at night, front three-quarter view',
        },
    },
    {
        id: 'accent',
        webp: a760 + ' 760w, ' + a1200 + ' 1200w',
        jpg: aj760 + ' 760w, ' + aj1200 + ' 1200w',
        pos: '0% 52%',
        alt: {
            ar: 'هيونداي أكسنت 2016 ليلًا، منظر أمامي جانبي',
            en: 'A 2016 Hyundai Accent at night, front three-quarter view',
        },
    },
];

/* The footer credit follows the visible slide. A tiny subscriber list keeps the
   hero and the footer in step without a library or a context wrapper, and the
   default is slide one, which is the photo painted on load. */
type SlideListener = (index: number) => void;
let visibleSlide = 0;
const slideListeners = new Set<SlideListener>();

function publishSlide(index: number) {
    visibleSlide = index;
    slideListeners.forEach((listener) => listener(index));
}

export function useHeroSlide() {
    const [index, setIndex] = useState(visibleSlide);
    useEffect(() => {
        slideListeners.add(setIndex);
        setIndex(visibleSlide);
        return () => { slideListeners.delete(setIndex); };
    }, []);
    return index;
}

function usePrefersReducedMotion() {
    const [reduced, setReduced] = useState(false);
    useEffect(() => {
        if (typeof window === 'undefined' || !window.matchMedia) return;
        const query = window.matchMedia('(prefers-reduced-motion: reduce)');
        setReduced(query.matches);
        const onChange = () => setReduced(query.matches);
        query.addEventListener('change', onChange);
        return () => query.removeEventListener('change', onChange);
    }, []);
    return reduced;
}

export function HeroCar() {
    const { lang } = useI18n();
    const [index, setIndex] = useState(0);
    const [chosen, setChosen] = useState(false);   // a dot was pressed: stop rotating for good
    const [hovering, setHovering] = useState(false);
    const [focused, setFocused] = useState(false);
    const [tabHidden, setTabHidden] = useState(false);
    const reduced = usePrefersReducedMotion();
    const [laterReady, setLaterReady] = useState(false);
    const wrapRef = useRef<HTMLDivElement>(null);

    const rotating = SLIDES.length > 1 && !chosen && !hovering && !focused && !tabHidden && !reduced;

    // The later slides do not request their images during first load: the src is
    // attached only once the browser is idle, so the first photo owns the LCP.
    useEffect(() => {
        if (SLIDES.length < 2) return;
        const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
        let timer = 0;
        let cancelled = false;
        const arm = () => { if (!cancelled) setLaterReady(true); };
        if (idle) {
            const handle = idle(arm, { timeout: 2500 });
            return () => {
                cancelled = true;
                const cancel = (window as unknown as { cancelIdleCallback?: (h: number) => void }).cancelIdleCallback;
                if (cancel) cancel(handle);
            };
        }
        timer = window.setTimeout(arm, 1200);
        return () => { cancelled = true; window.clearTimeout(timer); };
    }, []);

    useEffect(() => {
        if (!rotating) return;
        const timer = window.setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), HOLD_MS);
        return () => window.clearInterval(timer);
    }, [rotating]);

    useEffect(() => {
        publishSlide(index);
    }, [index]);

    useEffect(() => () => publishSlide(0), []);

    useEffect(() => {
        const onVisibility = () => setTabHidden(document.visibilityState === 'hidden');
        onVisibility();
        document.addEventListener('visibilitychange', onVisibility);
        return () => document.removeEventListener('visibilitychange', onVisibility);
    }, []);

    const showDots = SLIDES.length > 1 && !reduced;

    return (
        <div
            className="pe-hero-car-wrap"
            ref={wrapRef}
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
            onFocus={() => setFocused(true)}
            onBlur={(event) => {
                if (!wrapRef.current || !wrapRef.current.contains(event.relatedTarget as Node | null)) setFocused(false);
            }}
        >
            <div className="pe-hero-car-bleed">
                <div className="pe-hero-car pe-hero-car-photo">
                    {SLIDES.map((slide, i) => (
                        <picture
                            key={slide.id}
                            className={'pe-hero-slide' + (i === index ? ' is-active' : '')}
                            aria-hidden={i === index ? undefined : true}
                        >
                            {(i === 0 || laterReady) && <source type="image/webp" srcSet={slide.webp} sizes={SIZES} />}
                            <img
                                className="pe-hero-car-img"
                                src={i === 0 || laterReady ? slide.jpg.split(' ')[0] : undefined}
                                srcSet={i === 0 || laterReady ? slide.jpg : undefined}
                                sizes={SIZES}
                                width={1200}
                                height={800}
                                style={{ objectPosition: slide.pos }}
                                loading={i === 0 ? 'eager' : 'lazy'}
                                decoding="async"
                                alt={slide.alt[lang]}
                            />
                        </picture>
                    ))}
                    <div className="pe-hero-car-fade" aria-hidden="true" />
                </div>
            </div>
            {showDots && (
                <div className="pe-hero-dots" role="group" aria-label={lang === 'ar' ? 'صور الهيرو' : 'Hero photos'}>
                    {SLIDES.map((slide, i) => (
                        <button
                            key={slide.id}
                            type="button"
                            className={'pe-hero-dot' + (i === index ? ' is-active' : '')}
                            aria-label={lang === 'ar' ? 'الصورة ' + (i + 1) + ' من ' + SLIDES.length : 'Photo ' + (i + 1) + ' of ' + SLIDES.length}
                            aria-current={i === index ? 'true' : undefined}
                            onClick={() => { setIndex(i); setChosen(true); }}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
