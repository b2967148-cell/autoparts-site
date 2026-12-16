import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink } from '@instinct/files';
import { categories, makes, products, searchSuggest } from './data';
import { Icon } from './icons';
import { useI18n } from './i18n';
import { categoryName, makeName, modelName, productName } from './localize';
import { useStore } from './store';

/* Brand mark, wordmark, header search and the site header itself. The language
   switch lives in its own module and is composed here. */
import { LangSwitch } from './lang-switch';

export function LogoMark({ size = 40 }: { size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden="true" focusable="false">
            <path fill="#e11d2e" d="M22 2.4l3.5 5.4 6.1-1.7 1.1 6.2 6.1 1.6-2.3 5.9 4.1 4.7-5.1 3.7.8 6.2-6.2.6-2.5 5.8-5.6-2.8-5.6 2.8-2.5-5.8-6.2-.6.8-6.2-5.1-3.7 4.1-4.7-2.3-5.9 6.1-1.6 1.1-6.2 6.1 1.7z" />
            <circle cx="22" cy="22" r="11.4" fill="#070c1b" />
            <path d="M16.4 27.6 22 15.2l5.6 12.4M18.7 24.1h6.6" stroke="#fff" strokeWidth="2.3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

export function Wordmark() {
    return (
        <span className="pe-logo-text"><b>Auto<i>Parts</i></b><em>Drive Better. Go Further.</em></span>
    );
}

/* --------------------------------- header --------------------------------- */

function SearchBox({ compact = false }: { compact?: boolean }) {
    const { t, lang, href, money } = useI18n();
    const { query, setQuery } = useStore();
    const [focus, setFocus] = useState(false);
    const sugg = useMemo(() => searchSuggest(query), [query]);
    const hits = sugg.products;
    const total = sugg.total;
    const kindLabel = (k: string) => k === 'oem'
        ? (lang === 'ar' ? 'رقم قطعة' : 'part no.')
        : k === 'brand'
            ? (lang === 'ar' ? 'ماركة' : 'brand')
            : k === 'fits'
                ? (lang === 'ar' ? 'تركب' : 'fits')
                : (lang === 'ar' ? 'اسم' : 'name');
    return (
        <div className={'pe-search' + (focus ? ' is-focus' : '') + (compact ? ' is-compact' : '')}>
            <Icon name="search" size={17} />
            <input
                type="search"
                value={query}
                placeholder={t('nav.search')}
                aria-label={t('nav.searchLabel')}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setFocus(true)}
                onBlur={() => window.setTimeout(() => setFocus(false), 180)}
                autoComplete="off"
            />
            {query ? (
                <button type="button" className="pe-search-clear" onClick={() => setQuery('')} aria-label={t('nav.clear')}>
                    <Icon name="close" size={13} />
                </button>
            ) : null}
            {focus && query.trim().length > 1 && (
                <div className="pe-suggest">
                    {hits.length === 0 && (
                        <p className="pe-suggest-empty">
                            {lang === 'ar' ? 'مفيش نتايج لـ «' + query + '». جرّب رقم القطعة أو اسم الماركة.' : 'No results for “' + query + '”. Try a part number or a brand.'}
                        </p>
                    )}
                    {hits.map(({ p, kind }) => (
                        <Link key={p.id} className="pe-suggest-row" to={href('/p/' + p.id)}>
                            <span className="pe-suggest-name">{productName(lang, p)}<em>{p.brand} · {p.oem}</em></span>
                            <span className={'pe-suggest-kind is-' + kind}>{kindLabel(kind)}</span>
                            <b>{money(p.price)}</b>
                        </Link>
                    ))}
                    {sugg.makes.length > 0 && (
                        <div className="pe-suggest-group">
                            <p className="pe-suggest-label">{lang === 'ar' ? 'عربيات' : 'Vehicles'}</p>
                            {sugg.makes.map((m) => (
                                <Link key={m.slug} className="pe-suggest-chip" to={href('/make/' + m.slug)} onClick={() => setQuery('')}>
                                    <Icon name="body" size={13} />{makeName(lang, m)}
                                </Link>
                            ))}
                        </div>
                    )}
                    {sugg.brands.length > 0 && (
                        <div className="pe-suggest-group">
                            <p className="pe-suggest-label">{lang === 'ar' ? 'ماركات' : 'Brands'}</p>
                            {sugg.brands.map((b) => (
                                <button key={b} type="button" className="pe-suggest-chip" onClick={() => setQuery(b)}>{b}</button>
                            ))}
                        </div>
                    )}
                    {hits.length > 0 && (
                        <Link className="pe-suggest-all" to={href('/search')}>
                            {lang === 'ar' ? 'كل النتايج' : 'All results'} ({total})<Icon name="arrow" size={14} />
                        </Link>
                    )}
                </div>
            )}
        </div>
    );
}


export function Header({ pathname }: { pathname: string }) {
    const { t, lang, href } = useI18n();
    const { count, vehicle, wish } = useStore();
    const [menu, setMenu] = useState<'cat' | 'brand' | 'mobile' | null>(null);
    const [pop, setPop] = useState(false);
    const firstCount = useRef(true);
    useEffect(() => {
        if (firstCount.current) { firstCount.current = false; return; }
        setPop(true);
        const timer = window.setTimeout(() => setPop(false), 320);
        return () => window.clearTimeout(timer);
    }, [count]);
    const mk = vehicle ? makes.find((m) => m.slug === vehicle.make) : undefined;
    const md = mk && vehicle ? mk.models.find((m) => m.slug === vehicle.model) : undefined;
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(null); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);
    return (
        <header className="pe-header">
            <div className="pe-header-inner">
                <button
                    type="button"
                    className="pe-burger"
                    aria-expanded={menu === 'mobile'}
                    aria-label={menu === 'mobile' ? t('nav.closeMenu') : t('nav.openMenu')}
                    onClick={() => setMenu(menu === 'mobile' ? null : 'mobile')}
                >
                    <span /><span /><span />
                </button>
                <Link to={href('/')} className="pe-logo" aria-label="AutoParts">
                    <span className="pe-logo-mark"><LogoMark /></span>
                    <Wordmark />
                </Link>
                <nav className="pe-nav" aria-label={lang === 'ar' ? 'أقسام الموقع' : 'Site sections'}>
                    <NavLink to={href('/')} end>{t('nav.home')}</NavLink>
                    <div className={'pe-nav-drop' + (menu === 'cat' ? ' is-open' : '')} onMouseLeave={() => setMenu(null)}>
                        <button type="button" onClick={() => setMenu(menu === 'cat' ? null : 'cat')} aria-expanded={menu === 'cat'}>
                            {t('nav.categories')}<Icon name="down" size={13} />
                        </button>
                        <div className="pe-menu pe-menu-wide">
                            <div className="pe-menu-cats">
                                {categories.map((c) => (
                                    <Link key={c.slug} to={href('/c/' + c.slug)} onClick={() => setMenu(null)}>
                                        <b>{categoryName(lang, c)}</b>
                                        <span>{products.filter((p) => p.category === c.slug).length} {t('common.parts')}</span>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className={'pe-nav-drop' + (menu === 'brand' ? ' is-open' : '')} onMouseLeave={() => setMenu(null)}>
                        <button type="button" onClick={() => setMenu(menu === 'brand' ? null : 'brand')} aria-expanded={menu === 'brand'}>
                            {t('nav.brands')}<Icon name="down" size={13} />
                        </button>
                        <div className="pe-menu">
                            <div className="pe-menu-grid">
                                {makes.map((m) => (
                                    <Link key={m.slug} to={href('/make/' + m.slug)} onClick={() => setMenu(null)}>
                                        {makeName(lang, m)}<span>{lang === 'ar' ? m.nameEn : m.name}</span>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                    <NavLink to={href('/vehicle')} className={vehicle ? 'is-set' : ''}>
                        {vehicle && mk && md ? makeName(lang, mk) + ' ' + modelName(lang, vehicle.make, md) : (lang === 'ar' ? 'اختر عربيتك' : 'Your car')}
                    </NavLink>
                    <NavLink to={href('/about')}>{t('nav.about')}</NavLink>
                    <NavLink to={href('/contact')}>{t('nav.contact')}</NavLink>
                </nav>
                <SearchBox />
                <div className="pe-actions">
                    <LangSwitch pathname={pathname} />
                    <Link className="pe-cartbtn pe-wishbtn" to={href('/wishlist')} aria-label={(lang === 'ar' ? 'المفضلة' : 'Wishlist') + ', ' + wish.length}>
                        <Icon name="heart" size={19} />
                        {wish.length > 0 && <b className="pe-cartcount">{wish.length}</b>}
                    </Link>
                    <Link className="pe-cartbtn" to={href('/cart')} aria-label={t('nav.cart') + ', ' + count}>
                        <Icon name="cart" size={19} />
                        {count > 0 && <b className={'pe-cartcount' + (pop ? ' is-pop' : '')}>{count}</b>}
                    </Link>
                </div>
            </div>
            <div className={'pe-mobile-backdrop' + (menu === 'mobile' ? ' is-open' : '')} onClick={() => setMenu(null)} aria-hidden="true" />
            <div className={'pe-mobile' + (menu === 'mobile' ? ' is-open' : '')} aria-hidden={menu !== 'mobile'}>
                    <div className="pe-mobile-search"><SearchBox compact /></div>
                    <div className="pe-mobile-links">
                        <Link to={href('/')} onClick={() => setMenu(null)}>{t('nav.home')}</Link>
                        <Link to={href('/brands')} onClick={() => setMenu(null)}>{t('nav.brands')}</Link>
                        <Link to={href('/vehicle')} onClick={() => setMenu(null)}>{t('nav.vehicle')}</Link>
                        <Link to={href('/explorer')} onClick={() => setMenu(null)}>{t('nav.explorer')}</Link>
                        <Link to={href('/offers')} onClick={() => setMenu(null)}>{t('nav.offers')}</Link>
                        <Link to={href('/about')} onClick={() => setMenu(null)}>{t('nav.about')}</Link>
                        <Link to={href('/contact')} onClick={() => setMenu(null)}>{t('nav.contact')}</Link>
                    </div>
                    <p className="pe-mobile-title">{t('nav.categories')}</p>
                    <div className="pe-mobile-cats">
                        {categories.map((c) => (
                            <Link key={c.slug} to={href('/c/' + c.slug)} onClick={() => setMenu(null)}>{categoryName(lang, c)}</Link>
                        ))}
                    </div>
                    <div className="pe-mobile-lang"><LangSwitch pathname={pathname} /></div>
            </div>
        </header>
    );
}

/* --------------------------------- footer --------------------------------- */

