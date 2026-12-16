import React, { useEffect, useMemo, useState } from 'react';
import { Link } from '@instinct/files';
import { categories, products, makeBySlug, modelOf, productById, productsForVehicle } from './data';
import { useStore } from './App';
import { BrandLogo } from './brands';
import { RequestStrip } from './pages-request';
import { categoryName, makeName, modelName, productName } from './localize';
import carCutout from './photos/car-cutout.webp';
import { BANNER_IMAGE, CATEGORY_IMAGE } from './media';
import { DemoNote, Icon, PartCard, Reveal, SectionHead, WhatsAppLink, type IconName } from './ui';
import { Engine3D, ASSEMBLIES } from './engine3d';
import { HeroCinema } from './hero-cinema';
import { VehiclePanel } from './vehicle-panel';
import { useI18n } from './i18n';

/* The brand row on the home page: makes whose parts we can source to order. */
const FEATURED_MAKES: { slug: string; ar: string; en: string; to: string }[] = [
    { slug: 'bmw', ar: 'بي إم دبليو', en: 'BMW', to: '/request/bmw' },
    { slug: 'mercedes', ar: 'مرسيدس-بنز', en: 'Mercedes-Benz', to: '/request/mercedes' },
    { slug: 'audi', ar: 'أودي', en: 'Audi', to: '/request/audi' },
    { slug: 'toyota', ar: 'تويوتا', en: 'Toyota', to: '/make/toyota' },
    { slug: 'mitsubishi', ar: 'ميتسوبيشي', en: 'Mitsubishi', to: '/make/mitsubishi' },
    { slug: 'ford', ar: 'فورد', en: 'Ford', to: '/request/ford' },
];

function BrandShowcase() {
    const { lang, href } = useI18n();
    const row = FEATURED_MAKES;
    return (
        <section className="pe-section pe-brands-sec">
            <div className="pe-brandrow-head">
                <Link className="pe-brandrow-all" to={href('/brands')}>
                    {lang === 'ar' ? 'كل الماركات' : 'All brands'}
                    <Icon name="arrow" size={14} />
                </Link>
                <b>{lang === 'ar' ? 'تسوق حسب الماركة' : 'Shop by brand'}</b>
            </div>
            <ul className="pe-brandrow">
                {row.map((m) => (
                    <li key={m.slug}>
                        <Link to={href(m.to)} aria-label={lang === 'ar' ? m.ar : m.en}>
                            <BrandLogo slug={m.slug} name={m.en} height={30} />
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}

const HOME_CATS = ['engine', 'brakes', 'body', 'suspension', 'electrical', 'filters'];


function CompatBanner() {
    const { lang, href } = useI18n();
    return (
        <section className="pe-section">
            <div className="pe-compat">
                <Link className="pe-btn pe-btn-red pe-compat-btn" to={href('/vehicle')}>
                    <Icon name="car" size={17} />
                    {lang === 'ar' ? 'اختر عربيتك' : 'Choose your car'}
                </Link>
                <span className="pe-compat-trail" aria-hidden="true" />
                <div className="pe-compat-copy">
                    <span className="pe-compat-badge" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="11" fill="#22c55e" /><path d="M6.6 12.4l3.3 3.2 7-7" fill="none" stroke="#06210f" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </span>
                    <span className="pe-compat-text">
                        <b>{lang === 'ar' ? 'حدد عربيتك مرة واحدة، وشوف القطع التي تركب عليها' : 'Set your car once and see the parts that fit it'}</b>
                        <span>{lang === 'ar' ? 'اختر ماركة وموديل وسنة عربيتك، وستعرض لك القطع المتوافقة معها فقط.' : 'Pick the make, model and year, and you only see the parts that match.'}</span>
                    </span>
                </div>
                <img className="pe-compat-car" src={carCutout} alt="" loading="lazy" />
            </div>
        </section>
    );
}

function CategoryShowcase() {
    const { lang, href } = useI18n();
    const tiles = HOME_CATS.map((slug) => categories.find((c) => c.slug === slug)).filter(Boolean) as typeof categories;
    const disc = categories.find((c) => c.slug === 'brakes') ?? categories[0];
    return (
        <section className="pe-section">
            <div className="pe-cats-split">
                <div className="pe-cats-tiles">
                    {tiles.map((c) => (
                        <Link className="pe-cattile" key={c.slug} to={href('/c/' + c.slug)}>
                            <img src={categoryImage(c.slug)} alt={categoryName(lang, c)} loading="lazy" />
                            <span className="pe-cattile-name">{categoryName(lang, c)}</span>
                            <span className="pe-cattile-arrow" aria-hidden="true"><Icon name="arrow" size={13} /></span>
                        </Link>
                    ))}
                </div>
                <div className="pe-cats-panel">
                    <img className="pe-cats-panel-img" src={categoryImage(disc.slug)} alt="" loading="lazy" />
                    <div className="pe-cats-panel-copy">
                        <h2>{lang === 'ar' ? 'تسوق حسب القسم' : 'Shop by category'}</h2>
                        <p>{lang === 'ar' ? 'تصفح أقسام قطع الغيار واختر ما تحتاجه لسيارتك' : 'Browse the parts categories and pick what your car needs'}</p>
                        <Link className="pe-cats-panel-btn" to={href('/brands')}>
                            {lang === 'ar' ? 'عرض جميع الأقسام' : 'All categories'}
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}

const categoryImage = (slug: string) => CATEGORY_IMAGE[slug] ?? CATEGORY_IMAGE.brakes;

function YourCar() {
    const { lang, href } = useI18n();
    const { vehicle, add } = useStore();
    const mk = vehicle ? makeBySlug(vehicle.make) : undefined;
    const md = vehicle ? modelOf(vehicle.make, vehicle.model) : undefined;
    const items = vehicle ? productsForVehicle(vehicle.make, vehicle.model, vehicle.year).slice(0, 4) : [];
    return (
        <section className="pe-section pe-yourcar">
            <div className="pe-yourcar-copy">
                <p className="pe-kicker">{lang === 'ar' ? 'عربيتك' : 'Your car'}</p>
                <h2 className="pe-h2">
                    {vehicle && mk && md
                        ? (lang === 'ar' ? 'قطع تناسب ' + makeName(lang, mk) + ' ' + modelName(lang, vehicle.make, md) + ' ' + vehicle.year : 'Parts that fit your ' + makeName(lang, mk) + ' ' + modelName(lang, vehicle.make, md) + ' ' + vehicle.year)
                        : (lang === 'ar' ? 'حدد عربيتك مرة واحدة، وشوف القطع اللي تركب عليها' : 'Set your car once, then see only the parts that fit')}
                </h2>
                <p className="pe-sub">
                    {lang === 'ar'
                        ? 'المطابقة بالسنة والموتور من بيانات الكتالوج، مش بمجرد اسم الماركة. ولو مش متأكد، ابعت رقم الشاسيه على واتساب.'
                        : 'Matching uses the catalogue year and engine data, not just the make name. If you are unsure, send the VIN on WhatsApp.'}
                </p>
                <div className="pe-yourcar-actions">
                    <Link className="pe-btn pe-btn-red" to={href(vehicle ? '/parts' : '/vehicle')}>
                        {vehicle ? (lang === 'ar' ? 'اعرض قطع عربيتي' : 'Show parts for my car') : (lang === 'ar' ? 'اختار عربيتك' : 'Choose your vehicle')}
                        <Icon name="arrow" size={16} />
                    </Link>
                    <WhatsAppLink label={lang === 'ar' ? 'اسأل عن القطعة' : 'Ask about a part'} text={lang === 'ar' ? 'مرحبا، محتاج أعرف القطعة المناسبة لعربيتي' : 'Hello, I need help finding the right part for my car'} />
                </div>
            </div>
            <div className="pe-yourcar-media">
                {items.length > 0 ? (
                    <div className="pe-yourcar-grid">
                        {items.map((p) => <PartCard key={p.id} p={p} onAdd={add} />)}
                    </div>
                ) : (
                    <div className="pe-yourcar-empty">
                        <img src={BANNER_IMAGE} alt={lang === 'ar' ? 'عداد سرعة مضيء وعربية رياضية بخطوط ضوء' : 'A lit speedometer and a sports car with light trails'} loading="lazy" />
                        <p>{lang === 'ar' ? 'لسه مختارتش عربية. اختار الماركة والموديل والسنة وهنعرضلك القطع المطابقة بس.' : 'No vehicle picked yet. Choose make, model and year and we will show only the parts that match.'}</p>
                    </div>
                )}
            </div>
        </section>
    );
}

function GenuineVsAftermarket() {
    const { lang, href } = useI18n();
    const rows: { label: string; genuine: string; after: string }[] = lang === 'ar'
        ? [
            { label: 'المصدر', genuine: 'مصنّع معتمد أو الوكيل', after: 'مصنّعين بدلاء بترخيص' },
            { label: 'رقم القطعة', genuine: 'رقم المصنع الأصلي', after: 'رقم بديل + الرقم الأصلي المكافئ' },
            { label: 'السعر', genuine: 'أعلى', after: 'أقل، حسب الماركة' },
            { label: 'الضمان', genuine: 'من 12 لـ 18 شهر', after: 'من 3 لـ 12 شهر' },
            { label: 'الاستخدام المناسب', genuine: 'العربية الجديدة أو الحساسة', after: 'الاستخدام اليومي والصيانة الدورية' },
        ]
        : [
            { label: 'Source', genuine: 'Approved manufacturer or dealer', after: 'Licensed alternative makers' },
            { label: 'Part number', genuine: 'Original factory number', after: 'Alternative number plus the original it replaces' },
            { label: 'Price', genuine: 'Higher', after: 'Lower, depending on the brand' },
            { label: 'Warranty', genuine: '12 to 18 months', after: '3 to 12 months' },
            { label: 'Best for', genuine: 'Newer or sensitive cars', after: 'Daily use and routine service' },
        ];
    return (
        <section className="pe-section">
            <SectionHead
                kicker={lang === 'ar' ? 'اختيار واعي' : 'An informed choice'}
                title={lang === 'ar' ? 'أصلي ولا بديل؟' : 'Genuine or aftermarket?'}
                sub={lang === 'ar' ? 'الاتنين معروضين في الكتالوج، وكل قطعة مكتوب عليها مصدرها. الفرق في الفلوس والضمان، مش في الوضوح.' : 'Both are in the catalogue and every listing states its source. The difference is money and warranty, not clarity.'}
                action={{ label: lang === 'ar' ? 'اعرض القطع' : 'Browse parts', to: '/brands' }}
            />
            <div className="pe-compare">
                <div className="pe-compare-col is-genuine">
                    <h3>{lang === 'ar' ? 'قطع أصلية' : 'Genuine parts'}</h3>
                    <p>{lang === 'ar' ? 'قطعة برقم المصنع الأصلي، من مصنّع معتمد أو الوكيل.' : 'A part with its original factory number, from an approved maker or the dealer.'}</p>
                    <Link className="pe-link-arrow" to={href('/brands')}>{lang === 'ar' ? 'شوف القطع الأصلية' : 'See genuine parts'}<Icon name="arrow" size={15} /></Link>
                </div>
                <div className="pe-compare-col is-after">
                    <h3>{lang === 'ar' ? 'بدائل معتمدة' : 'Aftermarket alternatives'}</h3>
                    <p>{lang === 'ar' ? 'بدائل بترخيص، بنفس المقاس، وبفرق سعر واضح.' : 'Licensed alternatives, same dimensions, a clear price difference.'}</p>
                    <Link className="pe-link-arrow" to={href('/offers')}>{lang === 'ar' ? 'شوف العروض' : 'See offers'}<Icon name="arrow" size={15} /></Link>
                </div>
                <dl className="pe-compare-rows">
                    {rows.map((r) => (
                        <div key={r.label}><dt>{r.label}</dt><dd>{r.genuine}</dd><dd>{r.after}</dd></div>
                    ))}
                </dl>
            </div>
        </section>
    );
}

function WhyUs() {
    const { lang } = useI18n();
    const items: { icon: IconName; t: string; d: string }[] = lang === 'ar'
        ? [
            { icon: 'check', t: 'رقم OEM على كل قطعة', d: 'تراجع الرقم قبل الشراء وتقارنه باللي في عربيتك.' },
            { icon: 'truck', t: 'توصيل لكل المحافظات', d: 'من 45 جنيه للقاهرة والجيزة، وشحن مجاني فوق 3,000 جنيه.' },
            { icon: 'card', t: 'دفع عند الاستلام', d: 'تدفع للمندوب لما القطعة توصلك، من غير أي دفع أونلاين.' },
            { icon: 'shield', t: 'ضمان واسترجاع', d: '14 يوم استرجاع للقطع غير المستخدمة، وضمان حسب نوع القطعة.' },
        ]
        : [
            { icon: 'check', t: 'An OEM number on every part', d: 'Check the number before you buy and compare it with your car.' },
            { icon: 'truck', t: 'Delivery across Egypt', d: 'From EGP 45 in Cairo and Giza, free over EGP 3,000.' },
            { icon: 'card', t: 'Cash on delivery', d: 'Pay the courier when the part arrives, with no online payment.' },
            { icon: 'shield', t: 'Warranty and returns', d: '14-day returns on unused parts, warranty by part type.' },
        ];
    return (
        <section className="pe-section">
            <SectionHead kicker={lang === 'ar' ? 'ليه AutoParts' : 'Why AutoParts'} title={lang === 'ar' ? 'بنبيع القطعة ومعاها معلومتها' : 'A part and its facts, together'} />
            <div className="pe-value">
                {items.map((v, i) => (
                    <Reveal key={v.t} delay={i * 70}>
                        <div className="pe-value-card"><span><Icon name={v.icon} size={20} /></span><h3>{v.t}</h3><p>{v.d}</p></div>
                    </Reveal>
                ))}
            </div>
        </section>
    );
}

function EngineSection() {
    const { lang, href, money, num } = useI18n();
    const { add } = useStore();
    const [active, setActive] = useState(ASSEMBLIES[0].id);
    const [explode, setExplode] = useState(0.2);
    const asm = ASSEMBLIES.find((a) => a.id === active) || ASSEMBLIES[0];
    const parts = useMemo(() => asm.partIds.map((id) => productById(id)).filter((p): p is NonNullable<typeof p> => !!p), [asm]);
    return (
        <section className="pe-section pe-engine" id="engine-anatomy">
            <div className="pe-engine-head">
                <div>
                    <p className="pe-kicker">{lang === 'ar' ? 'تشريح المحرك' : 'Engine anatomy'}</p>
                    <h2 className="pe-h2">{lang === 'ar' ? 'المحرك والقطع اللي جواه، جنب بعض' : 'The engine and the parts inside it, side by side'}</h2>
                    <p className="pe-sub">
                        {lang === 'ar'
                            ? 'دوّر المحرك، كبّر، فكّكه، واضغط على أي مجموعة — هتلاقي قطع الكتالوج اللي تخصها على الناحية التانية، بالسعر والإضافة للسلة.'
                            : 'Orbit it, zoom, explode it, click any assembly: the catalogue parts that belong to it sit on the other side, priced and ready to add.'}
                    </p>
                </div>
                <Link className="pe-btn pe-btn-ghost pe-engine-open" to={href('/explorer')}>
                    {lang === 'ar' ? 'المخطط بالحجم الكامل' : 'Full explorer'}<Icon name="arrow" size={15} />
                </Link>
            </div>
            <div className="pe-engine-grid">
                <div className="pe-engine-stage">
                    <Engine3D explode={explode} selected={asm.id} onSelect={(id) => setActive(id)} label={lang === 'ar' ? 'مخطط المحرك التفاعلي' : 'Interactive engine'} />
                    <div className="pe-engine-controls">
                        <label htmlFor="pe-home-explode">{lang === 'ar' ? 'فكّك' : 'Explode'}</label>
                        <input
                            id="pe-home-explode"
                            type="range"
                            min={0}
                            max={100}
                            value={Math.round(explode * 100)}
                            onChange={(e) => setExplode(Number(e.target.value) / 100)}
                            aria-label={lang === 'ar' ? 'درجة تفكيك المحرك' : 'Engine explode amount'}
                        />
                    </div>
                    <ul className="pe-engine-rail">
                        {ASSEMBLIES.map((a) => (
                            <li key={a.id}>
                                <button type="button" className={'pe-chip' + (a.id === asm.id ? ' is-on' : '')} onClick={() => setActive(a.id)}>
                                    {lang === 'ar' ? a.ar : a.en}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
                <aside className="pe-engine-parts">
                    <p className="pe-kicker">{lang === 'ar' ? 'المجموعة' : 'Assembly'}</p>
                    <h3 className="pe-h2-sm">{lang === 'ar' ? asm.ar : asm.en}</h3>
                    <p className="pe-engine-count"><span className="pe-count" data-to={parts.length}>{num(parts.length)}</span> {lang === 'ar' ? 'قطعة في الكتالوج للمجموعة دي' : 'catalogue parts for this assembly'}</p>
                    <ul className="pe-explorer-parts">
                        {parts.map((p) => (
                            <li key={p.id}>
                                <Link to={href('/p/' + p.id)}>
                                    <b>{productName(lang, p)}</b>
                                    <em>{p.brand} · {p.oem}</em>
                                </Link>
                                <span>{money(p.price)}</span>
                                <button type="button" className="pe-btn pe-btn-ghost" onClick={() => add(p)} aria-label={(lang === 'ar' ? 'أضف ' : 'Add ') + productName(lang, p)}>
                                    <Icon name="cart" size={15} />
                                </button>
                            </li>
                        ))}
                    </ul>
                </aside>
            </div>
        </section>
    );
}

export function Home() {
    const { t, lang, num } = useI18n();
    const { add } = useStore();
    const [, setExploded] = useState(false);
    const best = useMemo(() => [...products].sort((a, b) => b.sold - a.sold).slice(0, 5), []);
    const offers = useMemo(() => products.filter((p) => p.listPrice).sort((a, b) => (b.listPrice! - b.price) - (a.listPrice! - a.price)).slice(0, 4), []);
    const recent = useMemo(() => products.slice(-8).reverse(), []);

    useEffect(() => {
        if (typeof window === 'undefined' || !window.matchMedia) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const timer = window.setTimeout(() => setExploded(true), 900);
        const back = window.setTimeout(() => setExploded(false), 5200);
        return () => { window.clearTimeout(timer); window.clearTimeout(back); };
    }, []);

    return (
        <div className="pe-page">
            <HeroCinema />
            <VehiclePanel />
            <BrandShowcase />
            <CategoryShowcase />
            <CompatBanner />
            <RequestStrip />
            <YourCar />
            <section className="pe-section">
                <SectionHead
                    kicker={lang === 'ar' ? 'الأكثر مبيعًا' : 'Best sellers'}
                    title={lang === 'ar' ? 'قطع بيطلبها الناس كل أسبوع' : 'Parts people order every week'}
                    sub={lang === 'ar' ? 'الترتيب بالكميات المباعة في بيانات الكتالوج لآخر 90 يوم.' : 'Ranked by units sold in the catalogue data for the last 90 days.'}
                    action={{ label: lang === 'ar' ? 'كل القطع' : 'All parts', to: '/search' }}
                />
                <p className="pe-demo-note">
                    <Icon name="info" size={14} />
                    {lang === 'ar'
                        ? 'بيانات تجريبية: الكميات والأسعار وأرقام OEM في هذا الكتالوج للعرض فقط، وشعار "الأكثر مبيعاً" بيتحسب من الكميات دي نفسها.'
                        : 'Demo data: the quantities, prices and OEM numbers in this catalogue are for demonstration, and the "Best seller" badge is calculated from those same quantities.'}
                </p>
                <div className="pe-grid pe-grid-5">{best.map((p) => <PartCard key={p.id} p={p} onAdd={add} top />)}</div>
            </section>
            <EngineSection />
            <GenuineVsAftermarket />
            {offers.length > 0 && (
                <section className="pe-section">
                    <SectionHead
                        kicker={lang === 'ar' ? 'عروض' : 'Offers'}
                        title={lang === 'ar' ? 'قطع بسعر أقل' : 'Parts at a lower price'}
                        sub={lang === 'ar' ? 'الخصم محسوب من سعر القائمة في بيانات الكتالوج التجريبية.' : 'The discount is calculated from the list price in the demo catalogue.'}
                        action={{ label: lang === 'ar' ? 'كل العروض' : 'All offers', to: '/offers' }}
                    />
                    <div className="pe-offers">
                        {offers.map((p) => (
                            <div className="pe-offer" key={p.id}>
                                <PartCard p={p} onAdd={add} />
                                <span className="pe-offer-tag">
                                    {lang === 'ar' ? 'وفر' : 'Save'} {num(p.listPrice! - p.price)}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>
            )}
            <section className="pe-section">
                <SectionHead
                    kicker={lang === 'ar' ? 'وصل حديثًا' : 'Recently added'}
                    title={lang === 'ar' ? 'آخر اللي ضفناه للكتالوج' : 'The newest listings'}
                    action={{ label: lang === 'ar' ? 'اعرض الكل' : 'View all', to: '/search' }}
                />
                <div className="pe-grid pe-grid-4">{recent.slice(0, 4).map((p) => <PartCard key={p.id} p={p} onAdd={add} />)}</div>
            </section>
            <WhyUs />
            <section className="pe-section">
                <div className="pe-cta-band">
                    <div>
                        <h3>{lang === 'ar' ? 'محتاج مساعدة في اختيار القطعة؟' : 'Need help choosing a part?'}</h3>
                        <p>{lang === 'ar' ? 'ابعتلنا صورة رخصة العربية أو رقم الشاسيه على واتساب، ونحددلك القطعة الصح.' : 'Send a photo of the car licence or the VIN on WhatsApp and we will pin down the right part.'}</p>
                    </div>
                    <WhatsAppLink label={t('common.askWhatsapp')} text={lang === 'ar' ? 'مرحبا، محتاج أعرف القطعة المناسبة لعربيتي' : 'Hello, I need help finding the right part for my car'} />
                </div>
                <DemoNote />
            </section>
        </div>
    );
}
