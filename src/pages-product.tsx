import React, { useMemo, useState } from 'react';
import { Link, PhotoViewer } from '@instinct/files';
import { products, makeBySlug, categoryBySlug, governorates, makes, type Product } from './data';
import { Engine3D, ASSEMBLIES, PRODUCT_ASSEMBLY } from './engine3d';
import { useStore } from './App';
import { Breadcrumbs, DemoNote, Icon, PartCard, StockPill, WhatsAppLink } from './ui';
import { categoryName, makeName, modelName, productAlt, productDesc, productImage, productName, specLabel, specValue, warrantyText } from './localize';
import { DESC_EN } from './i18n-product';
import { useI18n } from './i18n';

export function ProductPage({ product }: { product: Product }) {
    const { t, lang, href, money, num } = useI18n();
    const { add, vehicle, setVehicle } = useStore();
    const [qty, setQty] = useState(1);
    const [added, setAdded] = useState(false);
    const [zoom, setZoom] = useState(false);
    const [view, setView] = useState<'photo' | '3d'>('photo');
    const addNow = () => { add(product, qty); setAdded(true); window.setTimeout(() => setAdded(false), 4000); };
    const cat = categoryBySlug(product.category);
    const asm = useMemo(() => ASSEMBLIES.find((a) => a.id === PRODUCT_ASSEMBLY[product.id]), [product]);
    const genuine = makes.some((m) => m.name === product.brand || m.nameEn === product.brand);
    const name = productName(lang, product);
    const alts = useMemo(() => products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4), [product]);
    const related = useMemo(() => products.filter((p) => p.category !== product.category && p.fitsAll).slice(0, 4), [product]);
    const mk = vehicle ? makeBySlug(vehicle.make) : undefined;
    const md = vehicle && mk ? mk.models.find((m) => m.slug === vehicle.model) : undefined;
    const fitList = product.fitsAll ? [] : product.fits.map((f) => {
        const m = makeBySlug(f.make);
        const mo = m?.models.find((x) => x.slug === f.model);
        return {
            key: f.make + f.model + f.from,
            make: m ? makeName(lang, m) : f.make,
            model: m && mo ? modelName(lang, f.make, mo) : f.model,
            from: f.from,
            to: f.to,
            makeSlug: f.make,
            modelSlug: f.model,
        };
    });
    /* Fitment: a part matches when the catalogue lists the visitor's make and model
   for a year inside the range, or when the part is marked universal. With no
   vehicle chosen the answer stays unknown rather than guessing "fits". */
    const fitsMine = vehicle
        ? (product.fitsAll || product.fits.some((f) => f.make === vehicle.make && f.model === vehicle.model && vehicle.year >= f.from && vehicle.year <= f.to))
        : null;
    const carLabel = mk && md && vehicle ? makeName(lang, mk) + ' ' + modelName(lang, vehicle.make, md) + ' ' + vehicle.year : '';

    return (
        <div className="pe-page pe-narrow">
            <Breadcrumbs items={[
                { label: lang === 'ar' ? 'الرئيسية' : 'Home', to: '/' },
                { label: cat ? categoryName(lang, cat) : (lang === 'ar' ? 'الكتالوج' : 'Catalogue'), to: '/c/' + product.category },
                { label: name },
            ]} />
            <DemoNote />
            <div className="pe-product">
                <div className="pe-product-media">
                    {view === '3d' && asm ? (
                        <div className="pe-media-3d">
                            <Engine3D compact explode={0} selected={asm.id} label={name} />
                        </div>
                    ) : (
                        <button type="button" className="pe-media-big" onClick={() => setZoom(true)} aria-label={lang === 'ar' ? 'كبّر صورة القطعة' : 'Zoom the part photo'}>
                            <img src={productImage(product)} alt={productAlt(lang, product, cat)} width="860" height="860" />
                            <span className="pe-media-oem" dir="ltr">{product.oem}</span>
                            <span className="pe-media-zoom"><Icon name="search" size={16} /></span>
                        </button>
                    )}
                    <div className="pe-thumbs">
                        <button type="button" className={'pe-thumb' + (view === 'photo' ? ' is-on' : '')} onClick={() => setView('photo')} aria-pressed={view === 'photo'}>
                            <img src={productImage(product)} alt={productAlt(lang, product, cat)} loading="lazy" />
                            <span>{lang === 'ar' ? 'صورة القطعة' : 'Part photo'}</span>
                        </button>
                        {asm ? (
                            <button type="button" className={'pe-thumb pe-thumb-3d' + (view === '3d' ? ' is-on' : '')} onClick={() => setView('3d')} aria-pressed={view === '3d'}>
                                <span className="pe-thumb-badge">3D</span>
                                <span>{lang === 'ar' ? asm.ar : asm.en}</span>
                            </button>
                        ) : null}
                    </div>
                    <p className="pe-media-note">
                        {lang === 'ar'
                            ? 'صورة استوديو مولّدة للقطعة دي تحديدًا، وليست صورة المورد. الصور الحقيقية بتتضاف لما يبقى فيه مصدر بيانات من مورد.'
                            : 'A studio render made for this part, not a supplier photo. Real photography arrives with a supplier data feed.'}
                        {asm
                            ? (lang === 'ar'
                                ? ' العرض ثلاثي الأبعاد متاح للقطعة دي لأنها ظاهرة في موديل المحرك المرخّص.'
                                : ' The 3D view is available for this part because it appears in the licensed engine model.')
                            : (lang === 'ar'
                                ? ' مفيش عرض ثلاثي الأبعاد للقطعة دي، ومش بنعرض صورة بديلة على إنها عرض حقيقي.'
                                : ' There is no 3D view for this part, and we do not pass off a substitute image as one.')}
                    </p>
                </div>
                <div className="pe-product-info">
                    <p className="pe-kicker">{cat ? categoryName(lang, cat) : ''} · {product.brand}</p>
                    <h1 className="pe-h1-sm">{name}</h1>
                    <p className="pe-product-sub">{lang === 'ar' ? product.nameEn : product.name} · <bdi>{product.oem}</bdi></p>
                    <div className="pe-rating">
                        <Icon name="star" size={15} /><b>{product.rating.toFixed(1)}</b>
                        <span>· {lang === 'ar' ? num(product.sold) + ' ' + t('common.sold') : num(product.sold) + ' ' + t('common.sold')}</span>
                        <span className="pe-demo-tag">{lang === 'ar' ? 'بيانات تجريبية' : 'demo data'}</span>
                        <StockPill stock={product.stock} />
                    </div>
                    <div className={'pe-fitmine ' + (fitsMine === null ? 'is-unknown' : fitsMine ? 'is-yes' : 'is-no')}>
                        <Icon name={fitsMine === null ? 'info' : fitsMine ? 'check' : 'close'} size={15} />
                        {fitsMine === null
                            ? (lang === 'ar' ? 'حدد عربيتك عشان نتأكد إن القطعة تركب — أو راجع جدول التوافق تحت.' : 'Set your vehicle to check the fit, or read the compatibility table below.')
                            : fitsMine
                                ? (lang === 'ar' ? 'القطعة دي تناسب ' + carLabel + ' حسب بيانات الكتالوج.' : 'This part fits your ' + carLabel + ' according to the catalogue data.')
                                : (lang === 'ar' ? 'القطعة دي مش مدرجة لعربية ' + carLabel + ' — راجع الجدول قبل الشراء.' : 'This part is not listed for your ' + carLabel + ' — check the table before buying.')}
                        {fitsMine === null && <Link className="pe-fitmine-link" to={href('/vehicle')}>{lang === 'ar' ? 'اختار عربيتك' : 'Choose your vehicle'}</Link>}
                    </div>
                    <div className="pe-buybox">
                        <div className="pe-buyrow">
                            <div className="pe-priceblock">
                                <p className="pe-price-lg">{money(product.price)}</p>
                                {product.listPrice ? <p className="pe-price-old">{money(product.listPrice)}</p> : null}
                                <p className="pe-price-note">{t('common.priceNote')}</p>
                            </div>
                            <div className="pe-qty">
                                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label={lang === 'ar' ? 'تقليل الكمية' : 'Decrease quantity'}>−</button>
                                <input value={qty} readOnly aria-label={t('common.qty')} />
                                <button type="button" onClick={() => setQty((q) => Math.min(9, q + 1))} aria-label={lang === 'ar' ? 'زيادة الكمية' : 'Increase quantity'}>+</button>
                            </div>
                        </div>
                        <div className="pe-buyactions">
                            <button type="button" className="pe-btn pe-btn-primary" disabled={product.stock === 'out'} onClick={addNow}>
                                <Icon name={added ? 'check' : 'cart'} size={18} />
                                {product.stock === 'out' ? t('common.out') : added ? t('common.added') : t('common.add')}
                            </button>
                            <Link className={'pe-btn pe-btn-soft' + (product.stock === 'out' ? ' is-off' : '')} to={href('/checkout')} onClick={(e) => { if (product.stock === 'out') { e.preventDefault(); return; } add(product, qty); }}>
                                {lang === 'ar' ? 'اشترى دلوقتي' : 'Buy now'}
                            </Link>
                        </div>
                        {added && (
                            <p className="pe-added">
                                <Icon name="check" size={15} />
                                {lang === 'ar' ? ' اتضافت ' + qty + ' قطعة للسلة. ' : ' ' + qty + ' added to the cart. '}
                                <Link to={href('/cart')}>{lang === 'ar' ? 'اعرض السلة' : 'View cart'}</Link>
                            </p>
                        )}
                        <ul className="pe-buyperks">
                            <li><Icon name="truck" size={15} />{lang === 'ar' ? ' توصيل ٢–٥ أيام عمل حسب المحافظة' : ' Delivery in 2 to 5 working days by governorate'}</li>
                            <li><Icon name="card" size={15} />{lang === 'ar' ? ' الدفع عند الاستلام' : ' Cash on delivery'}</li>
                            <li><Icon name="shield" size={15} />{lang === 'ar' ? ' استرجاع ١٤ يوم للقطع غير المستخدمة' : ' 14-day returns on unused parts'}</li>
                        </ul>
                    </div>
                    <div className="pe-desc">{productDesc(lang, product, DESC_EN)}</div>
                    <div className="pe-media-facts">
                        <div><span>{t('common.partNumber')}</span><b dir="ltr">{product.oem}</b></div>
                        <div><span>{t('common.brand')}</span><b>{product.brand}</b></div>
                        <div><span>{t('common.category')}</span><b>{cat ? categoryName(lang, cat) : ''}</b></div>
                        <div><span>{t('common.warranty')}</span><b>{warrantyText(lang, product.warranty)}</b></div>
                    </div>
                    <div className="pe-fit-block">
                        <h2 className="pe-h2-sm">{lang === 'ar' ? 'التركيب والتوافق' : 'Fitment and compatibility'}</h2>
                        {product.fitsAll ? (
                            <p className="pe-note pe-note-in">
                                {lang === 'ar'
                                    ? 'قطعة عامة تناسب معظم الموديلات. راجع المقاس أو المواصفة قبل الشراء، أو كلّمنا على واتساب للتأكيد.'
                                    : 'A universal part that fits most models. Check the size or specification before buying, or message us on WhatsApp to confirm.'}
                            </p>
                        ) : (
                            <div className="pe-fit-table">
                                <div className="pe-fit-head">
                                    <span>{t('common.make')}</span><span>{t('common.model')}</span><span>{lang === 'ar' ? 'سنين الصنع' : 'Years'}</span><span />
                                </div>
                                {fitList.map((f) => (
                                    <div className="pe-fit-row" key={f.key}>
                                        <span>{f.make}</span>
                                        <span>{f.model}</span>
                                        <span dir="ltr">{f.from}–{f.to}</span>
                                        <button type="button" className="pe-chip" onClick={() => setVehicle({ make: f.makeSlug, model: f.modelSlug, year: f.to, engine: '' })}>
                                            {t('common.pick')}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                        <p className="pe-note">
                            {lang === 'ar'
                                ? 'التوافق مبني على بيانات الموديل والسنة في الكتالوج التجريبي. إحنا مش بنتحقق من رقم الشاسيه، فلو عربيتك في آخر سنة موديل أو بمحرك مختلف، أكد معانا على واتساب.'
                                : 'Compatibility uses the demo catalogue model and year data. We do not run a VIN check, so if your car is a late model year or a different engine, confirm with us on WhatsApp.'}
                        </p>
                    </div>
                </div>
            </div>

            <section className="pe-section-sm">
                <h2 className="pe-h2-sm">{lang === 'ar' ? 'المواصفات' : 'Specifications'}</h2>
                <dl className="pe-specs">
                    {product.specs.map((s) => (
                        <div key={s.label}><dt>{specLabel(lang, s.label)}</dt><dd>{specValue(lang, s.value)}</dd></div>
                    ))}
                </dl>
            </section>

            <section className="pe-section-sm">
                <h2 className="pe-h2-sm">{lang === 'ar' ? 'التصنيف وأرقام المرجع' : 'Classification and reference numbers'}</h2>
                <dl className="pe-specs">
                    <div>
                        <dt>{lang === 'ar' ? 'التصنيف' : 'Classification'}</dt>
                        <dd>{genuine
                            ? (lang === 'ar' ? 'أصلي بعلامة صانع العربية' : 'Genuine, vehicle maker branding')
                            : (lang === 'ar' ? 'بديل تجاري · مصنّع: ' + product.brand : 'Aftermarket · made by ' + product.brand)}</dd>
                    </div>
                    <div><dt>{lang === 'ar' ? 'الحالة' : 'Condition'}</dt><dd>{lang === 'ar' ? 'جديد' : 'New'}</dd></div>
                    <div><dt>{lang === 'ar' ? 'رقم المرجع في الكتالوج' : 'Catalogue reference number'}</dt><dd dir="ltr">{product.oem}</dd></div>
                    <div><dt>{lang === 'ar' ? 'أرقام مرجع بديلة' : 'OEM cross-references'}</dt><dd>{lang === 'ar' ? 'غير متاحة' : 'Not available'}</dd></div>
                </dl>
                <p className="pe-note pe-note-in">
                    {lang === 'ar'
                        ? 'أرقام المرجع هنا بيانات تجريبية، مش من مصدر مورد. مفيش قائمة أرقام بديلة متقاطعة متصلة، فمش بنعرض أرقام مش متحقق منها ولا بنقول إن رقم يخص ماركة تانية.'
                        : 'Reference numbers here are demo values, not a supplier feed. No cross-reference list is connected, so we show no unverified numbers and claim no number belongs to another brand.'}
                </p>
            </section>

            <section className="pe-section-sm">
                <h2 className="pe-h2-sm">{lang === 'ar' ? 'التوفر والشحن' : 'Availability and shipping'}</h2>
                <div className="pe-avail">
                    <div className="pe-avail-head">
                        <StockPill stock={product.stock} />
                        <b>{product.stock === 'out'
                            ? (lang === 'ar' ? 'غير متوفر حاليًا — سجّل اهتمامك ونبلّغك' : 'Out of stock — register interest and we will tell you')
                            : product.stock === 'low'
                                ? (lang === 'ar' ? 'الكمية محدودة — اطلب قبل ما تخلص' : 'Low stock — order before it runs out')
                                : (lang === 'ar' ? 'متاح للشحن من مخزن القاهرة' : 'In stock and shipping from the Cairo warehouse')}</b>
                    </div>
                    <ul className="pe-avail-list">
                        <li><Icon name="truck" size={15} />{lang === 'ar' ? 'الشحن بيتم في يوم عمل بعد تأكيد الطلب' : 'Dispatched within one working day of confirmation'}</li>
                        <li><Icon name="card" size={15} />{lang === 'ar' ? 'الدفع عند الاستلام لكل المحافظات' : 'Cash on delivery in every governorate'}</li>
                        <li><Icon name="shield" size={15} />{lang === 'ar' ? 'استرجاع ١٤ يوم للقطع غير المستخدمة في تغليفها الأصلي' : '14-day returns on unused parts in their original packaging'}</li>
                    </ul>
                </div>
                <div className="pe-fit-table pe-ship-table">
                    <div className="pe-fit-head">
                        <span>{lang === 'ar' ? 'المحافظة' : 'Governorate'}</span><span>{lang === 'ar' ? 'أيام التوصيل' : 'Delivery days'}</span><span>{lang === 'ar' ? 'الشحن' : 'Shipping'}</span><span />
                    </div>
                    {governorates.slice(0, 4).map((g) => (
                        <div className="pe-fit-row" key={g.slug}>
                            <span>{g.name}</span>
                            <span dir="ltr">{g.days}</span>
                            <span dir="ltr">{money(g.fee)}</span>
                            <span />
                        </div>
                    ))}
                </div>
                <p className="pe-note">
                    {lang === 'ar'
                        ? 'أيام الشحن والأسعار دي أمثلة تجريبية لكل المحافظات. التكلفة النهائية بتتحسب في صفحة الدفع حسب المحافظة اللي تختارها.'
                        : 'Shipping days and fees are demo values for every governorate. The final cost is calculated at checkout from the governorate you pick.'}
                </p>
            </section>

            <section className="pe-section-sm">
                <h2 className="pe-h2-sm">{lang === 'ar' ? 'تقييمات العملاء' : 'Customer reviews'}</h2>
                <div className="pe-reviews-empty">
                    <p>{lang === 'ar'
                        ? 'مفيش تقييمات عملاء حقيقية متصلة بالقطعة دي. الرقم اللي فوق تجريبي من بيانات الكتالوج، مش تقييم حد اشترى.'
                        : 'No real customer reviews are connected for this part. The number above is a demo catalogue value, not a review from someone who bought it.'}</p>
                    <p className="pe-note">{lang === 'ar'
                        ? 'التقييمات بتظهر هنا بس لما يبقى فيه مصدر تقييمات حقيقي مربوط بالمتجر.'
                        : 'Reviews appear here only once a real review source is connected to the store.'}</p>
                </div>
            </section>

            <section className="pe-section-sm">
                <div className="pe-sechead">
                    <div>
                        <h2 className="pe-h2-sm">{lang === 'ar' ? 'بدائل في نفس القسم' : 'Alternatives in this category'}</h2>
                        <p className="pe-sub">{lang === 'ar' ? 'قطع تانية بتعمل نفس الشغل، بماركات وأسعار مختلفة.' : 'Other parts that do the same job, at different brands and prices.'}</p>
                    </div>
                </div>
                <div className="pe-altlist">
                    {alts.map((a) => (
                        <Link key={a.id} className="pe-alt" to={href('/p/' + a.id)}>
                            <img className="pe-alt-thumb" src={productImage(a)} alt={productAlt(lang, a)} loading="lazy" />
                            <span className="pe-alt-body"><b>{productName(lang, a)}</b><em>{a.brand} · {a.oem}</em></span>
                            <span className="pe-alt-price">{money(a.price)}</span>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="pe-section-sm">
                <div className="pe-cta-band">
                    <div>
                        <h3>{lang === 'ar' ? 'مش متأكد إن القطعة تركب؟' : 'Not sure this part fits?'}</h3>
                        <p>{lang === 'ar' ? 'ابعت رقم الشاسيه أو صورة الرخصة على واتساب، ونتأكد لك قبل الشحن.' : 'Send the VIN or a photo of the licence on WhatsApp and we will confirm before shipping.'}</p>
                    </div>
                    <WhatsAppLink
                        text={(lang === 'ar' ? 'استفسار عن ' : 'Question about ') + name + ' (' + product.oem + ')'}
                    />
                </div>
            </section>

            <section className="pe-section-sm">
                <h2 className="pe-h2-sm">{lang === 'ar' ? 'الناس بتشتري معاها' : 'Often bought together'}</h2>
                <div className="pe-grid">{related.map((p) => <PartCard key={p.id} p={p} onAdd={add} />)}</div>
            </section>

            {zoom && (
                <PhotoViewer
                    photos={[{ src: productImage(product), alt: productAlt(lang, product, cat) }]}
                    start={0}
                    title={name}
                    detail={product.brand + ' · ' + product.oem}
                    onClose={() => setZoom(false)}
                />
            )}
        </div>
    );
}
