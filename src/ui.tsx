import React, { useEffect, useRef, useState } from 'react';
import { Link } from '@instinct/files';
import { WHATSAPP, type Product, type Make, type Stock, type Category } from './data';
import { BrandLogo } from './brands';
import { categoryName, makeName, productAlt, productImage, productName } from './localize';
import { CATEGORY_IMAGE, CATEGORY_ALT } from './media';
import { useI18n } from './i18n';

export { Icon, partIcon, catIcon, type IconName } from './icons';
import { Icon } from './icons';
import { useStore } from './App';

export function StockPill({ stock }: { stock: Stock }) {
    const { t } = useI18n();
    const label = stock === 'in' ? t('common.in') : stock === 'low' ? t('common.low') : t('common.out');
    return <span className={'pe-stock pe-stock-' + stock}><i />{label}</span>;
}

export function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
    const ref = useRef<HTMLDivElement | null>(null);
    const [seen, setSeen] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el || typeof IntersectionObserver === 'undefined') { setSeen(true); return; }
        el.classList.add('pe-armed');
        const io = new IntersectionObserver((entries) => {
            for (const e of entries) if (e.isIntersecting) { setSeen(true); io.disconnect(); }
        }, { rootMargin: '0px 0px -40px 0px' });
        io.observe(el);
        const safety = window.setTimeout(() => setSeen(true), 1600);
        return () => { io.disconnect(); window.clearTimeout(safety); };
    }, []);
    return <div ref={ref} className={'pe-reveal ' + (seen ? 'in ' : '') + className} style={delay ? { transitionDelay: delay + 'ms' } : undefined}>{children}</div>;
}

export function SectionHead({ kicker, title, sub, action, bar }: { kicker?: string; title: string; sub?: string; action?: { label: string; to: string }; bar?: boolean }) {
    const { href } = useI18n();
    return (
        <div className="pe-sechead">
            <div>
                {kicker && <p className="pe-kicker">{kicker}</p>}
                <h2 className={'pe-h2' + (bar ? ' pe-h2-bar' : '')}>{title}</h2>
                {sub && <p className="pe-sub">{sub}</p>}
            </div>
            {action && <Link className="pe-link-arrow" to={href(action.to)}>{action.label}<Icon name="arrow" size={16} /></Link>}
        </div>
    );
}

export function PartCard({ p, onAdd, top }: { p: Product; onAdd: (p: Product) => void; top?: boolean }) {
    const { t, lang, href, money } = useI18n();
    const { inWish, toggleWish } = useStore();
    const saved = inWish(p.id);
    const [added, setAdded] = useState(false);
    const name = productName(lang, p);
    const add = () => {
        onAdd(p);
        setAdded(true);
        window.setTimeout(() => setAdded(false), 2200);
    };
    return (
        <article className="pe-card">
            <button
                type="button"
                className={'pe-card-wish' + (saved ? ' is-on' : '')}
                aria-pressed={saved}
                aria-label={(saved ? (lang === 'ar' ? 'إزالة من المفضلة: ' : 'Remove from wishlist: ') : (lang === 'ar' ? 'أضف للمفضلة: ' : 'Add to wishlist: ')) + name}
                onClick={() => toggleWish(p.id)}
            >
                <Icon name="heart" size={16} />
            </button>
            <Link className="pe-card-media" to={href('/p/' + p.id)} aria-label={name}>
                <img src={productImage(p)} alt={productAlt(lang, p)} loading="lazy" width="860" height="860" />
                <span className="pe-card-shade" />
                <span className="pe-card-oem" dir="ltr">{p.oem}</span>
                {top ? <span className="pe-card-top">{lang === 'ar' ? 'الأكثر مبيعاً' : 'Best seller'}</span> : null}
            </Link>
            <div className="pe-card-body">
                <Link className="pe-card-name" to={href('/p/' + p.id)}>{name}</Link>
                <p className="pe-card-meta"><span className="pe-meta-part">{p.brand}<span className="pe-dot" /></span><bdi className="pe-meta-part">{p.oem}</bdi></p>
                <div className="pe-card-foot">
                    <div>
                        <p className="pe-price">{money(p.price)}</p>
                        {p.listPrice ? <p className="pe-price-old">{money(p.listPrice)}</p> : null}
                    </div>
                    <StockPill stock={p.stock} />
                </div>
                <button type="button" className={'pe-btn pe-btn-red pe-card-add ' + (added ? 'pe-btn-added' : '')} disabled={p.stock === 'out'} onClick={add}>
                    {p.stock === 'out' ? t('common.notify') : added ? t('common.added') : t('common.add')}
                    <Icon name={added ? 'check' : 'cart'} size={16} />
                </button>
            </div>
        </article>
    );
}

export function BrandTile({ make }: { make: Make }) {
    const { lang, href } = useI18n();
    const name = makeName(lang, make);
    return (
        <Link className="pe-brand" to={href('/make/' + make.slug)}>
            <span className="pe-brand-mark"><BrandLogo slug={make.slug} name={make.nameEn} height={40} /></span>
            <span className="pe-brand-name">{name}</span>
            <span className="pe-brand-ar">{lang === 'ar' ? make.nameEn : make.name}</span>
            <span className="pe-brand-models">{make.models.length} {lang === 'ar' ? 'موديل' : 'models'}</span>
        </Link>
    );
}

export function CatCard({ cat, count }: { cat: Category; count: number }) {
    const { lang, href, t } = useI18n();
    return (
        <Link className="pe-catcard" to={href('/c/' + cat.slug)}>
            <img src={categoryImageSrc(cat.slug)} alt={categoryName(lang, cat)} loading="lazy" />
            <span className="pe-catcard-shade" />
            <span className="pe-catcard-body">
                <span className="pe-catcard-name">{categoryName(lang, cat)}</span>
                <span className="pe-catcard-count">{count} {t('common.parts')}</span>
            </span>
            <span className="pe-catcard-go" aria-hidden="true"><Icon name="arrow" size={16} /></span>
        </Link>
    );
}

const categoryImageSrc = (slug: string) => CATEGORY_IMAGE[slug] ?? CATEGORY_IMAGE.brakes;
export const categoryAlt = (lang: 'ar' | 'en', slug: string, fallback: string) => (lang === 'ar' ? CATEGORY_ALT[slug] ?? fallback : fallback);

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
    const { t, href } = useI18n();
    return (
        <nav className="pe-crumbs" aria-label={t('common.breadcrumb')}>
            {items.map((it, i) => (
                <span key={it.label + i}>
                    {it.to ? <Link to={href(it.to)}>{it.label}</Link> : <b>{it.label}</b>}
                    {i < items.length - 1 && <Icon name="chevron" size={12} />}
                </span>
            ))}
        </nav>
    );
}

export function DemoNote({ children }: { children?: React.ReactNode }) {
    const { t } = useI18n();
    return (
        <p className="pe-demo">
            <Icon name="info" size={14} />
            <span>{children ?? t('common.demo')}</span>
        </p>
    );
}

export function Placeholder({ label }: { label?: string }) {
    const { t } = useI18n();
    return <em className="pe-ph">{label ?? t('common.placeholder')}</em>;
}

export function Field({ label, hint, children, htmlFor }: { label: string; hint?: string; children: React.ReactNode; htmlFor?: string }) {
    return (
        <label className="pe-field" htmlFor={htmlFor}>
            <span className="pe-field-label">{label}{hint && <em>{hint}</em>}</span>
            {children}
        </label>
    );
}

export function WhatsAppLink({ label, text, block }: { label?: string; text?: string; block?: boolean }) {
    const { t, lang } = useI18n();
    const message = text ?? (lang === 'ar' ? 'مرحبا، محتاج مساعدة في قطعة غيار' : 'Hello, I need help choosing a part');
    return (
        <a className={'pe-btn pe-btn-wa' + (block ? ' pe-btn-block' : '')} href={'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(message)} target="_blank" rel="noreferrer">
            <Icon name="whatsapp" size={18} />{label ?? t('common.askWhatsappShort')}
        </a>
    );
}
