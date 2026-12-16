import React, { useMemo, useState } from 'react';
import { Link } from '@instinct/files';
import {
    categories, makes, products, productsForVehicle, makeBySlug, modelOf,
    searchProducts, categoryBySlug, productById, type Make, type Category, type Product,
} from './data';
import { useStore } from './App';
import { BrandTile, Breadcrumbs, DemoNote, Icon, PartCard, SectionHead, WhatsAppLink } from './ui';
import { BrandLogo } from './brands';
import { categoryBlurb, categoryName, engineLabel, makeName, modelName, productName } from './localize';
import { ASSEMBLIES, Engine3D, Engine3DCaption, type AssemblyId } from './engine3d';
import { useI18n } from './i18n';

/* Make, model, year and engine in that order: each step only offers what the
   catalogue actually has for the choice before it, so the visitor cannot pick a
   combination that does not exist. The selection is written to the shared store,
   which is what every fitment check on the site reads. */
export function VehiclePicker({ compact = false, onPicked }: { compact?: boolean; onPicked?: () => void }) {
    const { t, lang, href, num } = useI18n();
    const { vehicle, setVehicle } = useStore();
    const [make, setMake] = useState(vehicle?.make ?? '');
    const [model, setModel] = useState(vehicle?.model ?? '');
    const [year, setYear] = useState<number | 0>(vehicle?.year ?? 0);
    const [engine, setEngine] = useState(vehicle?.engine ?? '');
    const mk = makeBySlug(make);
    const md = mk && model ? mk.models.find((m) => m.slug === model) : undefined;
    const years = md ? Array.from({ length: md.to - md.from + 1 }, (_, i) => md.to - i) : [];
    const ready = Boolean(mk && md && year);
    const count = ready ? productsForVehicle(make, model, year).length : 0;
    const pick = () => {
        if (!ready) return;
        setVehicle({ make, model, year: Number(year), engine: engine || (md ? md.engines[0] : '') });
        onPicked?.();
    };
    return (
        <div className={'pe-picker' + (compact ? ' is-compact' : '')}>
            <div className="pe-picker-row">
                <label className="pe-pick">
                    <span>1. {t('common.make')}</span>
                    <select value={make} onChange={(e) => { setMake(e.target.value); setModel(''); setYear(0); setEngine(''); }}>
                        <option value="">{t('common.pickMake')}</option>
                        {makes.map((m) => <option key={m.slug} value={m.slug}>{makeName(lang, m)}</option>)}
                    </select>
                </label>
                <label className="pe-pick">
                    <span>2. {t('common.model')}</span>
                    <select value={model} disabled={!mk} onChange={(e) => { setModel(e.target.value); setYear(0); setEngine(''); }}>
                        <option value="">{mk ? t('common.pickModel') : t('common.pickMakeFirst')}</option>
                        {mk?.models.map((m) => <option key={m.slug} value={m.slug}>{modelName(lang, mk.slug, m)}</option>)}
                    </select>
                </label>
                <label className="pe-pick">
                    <span>3. {t('common.year')}</span>
                    <select value={year || ''} disabled={!md} onChange={(e) => setYear(Number(e.target.value))}>
                        <option value="">{md ? t('common.pickYear') : t('common.pickModelFirst')}</option>
                        {years.map((y) => <option key={y} value={y}>{y}</option>)}
                    </select>
                </label>
                <label className="pe-pick">
                    <span>4. {t('common.engine')}</span>
                    <select value={engine} disabled={!md} onChange={(e) => setEngine(e.target.value)}>
                        <option value="">{md ? t('common.allEngines') : '—'}</option>
                        {md?.engines.map((e2) => <option key={e2} value={e2}>{engineLabel(lang, e2)}</option>)}
                    </select>
                </label>
            </div>
            <div className="pe-picker-foot">
                <p className="pe-picker-count">
                    {ready
                        ? (lang === 'ar'
                            ? <>لقينا <b>{num(count)}</b> قطعة تناسب {makeName(lang, mk!)} {modelName(lang, make, md!)} {year}</>
                            : <>Found <b>{num(count)}</b> parts for your {makeName(lang, mk!)} {modelName(lang, make, md!)} {year}</>)
                        : (lang === 'ar' ? 'اختار ماركة وموديل وسنة، وإحنا نظهرلك القطع اللي تركب عليها بالظبط.' : 'Pick a make, model and year and we will show only the parts that fit.')}
                </p>
                <Link className={'pe-btn pe-btn-primary' + (ready ? '' : ' is-off')} to={href('/parts')} onClick={(e) => { if (!ready) e.preventDefault(); else pick(); }}>
                    {t('common.showParts')}<Icon name="arrow" size={16} />
                </Link>
            </div>
        </div>
    );
}

export function Brands() {
    const { lang } = useI18n();
    return (
        <div className="pe-page pe-narrow">
            <Breadcrumbs items={[{ label: lang === 'ar' ? 'الرئيسية' : 'Home', to: '/' }, { label: lang === 'ar' ? 'ماركات السيارات' : 'Car brands' }]} />
            <SectionHead
                kicker={lang === 'ar' ? 'الكتالوج' : 'Catalogue'}
                title={lang === 'ar' ? 'ماركات السيارات' : 'Car brands'}
                sub={lang === 'ar' ? 'اختار الماركة، بعدها الموديل والسنة، وشوف القطع اللي تركب عليها.' : 'Pick a make, then a model and year, and see the parts that fit.'}
            />
            <DemoNote />
            <div className="pe-brandwall is-full">{makes.map((m) => <BrandTile key={m.slug} make={m} />)}</div>
            <p className="pe-note">
                {lang === 'ar'
                    ? 'الشعارات مأخوذة من simple-icons (رخصة CC0) ومن ويكيميديا كومنز، وتُستخدم للدلالة على الماركة فقط. كل شعار علامة تجارية ملك صاحبه، والمتجر مستقل وغير تابع لأي من الشركات المصنعة.'
                    : 'Logos come from simple-icons (CC0) and Wikimedia Commons and are used only to identify the brand. Every logo is a trademark of its owner; this store is independent and not affiliated with any manufacturer.'}
            </p>
        </div>
    );
}

function ModelCard({ make, model }: { make: Make; model: Make['models'][number] }) {
    const { lang, href, num } = useI18n();
    const { setVehicle } = useStore();
    const [year, setYear] = useState(model.to);
    const years = Array.from({ length: model.to - model.from + 1 }, (_, i) => model.to - i);
    return (
        <div className="pe-model">
            <div className="pe-model-head">
                <h3>{modelName(lang, make.slug, model)}</h3>
                <span>{model.from}–{model.to}</span>
            </div>
            <p className="pe-model-engines">
                {lang === 'ar' ? 'مواتير: ' : 'Engines: '}
                {model.engines.map((e) => engineLabel(lang, e)).join(' · ')}
            </p>
            <div className="pe-model-years" role="group" aria-label={(lang === 'ar' ? 'سنة صنع ' : 'Model year ') + modelName(lang, make.slug, model)}>
                {years.map((y) => (
                    <button key={y} type="button" className={'pe-chip' + (y === year ? ' is-on' : '')} onClick={() => setYear(y)}>{num(y)}</button>
                ))}
            </div>
            <Link className="pe-btn pe-btn-soft" to={href('/parts')} onClick={() => setVehicle({ make: make.slug, model: model.slug, year, engine: model.engines[0] })}>
                {lang === 'ar' ? 'قطع ' + modelName(lang, make.slug, model) + ' ' + year : modelName(lang, make.slug, model) + ' ' + year + ' parts'}
                <Icon name="arrow" size={15} />
            </Link>
        </div>
    );
}

export function MakePage({ make }: { make: Make }) {
    const { lang, num } = useI18n();
    // Same rule the catalogue filter uses: a part counts for this make if it fits any of
    // its models, and universal parts (fitsAll) fit every make. Counting only the explicit
    // fitments left universal parts out, so the page said 50 where the filter returned 69.
    const total = products.filter((p) => p.fitsAll || p.fits.some((f) => f.make === make.slug)).length;
    return (
        <div className="pe-page pe-narrow">
            <Breadcrumbs items={[
                { label: lang === 'ar' ? 'الرئيسية' : 'Home', to: '/' },
                { label: lang === 'ar' ? 'ماركات السيارات' : 'Car brands', to: '/brands' },
                { label: makeName(lang, make) },
            ]} />
            <header className="pe-make-head">
                <div className="pe-make-mark"><BrandLogo slug={make.slug} name={make.nameEn} height={34} /></div>
                <div>
                    <h1 className="pe-h1-sm">{lang === 'ar' ? 'قطع غيار ' + makeName(lang, make) : makeName(lang, make) + ' parts'}</h1>
                    <p className="pe-sub">
                        {make.nameEn} · {num(make.models.length)} {lang === 'ar' ? 'موديل' : 'models'} · {num(total)} {lang === 'ar' ? 'قطعة تناسب موديلات ' + makeName(lang, make) : 'parts that fit ' + makeName(lang, make) + ' models'}
                    </p>
                </div>
            </header>
            <DemoNote />
            <div className="pe-modelgrid">
                {make.models.map((m) => <ModelCard key={m.slug} make={make} model={m} />)}
            </div>
            <p className="pe-note">
                {lang === 'ar'
                    ? 'اختار السنة الأول عشان نعرضلك القطع المطابقة. لو مش متأكد من السنة، كلّمنا على واتساب برقم الشاسيه.'
                    : 'Pick the year first so we can show the matching parts. If you are unsure of the year, send the VIN on WhatsApp.'}
            </p>
        </div>
    );
}

type SortKey = 'popular' | 'price-asc' | 'price-desc' | 'rating';
const SORT_KEYS: SortKey[] = ['popular', 'price-asc', 'price-desc', 'rating'];
const sortLabel = (t: (k: string) => string, k: SortKey) =>
    k === 'popular' ? t('sort.popular') : k === 'price-asc' ? t('sort.priceAsc') : k === 'price-desc' ? t('sort.priceDesc') : t('sort.rating');

export function ProductList({ items, title, sub, crumbs, initial }: { items: Product[]; title: string; sub: string; crumbs: { label: string; to?: string }[]; initial?: string }) {
    const { t, lang, num, href } = useI18n();
    const { add, vehicle } = useStore();
    const [cat, setCat] = useState(initial ?? 'all');
    const [brand, setBrand] = useState('all');
    const [sort, setSort] = useState<SortKey>('popular');
    const [onlyFit, setOnlyFit] = useState(false);
    const brands = useMemo(() => Array.from(new Set(items.map((p) => p.brand))).sort(), [items]);
    const shown = useMemo(() => {
        let list = items.filter((p) => (cat === 'all' || p.category === cat) && (brand === 'all' || p.brand === brand));
        if (onlyFit && vehicle) {
            list = list.filter((p) => p.fitsAll || p.fits.some((f) => f.make === vehicle.make && f.model === vehicle.model && vehicle.year >= f.from && vehicle.year <= f.to));
        }
        const order: Record<SortKey, (a: Product, b: Product) => number> = {
            popular: (a, b) => b.sold - a.sold,
            'price-asc': (a, b) => a.price - b.price,
            'price-desc': (a, b) => b.price - a.price,
            rating: (a, b) => b.rating - a.rating,
        };
        return [...list].sort(order[sort]);
    }, [items, cat, brand, sort, onlyFit, vehicle]);
    const catCounts = useMemo(() => {
        const map: Record<string, number> = {};
        for (const p of items) map[p.category] = (map[p.category] ?? 0) + 1;
        return map;
    }, [items]);
    const mk = vehicle ? makeBySlug(vehicle.make) : undefined;
    const md = vehicle ? modelOf(vehicle.make, vehicle.model) : undefined;
    return (
        <div className="pe-page pe-narrow">
            <Breadcrumbs items={crumbs} />
            <div className="pe-listhead">
                <div><h1 className="pe-h1-sm">{title}</h1><p className="pe-sub">{sub}</p></div>
                <p className="pe-listcount"><b>{num(shown.length)}</b> {t('common.of')} {num(items.length)} {t('common.parts')}</p>
            </div>
            <DemoNote />
            <div className="pe-filters">
                <div className="pe-filter-row" role="group" aria-label={t('common.category')}>
                    <button type="button" className={'pe-chip' + (cat === 'all' ? ' is-on' : '')} onClick={() => setCat('all')}>
                        {t('common.allCategories')} ({num(items.length)})
                    </button>
                    {categories.filter((c) => catCounts[c.slug]).map((c) => (
                        <button key={c.slug} type="button" className={'pe-chip' + (cat === c.slug ? ' is-on' : '')} onClick={() => setCat(c.slug)}>
                            {categoryName(lang, c)} ({num(catCounts[c.slug])})
                        </button>
                    ))}
                </div>
                <div className="pe-filter-row">
                    <label className="pe-select">
                        <span>{t('common.brandFilter')}</span>
                        <select value={brand} onChange={(e) => setBrand(e.target.value)}>
                            <option value="all">{t('common.allBrands')}</option>
                            {brands.map((b) => <option key={b} value={b}>{b}</option>)}
                        </select>
                    </label>
                    <label className="pe-select">
                        <span>{t('common.sort')}</span>
                        <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
                            {SORT_KEYS.map((k) => <option key={k} value={k}>{sortLabel(t, k)}</option>)}
                        </select>
                    </label>
                    {vehicle && mk && md && (
                        <button type="button" className={'pe-toggle' + (onlyFit ? ' is-on' : '')} onClick={() => setOnlyFit((v) => !v)}>
                            <span className="pe-toggle-track"><i /></span>
                            {lang === 'ar' ? 'يناسب عربيتي فقط' : 'Only parts for my car'} ({makeName(lang, mk)} {modelName(lang, vehicle.make, md)})
                        </button>
                    )}
                </div>
            </div>
            {shown.length === 0 ? (
                <div className="pe-empty">
                    <Icon name="box" size={28} />
                    <h3>{lang === 'ar' ? 'مفيش قطع بالفلتر ده' : 'No parts match these filters'}</h3>
                    <p>{lang === 'ar' ? 'جرّب تشيل فلتر الماركة أو تختار قسم تاني.' : 'Try clearing the brand filter or picking another category.'}</p>
                    <button type="button" className="pe-btn pe-btn-soft" onClick={() => { setCat('all'); setBrand('all'); setOnlyFit(false); }}>{t('common.reset')}</button>
                </div>
            ) : (
                <div className="pe-grid">{shown.map((p) => <PartCard key={p.id} p={p} onAdd={add} />)}</div>
            )}
            <p className="pe-note">{lang === 'ar' ? 'بتدور على قطعة معينة؟' : 'Looking for one part?'} <Link to={href('/search')}>{lang === 'ar' ? 'ابحث برقم OEM' : 'Search by OEM number'}</Link></p>
        </div>
    );
}

export function CategoryPage({ cat }: { cat: Category }) {
    const { lang, num } = useI18n();
    const items = products.filter((p) => p.category === cat.slug);
    return (
        <ProductList
            items={items}
            title={categoryName(lang, cat)}
            sub={categoryBlurb(lang, cat) + ' — ' + num(items.length) + (lang === 'ar' ? ' قطعة في الكتالوج.' : ' parts in the catalogue.')}
            crumbs={[
                { label: lang === 'ar' ? 'الرئيسية' : 'Home', to: '/' },
                { label: lang === 'ar' ? 'الأقسام' : 'Categories' },
                { label: categoryName(lang, cat) },
            ]}
        />
    );
}

export function PartsForVehicle() {
    const { lang, num, href } = useI18n();
    const { vehicle, setVehicle } = useStore();
    if (!vehicle) {
        return (
            <div className="pe-page pe-narrow">
                <Breadcrumbs items={[{ label: lang === 'ar' ? 'الرئيسية' : 'Home', to: '/' }, { label: lang === 'ar' ? 'اختار عربيتك' : 'Choose your vehicle' }]} />
                <div className="pe-listhead">
                    <div>
                        <h1 className="pe-h1-sm">{lang === 'ar' ? 'اختار عربيتك الأول' : 'Choose your car first'}</h1>
                        <p className="pe-sub">{lang === 'ar' ? 'محتاجين نعرف الماركة والموديل والسنة عشان نعرض القطع اللي تركب فعلًا.' : 'We need the make, model and year to show the parts that actually fit.'}</p>
                    </div>
                </div>
                <VehiclePicker />
            </div>
        );
    }
    const mk = makeBySlug(vehicle.make);
    const md = modelOf(vehicle.make, vehicle.model);
    const items = productsForVehicle(vehicle.make, vehicle.model, vehicle.year);
    return (
        <div>
            <div className="pe-vehband">
                <div>
                    <p className="pe-kicker">{lang === 'ar' ? 'عربيتك' : 'Your car'}</p>
                    <h1 className="pe-h1-sm">{mk ? makeName(lang, mk) : ''} {md && mk ? modelName(lang, vehicle.make, md) : ''} {vehicle.year}</h1>
                    <p className="pe-sub">{engineLabel(lang, vehicle.engine)} · {num(items.length)} {lang === 'ar' ? 'قطعة مطابقة' : 'matching parts'}</p>
                </div>
                <div className="pe-vehband-actions">
                    <button type="button" className="pe-btn pe-btn-soft" onClick={() => setVehicle(null)}>{lang === 'ar' ? 'غيّر العربية' : 'Change vehicle'}</button>
                    <Link className="pe-btn pe-btn-ghost" to={href('/vehicle')}>{lang === 'ar' ? 'اختار موديل تاني' : 'Pick another model'}</Link>
                </div>
            </div>
            <ProductList
                items={items}
                title={md && mk ? (lang === 'ar' ? 'قطع تناسب ' + modelName(lang, vehicle.make, md) + ' ' + vehicle.year : 'Parts for your ' + modelName(lang, vehicle.make, md) + ' ' + vehicle.year) : ''}
                sub={md && mk
                    ? (lang === 'ar'
                        ? 'كل قطعة هنا متطابقة مع ' + makeName(lang, mk) + ' ' + modelName(lang, vehicle.make, md) + ' موديل ' + md.from + '–' + md.to + '. راجع رقم OEM قبل الشراء.'
                        : 'Every part here matches the ' + makeName(lang, mk) + ' ' + modelName(lang, vehicle.make, md) + ', model years ' + md.from + '–' + md.to + '. Check the OEM number before you buy.')
                    : ''}
                crumbs={[
                    { label: lang === 'ar' ? 'الرئيسية' : 'Home', to: '/' },
                    { label: lang === 'ar' ? 'عربيتي' : 'My vehicle', to: '/vehicle' },
                    { label: (mk ? makeName(lang, mk) : '') + ' ' + (md && mk ? modelName(lang, vehicle.make, md) : '') },
                ]}
            />
        </div>
    );
}

export function SearchPage() {
    const { t, lang, num } = useI18n();
    const { query, setQuery, add } = useStore();
    const results = useMemo(() => searchProducts(query), [query]);
    const popular = lang === 'ar'
        ? ['تيل فرامل', 'فلتر زيت', 'بطارية', 'مساعد', 'زيت 5W-30', 'كشاف', 'طقم كاتينة']
        : ['brake pads', 'oil filter', 'battery', 'shock', '5W-30', 'headlight', 'timing kit'];
    return (
        <div className="pe-page pe-narrow">
            <Breadcrumbs items={[{ label: lang === 'ar' ? 'الرئيسية' : 'Home', to: '/' }, { label: lang === 'ar' ? 'نتايج البحث' : 'Search results' }]} />
            <div className="pe-searchpage">
                <h1 className="pe-h1-sm">{lang === 'ar' ? 'ابحث في الكتالوج' : 'Search the catalogue'}</h1>
                <div className="pe-searchbig">
                    <Icon name="search" size={20} />
                    <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={lang === 'ar' ? 'اسم القطعة، ماركتها، أو رقم OEM' : 'Part name, brand or OEM number'}
                        aria-label={t('nav.searchLabel')}
                        autoComplete="off"
                    />
                    {query && <button type="button" onClick={() => setQuery('')} aria-label={t('nav.clear')}><Icon name="close" size={16} /></button>}
                </div>
                <div className="pe-chips">
                    <span>{lang === 'ar' ? 'الأكثر بحثًا:' : 'Most searched:'}</span>
                    {popular.map((q) => <button key={q} type="button" className="pe-chip" onClick={() => setQuery(q)}>{q}</button>)}
                </div>
                <DemoNote />
            </div>
            {query.trim().length < 2 ? (
                <p className="pe-note">{lang === 'ar' ? 'اكتب حرفين على الأقل. البحث بيشتغل على اسم القطعة، الماركة، القسم، ورقم OEM.' : 'Type at least two characters. Search covers the part name, brand, category and OEM number.'}</p>
            ) : results.length === 0 ? (
                <div className="pe-empty">
                    <Icon name="search" size={28} />
                    <h3>{lang === 'ar' ? 'مفيش نتايج لـ «' + query + '»' : 'No results for “' + query + '”'}</h3>
                    <p>{lang === 'ar' ? 'جرّب رقم القطعة بدون شرطات، أو اسم القطعة بالعربي.' : 'Try the part number without dashes, or the part name in Arabic.'}</p>
                    <WhatsAppLink label={lang === 'ar' ? 'اسألنا على واتساب' : 'Ask us on WhatsApp'} text={(lang === 'ar' ? 'محتاج قطعة: ' : 'I need this part: ') + query} />
                </div>
            ) : (
                <>
                    <p className="pe-listcount"><b>{num(results.length)}</b> {results.length === 1 ? (lang === 'ar' ? 'نتيجة' : 'result') : t('common.results')} «{query}»</p>
                    <div className="pe-grid">{results.map((p) => <PartCard key={p.id} p={p} onAdd={add} />)}</div>
                </>
            )}
        </div>
    );
}

export function VehiclePage() {
    const { lang } = useI18n();
    const { vehicle } = useStore();
    const mk = vehicle ? makeBySlug(vehicle.make) : undefined;
    const md = vehicle ? modelOf(vehicle.make, vehicle.model) : undefined;
    const cards = lang === 'ar'
        ? [
            { icon: 'check' as const, t: 'مطابقة بالسنة', d: 'القطعة بتظهرلك لو سنتها داخل نطاق الموديل، مش لمجرد إن الماركة واحدة.' },
            { icon: 'shield' as const, t: 'بنراجع رقم OEM', d: 'كل قطعة مربوطة برقم قطعتها الأصلي، وتقدر تتأكد من الرقم قبل الشراء.' },
            { icon: 'whatsapp' as const, t: 'مش متأكد؟ اسألنا', d: 'ابعت رقم الشاسيه على واتساب وبنأكدلك القطعة قبل الشحن.' },
        ]
        : [
            { icon: 'check' as const, t: 'Matched by year', d: 'A part appears only when its year range covers your car, not just because the make matches.' },
            { icon: 'shield' as const, t: 'OEM number checked', d: 'Every part is tied to its original number, so you can check it before you buy.' },
            { icon: 'whatsapp' as const, t: 'Not sure? Ask us', d: 'Send the VIN on WhatsApp and we confirm the part before it ships.' },
        ];
    return (
        <div className="pe-page pe-narrow">
            <Breadcrumbs items={[{ label: lang === 'ar' ? 'الرئيسية' : 'Home', to: '/' }, { label: lang === 'ar' ? 'اختار عربيتك' : 'Choose your vehicle' }]} />
            <div className="pe-listhead">
                <div>
                    <h1 className="pe-h1-sm">{lang === 'ar' ? 'اختار عربيتك' : 'Choose your vehicle'}</h1>
                    <p className="pe-sub">
                        {lang === 'ar'
                            ? 'الماركة والموديل والسنة والموتور. بعدها بنعرضلك القطع اللي تركب عليها فعلًا، من غير ما تدوّر على رقم القطعة.'
                            : 'Make, model, year and engine. After that we show the parts that actually fit, without hunting for a part number.'}
                    </p>
                </div>
                {vehicle && mk && md && (
                    <p className="pe-listcount">{lang === 'ar' ? 'المحفوظ:' : 'Saved:'} <b>{makeName(lang, mk)} {modelName(lang, vehicle.make, md)} {vehicle.year}</b></p>
                )}
            </div>
            <VehiclePicker />
            <div className="pe-value pe-value-3">
                {cards.map((c) => (
                    <div className="pe-value-card" key={c.t}><span><Icon name={c.icon} size={20} /></span><h3>{c.t}</h3><p>{c.d}</p></div>
                ))}
            </div>
        </div>
    );
}

export function OffersPage() {
    const { lang, num } = useI18n();
    const { add } = useStore();
    const offers = useMemo(() => products.filter((p) => p.listPrice).sort((a, b) => (b.listPrice! - b.price) - (a.listPrice! - a.price)), []);
    return (
        <div className="pe-page pe-narrow">
            <Breadcrumbs items={[{ label: lang === 'ar' ? 'الرئيسية' : 'Home', to: '/' }, { label: lang === 'ar' ? 'العروض' : 'Offers' }]} />
            <SectionHead
                kicker={lang === 'ar' ? 'العروض' : 'Offers'}
                title={lang === 'ar' ? 'قطع بسعر أقل' : 'Parts at a lower price'}
                sub={lang === 'ar' ? num(offers.length) + ' قطعة بسعر أقل من سعر القائمة في بيانات الكتالوج التجريبية.' : num(offers.length) + ' parts below their list price in the demo catalogue.'}
            />
            <DemoNote />
            <div className="pe-grid">{offers.map((p) => <PartCard key={p.id} p={p} onAdd={add} />)}</div>
        </div>
    );
}

export function ExplorerPage() {
    const { lang, href, num, money } = useI18n();
    const { add } = useStore();
    const [selected, setSelected] = useState<AssemblyId | null>('block');
    const [explode, setExplode] = useState(0.35);
    const active = ASSEMBLIES.find((a) => a.id === selected) ?? ASSEMBLIES[0];
    const cat = categoryBySlug(active.category);
    const parts = active.partIds.map((id) => productById(id)).filter(Boolean) as Product[];
    return (
        <div className="pe-page pe-narrow">
            <Breadcrumbs items={[{ label: lang === 'ar' ? 'الرئيسية' : 'Home', to: '/' }, { label: lang === 'ar' ? 'مخطط المحرك' : 'Engine explorer' }]} />
            <SectionHead
                kicker={lang === 'ar' ? 'مخطط ثلاثي الأبعاد' : '3D anatomy'}
                title={lang === 'ar' ? 'مخطط المحرك التفاعلي' : 'Interactive engine explorer'}
                sub={lang === 'ar'
                    ? 'دوّر المشهد بالسحب، قرّب بعجلة الماوس، واضغط على أي مجموعة عشان تشوف قطعها من الكتالوج.'
                    : 'Drag to orbit, scroll to zoom, and click any assembly to see its catalogue parts.'}
            />
            <div className="pe-explorer">
                <aside className="pe-explorer-rail">
                    <p className="pe-explorer-title">{lang === 'ar' ? 'الأجزاء وتعريفها' : 'Parts and what they do'}</p>
                    <ul>
                        {ASSEMBLIES.map((a) => (
                            <li key={a.id}>
                                <button
                                    type="button"
                                    className={selected === a.id ? 'is-on' : ''}
                                    onClick={() => setSelected(selected === a.id ? null : a.id)}
                                    aria-pressed={selected === a.id}
                                >
                                    <span className="pe-explorer-rail-name">
                                        {lang === 'ar' ? a.ar : a.en}
                                        <Icon name="chevron" size={13} />
                                    </span>
                                    <em className="pe-explorer-rail-def">{lang === 'ar' ? a.defAr : a.defEn}</em>
                                </button>
                            </li>
                        ))}
                    </ul>
                    <div className="pe-explorer-zoom">
                        <label htmlFor="pe-explode">{lang === 'ar' ? 'تفكيك' : 'Explode'}</label>
                        <input
                            id="pe-explode"
                            type="range"
                            min={0}
                            max={100}
                            value={Math.round(explode * 100)}
                            onChange={(e) => setExplode(Number(e.target.value) / 100)}
                        />
                    </div>
                </aside>
                <div className="pe-explorer-stage">
                    <Engine3D explode={explode} selected={selected} onSelect={(id) => setSelected(id)} bare />
                    <Engine3DCaption />
                </div>
                <div className="pe-explorer-panel">
                    <p className="pe-kicker">{lang === 'ar' ? 'المجموعة' : 'Assembly'}</p>
                    {selected && <h2 className="pe-h2-sm">{lang === 'ar' ? active.ar : active.en}</h2>}
                    {selected && <p className="pe-explorer-def">{lang === 'ar' ? active.defAr : active.defEn}</p>}
                    {!selected && (
                        <p className="pe-explorer-pick">
                            {lang === 'ar'
                                ? 'مفيش جزء مختار دلوقتي. اضغط على أي جزء في القايمة جنب المشهد عشان تعزله وتشوف قطعه.'
                                : 'Nothing is selected. Pick a part in the list beside the stage to isolate it and see its catalogue parts.'}
                        </p>
                    )}
                    {cat && (
                        <Link className="pe-link-arrow" to={href('/c/' + cat.slug)}>
                            {lang === 'ar' ? 'كل قطع ' + categoryName(lang, cat) : 'All ' + categoryName(lang, cat)}
                            <Icon name="arrow" size={14} />
                        </Link>
                    )}
                    {selected && <ul className="pe-explorer-parts">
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
                    </ul>}
                    {selected && <p className="pe-explorer-count">{num(parts.length)} {lang === 'ar' ? 'قطعة مرتبطة بالمجموعة دي' : 'parts linked to this assembly'}</p>}
                </div>
            </div>
            <DemoNote />
        </div>
    );
}
