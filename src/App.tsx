import React, { useEffect } from 'react';
import { FileCard, useLocation } from '@instinct/files';
import { LangProvider, langFromPath } from './i18n';
import { StoreProvider } from './store';
import { Header } from './header';
import { Footer } from './footer';
import { Meta, AppRoutes } from './router';
import { startMotion, motionOff } from './motion';

/* The shell: language from the path, the shared store, the document head, the
   header and footer around the routed page, and the two effects that belong to
   the frame rather than to any page — the reveal observer and the scroll-driven
   progress bar, header compaction and compatibility-strip parallax. */

export { useStore } from './store';
export { LogoMark } from './header';
export type { Vehicle, CartLine, OrderItem, Order, Store } from './store';

/* Scroll feedback for the frame. Kept out of the route components so a page
   change never re-registers a scroll listener more than once. */
function useScrollFx(pathname: string) {
    useEffect(() => {
        if (motionOff()) return;
        let raf = 0;
        const bar = document.querySelector('.pe-progress') as HTMLElement | null;
        const header = document.querySelector('.pe-header') as HTMLElement | null;
        const compat = document.querySelector('.pe-compat') as HTMLElement | null;
        const car = document.querySelector('.pe-compat-car') as HTMLElement | null;
        const trail = document.querySelector('.pe-compat-trail') as HTMLElement | null;
        const wide = typeof window.matchMedia === 'function' && window.matchMedia('(min-width: 761px)').matches;
        const update = () => {
            raf = 0;
            const y = window.scrollY || window.pageYOffset || 0;
            const span = document.documentElement.scrollHeight - window.innerHeight;
            if (bar) bar.style.transform = 'scaleX(' + (span > 0 ? Math.min(1, y / span) : 0).toFixed(4) + ')';
            if (header) header.classList.toggle('is-tight', y > 24);
            if (wide && compat && car) {
                const r = compat.getBoundingClientRect();
                if (r.bottom > -80 && r.top < window.innerHeight + 80) {
                    const p = Math.max(-1, Math.min(1, (window.innerHeight / 2 - (r.top + r.height / 2)) / window.innerHeight));
                    car.style.transform = 'translate3d(0,' + (p * -18).toFixed(2) + 'px,0)';
                    if (trail) trail.style.transform = 'translate3d(' + (p * 16).toFixed(2) + 'px,0,0)';
                }
            }
        };
        const onScroll = () => { if (!raf) raf = window.requestAnimationFrame(update); };
        window.addEventListener('scroll', onScroll, { passive: true });
        update();
        return () => { window.removeEventListener('scroll', onScroll); if (raf) window.cancelAnimationFrame(raf); };
    }, [pathname]);
}

export function App() {
    const location = useLocation() as unknown;
    const pathname = typeof location === 'string'
        ? location
        : ((location as { pathname?: string } | null)?.pathname ?? '/');
    const lang = langFromPath(pathname);
    useEffect(() => startMotion(document), [pathname]);
    useScrollFx(pathname);
    return (
        <StoreProvider>
            <LangProvider lang={lang}>
                <div className="pe-root" data-lang={lang}>
                    <div className="pe-progress" aria-hidden="true" />
                    <FileCard lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
                        <Meta pathname={pathname} lang={lang} />
                        <Header pathname={pathname} />
                        <main className="pe-main">
                            <div className="pe-route" key={pathname}>
                                <AppRoutes />
                            </div>
                        </main>
                        <Footer />
                    </FileCard>
                </div>
            </LangProvider>
        </StoreProvider>
    );
}
