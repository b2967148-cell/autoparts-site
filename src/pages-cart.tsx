import React, { useState } from 'react';
import { Link } from '@instinct/files';
import { governorates, productById, FREE_SHIPPING_OVER, WHATSAPP, categories, type Product } from './data';
import { useStore, type Order, type OrderItem } from './App';
import { Breadcrumbs, DemoNote, Icon, PartCard, Placeholder } from './ui';
import { categoryName, govName, productImage, productName } from './localize';
import { useI18n, type Lang } from './i18n';

const REMOTE = ['aswan', 'redsea', 'matrouh', 'northsinai', 'southsinai', 'newvalley'];
const shippingFor = (govSlug: string, subtotal: number) => {
    const g = governorates.find((x) => x.slug === govSlug) ?? governorates[0];
    if (subtotal >= FREE_SHIPPING_OVER) return REMOTE.includes(g.slug) ? Math.round(g.fee / 2) : 0;
    return g.fee;
};


export function WishlistPage() {
    const { lang, href } = useI18n();
    const { wish, add } = useStore();
    const items = wish.map((id) => productById(id)).filter(Boolean) as Product[];
    return (
        <div className="pe-page pe-cartpage">
            <Breadcrumbs items={[{ label: lang === 'ar' ? 'الرئيسية' : 'Home', to: '/' }, { label: lang === 'ar' ? 'المفضلة' : 'Wishlist' }]} />
            <h1 className="pe-h1">{lang === 'ar' ? 'المفضلة' : 'Wishlist'}</h1>
            {items.length === 0 ? (
                <div className="pe-empty">
                    <p>{lang === 'ar' ? 'مفيش قطع محفوظة لسه. اضغط القلب على أي قطعة تحبها وهتلاقيها هنا.' : 'Nothing saved yet. Tap the heart on any part and it will show up here.'}</p>
                    <Link className="pe-btn pe-btn-red" to={href('/search')}>{lang === 'ar' ? 'اتصفح القطع' : 'Browse parts'}</Link>
                </div>
            ) : (
                <>
                    <p className="pe-lead-sm">
                        {lang === 'ar'
                            ? 'القطع دي محفوظة على الجهاز ده بس. مفيش حساب ومفيش بيانات بتطلع من جهازك.'
                            : 'These are saved on this device only. No account, and nothing leaves your device.'}
                    </p>
                    <div className="pe-grid pe-grid-4">
                        {items.map((p) => <PartCard key={p.id} p={p} onAdd={add} />)}
                    </div>
                </>
            )}
        </div>
    );
}

export function CartPage() {
    const { t, lang, href, money, num } = useI18n();
    const { cart, setQty, remove, clear } = useStore();
    const items = cart.map((l) => ({ line: l, product: productById(l.id) as Product })).filter((x) => x.product);
    const units = cart.reduce((n, l) => n + l.qty, 0);
    const subtotal = items.reduce((n, x) => n + x.product.price * x.line.qty, 0);
    const ship = subtotal === 0 ? 0 : shippingFor('cairo', subtotal);
    const remaining = Math.max(0, FREE_SHIPPING_OVER - subtotal);
    if (items.length === 0) {
        return (
            <div className="pe-page pe-narrow">
                <Breadcrumbs items={[{ label: lang === 'ar' ? 'الرئيسية' : 'Home', to: '/' }, { label: t('nav.cart') }]} />
                <div className="pe-empty pe-empty-lg">
                    <Icon name="cart" size={34} />
                    <h1 className="pe-h1-sm">{lang === 'ar' ? 'السلة فاضية' : 'Your cart is empty'}</h1>
                    <p>{lang === 'ar' ? 'لسه مضفتش حاجة. ابدأ من ماركة عربيتك أو من الأقسام.' : 'Nothing added yet. Start from your car brand or from a category.'}</p>
                    <div className="pe-empty-actions">
                        <Link className="pe-btn pe-btn-primary" to={href('/brands')}>{lang === 'ar' ? 'اختار ماركة' : 'Pick a brand'}</Link>
                        <Link className="pe-btn pe-btn-soft" to={href('/vehicle')}>{lang === 'ar' ? 'اختار عربيتك' : 'Choose your vehicle'}</Link>
                    </div>
                </div>
            </div>
        );
    }
    return (
        <div className="pe-page pe-narrow">
            <Breadcrumbs items={[{ label: lang === 'ar' ? 'الرئيسية' : 'Home', to: '/' }, { label: t('nav.cart') }]} />
            <DemoNote />
            <div className="pe-listhead">
                <div>
                    <h1 className="pe-h1-sm">{t('nav.cart')} ({num(units)} {units === 1 ? (lang === 'ar' ? 'قطعة' : 'part') : t('common.parts')})</h1>
                    <p className="pe-sub">{lang === 'ar' ? 'راجع القطع والكميات قبل ما تكمل للدفع.' : 'Check the parts and quantities before you check out.'}</p>
                </div>
                <button type="button" className="pe-btn pe-btn-ghost" onClick={clear}>{lang === 'ar' ? 'تفريغ السلة' : 'Empty cart'}</button>
            </div>
            <div className="pe-cart">
                <div className="pe-cart-lines">
                    {items.map(({ line, product }) => (
                        <div className="pe-cartline" key={product.id}>
                            <Link to={href('/p/' + product.id)} className="pe-cartline-img">
                                <img src={productImage(product)} alt={productName(lang, product)} loading="lazy" />
                            </Link>
                            <div className="pe-cartline-body">
                                <Link to={href('/p/' + product.id)} className="pe-cartline-name">{productName(lang, product)}</Link>
                                <p className="pe-cartline-meta">{product.brand} · <bdi>{product.oem}</bdi></p>
                                <div className="pe-cartline-controls">
                                    <div className="pe-qty">
                                        <button type="button" onClick={() => setQty(product.id, line.qty - 1)} aria-label={lang === 'ar' ? 'تقليل' : 'Decrease'}>−</button>
                                        <input value={line.qty} readOnly aria-label={t('common.qty')} />
                                        <button type="button" onClick={() => setQty(product.id, line.qty + 1)} aria-label={lang === 'ar' ? 'زيادة' : 'Increase'}>+</button>
                                    </div>
                                    <button type="button" className="pe-linkbtn" onClick={() => remove(product.id)}>{lang === 'ar' ? 'شيل' : 'Remove'}</button>
                                </div>
                            </div>
                            <div className="pe-cartline-price">
                                <b>{money(product.price * line.qty)}</b>
                                <span>{money(product.price)} {lang === 'ar' ? 'للوحدة' : 'each'}</span>
                            </div>
                        </div>
                    ))}
                </div>
                <aside className="pe-summary">
                    <h2 className="pe-h3">{lang === 'ar' ? 'ملخص الطلب' : 'Order summary'}</h2>
                    <div className="pe-sumrow"><span>{t('common.subtotal')}</span><b>{money(subtotal)}</b></div>
                    <div className="pe-sumrow"><span>{lang === 'ar' ? 'الشحن إلى القاهرة' : 'Shipping to Cairo'}</span><b>{ship === 0 ? t('common.free') : money(ship)}</b></div>
                    {remaining > 0 ? (
                        <p className="pe-summary-note">
                            {lang === 'ar' ? 'فاضل ' + money(remaining) + ' للشحن المجاني.' : money(remaining) + ' away from free shipping.'}
                        </p>
                    ) : (
                        <p className="pe-summary-note">{lang === 'ar' ? 'شحن مجاني للطلب ده.' : 'Free shipping on this order.'}</p>
                    )}
                    <div className="pe-sumrow pe-sumtotal"><span>{t('common.total')}</span><b>{money(subtotal + ship)}</b></div>
                    <Link className="pe-btn pe-btn-primary pe-btn-block" to={href('/checkout')}>
                        {lang === 'ar' ? 'كمّل للدفع' : 'Continue to checkout'}<Icon name="arrow" size={16} />
                    </Link>
                    <Link className="pe-btn pe-btn-ghost pe-btn-block" to={href('/search')}>{lang === 'ar' ? 'كمّل تسوّق' : 'Keep shopping'}</Link>
                </aside>
            </div>
        </div>
    );
}

export function Checkout() {
    const { t, lang, href, money, num, date } = useI18n();
    const { cart, clear, setOrder, vehicle } = useStore();
    const items = cart.map((l) => ({ line: l, product: productById(l.id) as Product })).filter((x) => x.product);
    const [form, setForm] = useState({ name: '', phone: '', gov: 'cairo', address: '', notes: '' });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [done, setDone] = useState(false);
    const units = cart.reduce((n, l) => n + l.qty, 0);
    const subtotal = items.reduce((n, x) => n + x.product.price * x.line.qty, 0);
    const gov = governorates.find((g) => g.slug === form.gov) ?? governorates[0];
    const ship = shippingFor(form.gov, subtotal);
    const set = (k: string, v: string) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: '' })); };
    const submit = () => {
        const next: Record<string, string> = {};
        if (form.name.trim().length < 3) next.name = lang === 'ar' ? 'اكتب الاسم بالكامل' : 'Enter your full name';
        if (!/^01[0-9]{9}$/.test(form.phone.trim())) next.phone = lang === 'ar' ? 'رقم موبايل مصري 11 رقم يبدأ بـ 01' : 'An Egyptian mobile number, 11 digits starting 01';
        if (form.address.trim().length < 8) next.address = lang === 'ar' ? 'اكتب العنوان بالتفصيل' : 'Enter the full address';
        setErrors(next);
        if (Object.keys(next).length > 0) return;
        const orderItems: OrderItem[] = items.map(({ line, product }) => ({
            id: product.id, name: productName(lang, product), brand: product.brand, oem: product.oem, price: product.price, qty: line.qty,
        }));
        setOrder({
            ref: 'AP-' + Date.now().toString(36).toUpperCase(),
            name: form.name, phone: form.phone, gov: gov.slug, govName: govName(lang, gov),
            address: form.address, notes: form.notes, items: orderItems,
            subtotal, shipping: ship, total: subtotal + ship,
            payment: lang === 'ar' ? 'الدفع عند الاستلام' : 'Cash on delivery',
            createdAt: new Date().toISOString(),
        });
        clear();
        setDone(true);
    };
    if (done) return <OrderDone />;
    if (items.length === 0) {
        return (
            <div className="pe-page pe-narrow">
                <div className="pe-empty pe-empty-lg">
                    <Icon name="cart" size={32} />
                    <h1 className="pe-h1-sm">{lang === 'ar' ? 'مفيش حاجة للدفع' : 'Nothing to check out'}</h1>
                    <Link className="pe-btn pe-btn-primary" to={href('/search')}>{lang === 'ar' ? 'ابدأ التسوق' : 'Start shopping'}</Link>
                </div>
            </div>
        );
    }
    return (
        <div className="pe-page pe-narrow">
            <Breadcrumbs items={[{ label: lang === 'ar' ? 'الرئيسية' : 'Home', to: '/' }, { label: t('nav.cart'), to: '/cart' }, { label: lang === 'ar' ? 'إتمام الطلب' : 'Checkout' }]} />
            <div className="pe-listhead">
                <div>
                    <h1 className="pe-h1-sm">{lang === 'ar' ? 'إتمام الطلب' : 'Checkout'}</h1>
                    <p className="pe-sub">{lang === 'ar' ? 'الدفع عند الاستلام، والشحن بيتحسب حسب المحافظة.' : 'Cash on delivery, with shipping calculated by governorate.'}</p>
                </div>
            </div>
            <DemoNote />
            <div className="pe-checkout">
                <div className="pe-form">
                    <h2 className="pe-h3">{lang === 'ar' ? 'بيانات التوصيل' : 'Delivery details'}</h2>
                    <div className="pe-form-grid">
                        <label className="pe-field">
                            <span className="pe-field-label">{lang === 'ar' ? 'الاسم بالكامل' : 'Full name'}</span>
                            <input value={form.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" />
                            {errors.name && <em className="pe-err">{errors.name}</em>}
                        </label>
                        <label className="pe-field">
                            <span className="pe-field-label">{lang === 'ar' ? 'رقم الموبايل' : 'Mobile number'}</span>
                            <input value={form.phone} onChange={(e) => set('phone', e.target.value)} dir="ltr" inputMode="tel" autoComplete="tel" placeholder="01012345678" />
                            {errors.phone && <em className="pe-err">{errors.phone}</em>}
                        </label>
                        <label className="pe-field">
                            <span className="pe-field-label">{lang === 'ar' ? 'المحافظة' : 'Governorate'}</span>
                            <select value={form.gov} onChange={(e) => set('gov', e.target.value)}>
                                {governorates.map((g) => <option key={g.slug} value={g.slug}>{govName(lang, g)}</option>)}
                            </select>
                        </label>
                        <label className="pe-field pe-field-wide">
                            <span className="pe-field-label">{lang === 'ar' ? 'العنوان' : 'Address'}</span>
                            <input value={form.address} onChange={(e) => set('address', e.target.value)} autoComplete="street-address" placeholder={lang === 'ar' ? 'الشارع، رقم العمارة، الدور، علامة مميزة' : 'Street, building number, floor, landmark'} />
                            {errors.address && <em className="pe-err">{errors.address}</em>}
                        </label>
                        <label className="pe-field pe-field-wide">
                            <span className="pe-field-label">{lang === 'ar' ? 'ملاحظات' : 'Notes'} <em>{lang === 'ar' ? 'اختياري' : 'optional'}</em></span>
                            <textarea value={form.notes} onChange={(e) => set('notes', e.target.value)} rows={2} placeholder={lang === 'ar' ? 'مثال: اتصل قبل الوصول' : 'e.g. call before arriving'} />
                        </label>
                    </div>
                    <h2 className="pe-h3">{lang === 'ar' ? 'طريقة الدفع' : 'Payment method'}</h2>
                    <div className="pe-pay">
                        <label className="pe-pay-opt is-on">
                            <input type="radio" name="pay" defaultChecked />
                            <span className="pe-pay-body">
                                <b>{lang === 'ar' ? 'الدفع عند الاستلام' : 'Cash on delivery'}</b>
                                <em>{lang === 'ar' ? 'تدفع كاش للمندوب لما توصلك القطع.' : 'Pay the courier when the parts arrive.'}</em>
                            </span>
                            <Icon name="card" size={20} />
                        </label>
                        <label className="pe-pay-opt is-off">
                            <input type="radio" name="pay" disabled />
                            <span className="pe-pay-body">
                                <b>{lang === 'ar' ? 'بطاقة أو محفظة إلكترونية' : 'Card or e-wallet'}</b>
                                <em>{lang === 'ar' ? 'غير مفعّل في النسخة الحالية من الموقع.' : 'Not enabled in this version of the site.'}</em>
                            </span>
                        </label>
                    </div>
                    <p className="pe-demo-note">
                        <Icon name="shield" size={15} />
                        {lang === 'ar' ? ' ده طلب تجريبي: مش هيتخصم فلوس ومش هيتبعت شحنة. هنعرضلك بالظبط البيانات اللي كانت هتتبعت للمتجر.' : ' This is a demo order: no money moves and nothing ships. We show exactly what would have been sent to the store.'}
                    </p>
                    {vehicle && <p className="pe-demo-note"><Icon name="user" size={15} />{lang === 'ar' ? ' في عربية محفوظة في حسابك، وهنستخدمها في تأكيد التوافق.' : ' A vehicle is saved in your session and will be used for the fitment confirmation.'}</p>}
                </div>
                <aside className="pe-summary">
                    <h2 className="pe-h3">{lang === 'ar' ? 'طلبك' : 'Your order'} ({num(units)} {units === 1 ? (lang === 'ar' ? 'قطعة' : 'part') : t('common.parts')})</h2>
                    <ul className="pe-sumitems">
                        {items.map(({ line, product }) => (
                            <li key={product.id}><span>{productName(lang, product)} × {num(line.qty)}</span><b>{money(product.price * line.qty)}</b></li>
                        ))}
                    </ul>
                    <div className="pe-sumrow"><span>{t('common.subtotal')}</span><b>{money(subtotal)}</b></div>
                    <div className="pe-sumrow"><span>{lang === 'ar' ? 'الشحن إلى ' : 'Shipping to '}{govName(lang, gov)}</span><b>{ship === 0 ? t('common.free') : money(ship)}</b></div>
                    <div className="pe-sumrow"><span>{lang === 'ar' ? 'مدة التوصيل' : 'Delivery time'}</span><b>{num(gov.days)} {t('common.workingDays')}</b></div>
                    <div className="pe-sumrow pe-sumtotal"><span>{lang === 'ar' ? 'الإجمالي المطلوب عند الاستلام' : 'Total due on delivery'}</span><b>{money(subtotal + ship)}</b></div>
                    <button type="button" className="pe-btn pe-btn-primary pe-btn-block" onClick={submit}>
                        {lang === 'ar' ? 'تأكيد الطلب (تجريبي)' : 'Place demo order'}<Icon name="check" size={16} />
                    </button>
                    <p className="pe-summary-note">{lang === 'ar' ? 'بالضغط بتوافق على سياسة الاسترجاع والضمان.' : 'By placing it you accept the returns and warranty policy.'}</p>
                    <p className="pe-summary-note">{date(new Date().toISOString())}</p>
                </aside>
            </div>
        </div>
    );
}

/* The message that goes to WhatsApp when an order is placed. It has to be the whole
   order: every line with its part number and quantity, unit and line price, the
   totals, the delivery address, the phone and the payment method. */
export function buildOrderMessage(order: Order, lang: Lang): string {
    const ar = lang === 'ar';
    const egp = (n: number) => n.toLocaleString('en-US') + (ar ? ' ج.م' : ' EGP');
    const lines: string[] = [];
    lines.push((ar ? 'طلب جديد ' : 'New order ') + order.ref);
    lines.push((ar ? 'الاسم: ' : 'Name: ') + order.name);
    lines.push((ar ? 'الموبايل: ' : 'Phone: ') + order.phone);
    lines.push((ar ? 'المحافظة: ' : 'Governorate: ') + order.govName);
    lines.push((ar ? 'العنوان: ' : 'Address: ') + order.address);
    if (order.notes) lines.push((ar ? 'ملاحظات: ' : 'Notes: ') + order.notes);
    lines.push('');
    lines.push(ar ? 'القطع:' : 'Items:');
    order.items.forEach((it, i) => {
        lines.push(
            (i + 1) + ') ' + it.name + ' — ' + it.brand + ' — ' + (ar ? 'رقم القطعة ' : 'part no. ') + it.oem +
            ' — ' + (ar ? 'الكمية ' : 'qty ') + it.qty +
            ' — ' + (ar ? 'سعر القطعة ' : 'unit ') + egp(it.price) +
            ' — ' + (ar ? 'الإجمالي ' : 'line ') + egp(it.price * it.qty)
        );
    });
    lines.push('');
    lines.push((ar ? 'إجمالي القطع: ' : 'Subtotal: ') + egp(order.subtotal));
    lines.push((ar ? 'الشحن: ' : 'Delivery: ') + (order.shipping === 0 ? (ar ? 'مجاني' : 'free') : egp(order.shipping)));
    lines.push((ar ? 'الإجمالي عند الاستلام: ' : 'Total on delivery: ') + egp(order.total));
    lines.push((ar ? 'طريقة الدفع: ' : 'Payment: ') + order.payment);
    return lines.join('\n');
}

export function OrderDone() {
    const { t, lang, href, money, num, date } = useI18n();
    const { order } = useStore();
    if (!order) {
        return (
            <div className="pe-page pe-narrow">
                <div className="pe-empty pe-empty-lg">
                    <Icon name="box" size={32} />
                    <h1 className="pe-h1-sm">{lang === 'ar' ? 'مفيش طلب معمول' : 'No order placed'}</h1>
                    <p>{lang === 'ar' ? 'ابدأ من الكتالوج وضيف قطع للسلة، وبعدها كمّل للدفع.' : 'Start in the catalogue, add parts to the cart, then check out.'}</p>
                    <Link className="pe-btn pe-btn-primary" to={href('/')}>{lang === 'ar' ? 'الرئيسية' : 'Home'}</Link>
                </div>
            </div>
        );
    }
    const waText = buildOrderMessage(order, lang);
    return (
        <div className="pe-page pe-narrow">
            <div className="pe-done">
                <span className="pe-done-icon"><Icon name="check" size={26} /></span>
                <h1 className="pe-h1-sm">{lang === 'ar' ? 'الطلب اتسجل (نسخة تجريبية)' : 'Order recorded (demo)'}</h1>
                <p className="pe-sub">
                    {lang === 'ar' ? 'رقم الطلب ' : 'Order reference '}<b dir="ltr">{order.ref}</b>
                    {lang === 'ar' ? ' — دي محاكاة كاملة للي هيحصل، من غير دفع أو شحن حقيقي.' : ' — a full simulation of what would happen, with no payment or shipping.'}
                </p>
                <p className="pe-summary-note">{date(order.createdAt)}</p>
            </div>
            <div className="pe-payload">
                <h2 className="pe-h3">{lang === 'ar' ? 'البيانات اللي كانت هتتبعت للمتجر' : 'What would have been sent to the store'}</h2>
                <dl>
                    <div><dt>{lang === 'ar' ? 'الاسم' : 'Name'}</dt><dd>{order.name}</dd></div>
                    <div><dt>{lang === 'ar' ? 'الموبايل' : 'Mobile'}</dt><dd dir="ltr">{order.phone}</dd></div>
                    <div><dt>{lang === 'ar' ? 'المحافظة' : 'Governorate'}</dt><dd>{order.govName}</dd></div>
                    <div><dt>{lang === 'ar' ? 'العنوان' : 'Address'}</dt><dd>{order.address}</dd></div>
                    {order.notes && <div><dt>{lang === 'ar' ? 'ملاحظات' : 'Notes'}</dt><dd>{order.notes}</dd></div>}
                    <div><dt>{lang === 'ar' ? 'طريقة الدفع' : 'Payment'}</dt><dd>{order.payment}</dd></div>
                    <div><dt>{t('common.subtotal')}</dt><dd>{money(order.subtotal)}</dd></div>
                    <div><dt>{t('common.shipping')}</dt><dd>{order.shipping === 0 ? t('common.free') : money(order.shipping)}</dd></div>
                    <div><dt>{lang === 'ar' ? 'الإجمالي عند الاستلام' : 'Total on delivery'}</dt><dd><b>{money(order.total)}</b></dd></div>
                </dl>
                <h2 className="pe-h3">{lang === 'ar' ? 'القطع' : 'Parts'}</h2>
                <ul className="pe-payload-items">
                    {order.items.map((i) => (
                        <li key={i.id}>
                            <span>{lang === 'ar' ? i.name : i.name} <em>{i.brand} · {i.oem}</em></span>
                            <span>× {num(i.qty)}</span>
                            <b>{money(i.price * i.qty)}</b>
                        </li>
                    ))}
                </ul>
            </div>
            <div className="pe-done-actions">
                <Link className="pe-btn pe-btn-primary" to={href('/')}>{lang === 'ar' ? 'رجوع للرئيسية' : 'Back to home'}</Link>
                <a className="pe-btn pe-btn-wa" href={'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(waText)} target="_blank" rel="noreferrer">
                    <Icon name="whatsapp" size={18} />{lang === 'ar' ? 'ابعته على واتساب' : 'Send it on WhatsApp'}
                </a>
            </div>
        </div>
    );
}

export function PolicyPage({ kind }: { kind: 'shipping' | 'returns' | 'warranty' | 'about' }) {
    const { t, lang, money, num } = useI18n();
    const titles = {
        shipping: [lang === 'ar' ? 'الشحن والتوصيل' : 'Shipping and delivery'],
        returns: [lang === 'ar' ? 'الاسترجاع والاستبدال' : 'Returns and exchanges'],
        warranty: [lang === 'ar' ? 'الضمان' : 'Warranty'],
        about: [lang === 'ar' ? 'عن المتجر' : 'About the store'],
    } as const;
    const title = titles[kind][0];
    return (
        <div className="pe-page pe-narrow">
            <Breadcrumbs items={[{ label: lang === 'ar' ? 'الرئيسية' : 'Home', to: '/' }, { label: title }]} />
            <h1 className="pe-h1-sm">{title}</h1>
            {kind === 'shipping' && (
                <>
                    <p className="pe-lead-sm">
                        {lang === 'ar'
                            ? 'بنشحن لكل محافظات مصر عن طريق شركات الشحن المحلية. الشحن بيتحسب حسب المحافظة، والشحن مجاني للطلبات فوق ' + money(FREE_SHIPPING_OVER) + ' (باستثناء المحافظات البعيدة، بيبقى نصف السعر).'
                            : 'We ship to every governorate in Egypt through local couriers. Shipping is priced by governorate and free above ' + money(FREE_SHIPPING_OVER) + ' (remote governorates pay half).'}
                    </p>
                    <div className="pe-govtable">
                        <div className="pe-gov-head">
                            <span>{lang === 'ar' ? 'المحافظة' : 'Governorate'}</span>
                            <span>{lang === 'ar' ? 'سعر الشحن' : 'Shipping'}</span>
                            <span>{lang === 'ar' ? 'مدة التوصيل' : 'Delivery'}</span>
                        </div>
                        {governorates.map((g) => (
                            <div className="pe-gov-row" key={g.slug}>
                                <span>{govName(lang, g)}</span>
                                <span>{money(g.fee)}</span>
                                <span>{num(g.days)} {t('common.workingDays')}</span>
                            </div>
                        ))}
                    </div>
                    <h2 className="pe-h3">{lang === 'ar' ? 'معلومات مهمة' : 'Things to know'}</h2>
                    <ul className="pe-bullets">
                        <li>{lang === 'ar' ? 'الطلب بيتجهز خلال ٢٤ ساعة من تأكيده على الموبايل.' : 'Orders are prepared within 24 hours of the phone confirmation.'}</li>
                        <li>{lang === 'ar' ? 'مدة التوصيل بتبدأ من يوم التجهيز، ومش بنشحن يوم الجمعة.' : 'Delivery time starts from the preparation day, and we do not ship on Fridays.'}</li>
                        <li>{lang === 'ar' ? 'لو القطعة غير متوفرة بعد الطلب، بنرجعلك المبلغ كامل أو نستبدلها ببديل بعد موافقتك.' : 'If a part runs out after ordering, we refund it in full or swap it for an alternative once you agree.'}</li>
                        <li>{lang === 'ar' ? 'بنبعت رقم تتبع على واتساب أول ما الشحنة تخرج من المخزن.' : 'We send a tracking number on WhatsApp as soon as the parcel leaves the warehouse.'}</li>
                    </ul>
                </>
            )}
            {kind === 'returns' && (
                <>
                    <p className="pe-lead-sm">
                        {lang === 'ar' ? 'تقدر ترجع أو تستبدل أي قطعة خلال ١٤ يوم من الاستلام، بشرط إنها متستخدمتش وعلبتها سليمة.' : 'You can return or exchange any part within 14 days of delivery, provided it is unused and its box is intact.'}
                    </p>
                    <h2 className="pe-h3">{lang === 'ar' ? 'شروط الاسترجاع' : 'Return conditions'}</h2>
                    <ul className="pe-bullets">
                        <li>{lang === 'ar' ? 'القطعة في حالتها الأصلية، من غير آثار تركيب أو خدوش.' : 'The part is in its original condition, with no fitting marks or scratches.'}</li>
                        <li>{lang === 'ar' ? 'العلبة والتغليف والملحقات موجودة.' : 'Box, packaging and accessories are included.'}</li>
                        <li>{lang === 'ar' ? 'الزيوت والسوائل والكماليات المستخدمة مش قابلة للاسترجاع.' : 'Used oils, fluids and accessories cannot be returned.'}</li>
                        <li>{lang === 'ar' ? 'القطع الكهربائية بترجع بعد فحص فني بسيط.' : 'Electrical parts are accepted after a short technical check.'}</li>
                    </ul>
                    <h2 className="pe-h3">{lang === 'ar' ? 'إزاي ترجع' : 'How to return'}</h2>
                    <ol className="pe-steps-list">
                        <li>{lang === 'ar' ? 'كلّمنا على واتساب برقم الطلب وصورة القطعة.' : 'Message us on WhatsApp with the order number and a photo of the part.'}</li>
                        <li>{lang === 'ar' ? 'هنأكدلك قبول الطلب ونبعتلك عنوان الإرجاع.' : 'We confirm the return and send you the return address.'}</li>
                        <li>{lang === 'ar' ? 'ترجع القطعة، وبعد الفحص بنرد المبلغ أو نستبدلها.' : 'Send the part back; after the check we refund or exchange it.'}</li>
                    </ol>
                </>
            )}
            {kind === 'warranty' && (
                <>
                    <p className="pe-lead-sm">
                        {lang === 'ar' ? 'الضمان بيختلف حسب نوع القطعة والماركة. الجدول ده بيوضح المدة الافتراضية لكل قسم في الكتالوج.' : 'Warranty depends on the part type and brand. This table shows the default for each catalogue category.'}
                    </p>
                    <div className="pe-govtable">
                        <div className="pe-gov-head">
                            <span>{lang === 'ar' ? 'القسم' : 'Category'}</span>
                            <span>{lang === 'ar' ? 'الضمان' : 'Warranty'}</span>
                            <span>{lang === 'ar' ? 'ملاحظة' : 'Note'}</span>
                        </div>
                        {categories.map((c) => {
                            const months: Record<string, number> = { brakes: 12, filters: 3, suspension: 12, engine: 12, electrical: 18, body: 6, oils: 0, accessories: 6 };
                            const note = c.slug === 'oils'
                                ? (lang === 'ar' ? 'مادة استهلاكية' : 'Consumable')
                                : c.slug === 'electrical'
                                    ? (lang === 'ar' ? 'ضمان مصنع' : 'Manufacturer warranty')
                                    : (lang === 'ar' ? 'ضمان ضد عيوب الصناعة' : 'Against manufacturing defects');
                            return (
                                <div className="pe-gov-row" key={c.slug}>
                                    <span>{categoryName(lang, c)}</span>
                                    <span>{months[c.slug] ? num(months[c.slug]) + (lang === 'ar' ? ' شهر' : ' months') : (lang === 'ar' ? 'بدون' : 'None')}</span>
                                    <span>{note}</span>
                                </div>
                            );
                        })}
                    </div>
                    <p className="pe-note pe-note-in">
                        {lang === 'ar' ? 'الضمان بيغطي عيوب الصناعة فقط، ومش بيغطي التلف الناتج عن تركيب غلط أو حادثة أو استهلاك طبيعي.' : 'Warranty covers manufacturing defects only, not damage from incorrect fitting, an accident or normal wear.'}
                    </p>
                </>
            )}
            {kind === 'about' && (
                <>
                    <p className="pe-lead-sm">
                        {lang === 'ar' ? 'متجر مصري متخصص في قطع غيار السيارات، بيجمع كتالوج منظم بالموديل والسنة مع أسعار بالجنيه ودفع عند الاستلام.' : 'An Egyptian store for car parts: a catalogue organised by model and year, prices in Egyptian pounds, cash on delivery.'}
                    </p>
                    <h2 className="pe-h3">{lang === 'ar' ? 'إيه اللي بنعمله' : 'What we do'}</h2>
                    <ul className="pe-bullets">
                        <li>{lang === 'ar' ? 'كتالوج مربوط بالموديل والسنة والموتور، مش مجرد بحث بالاسم.' : 'A catalogue tied to model, year and engine, not just a name search.'}</li>
                        <li>{lang === 'ar' ? 'رقم OEM لكل قطعة، وبدائل بماركات وأسعار مختلفة.' : 'An OEM number on every part, with alternatives at other brands and prices.'}</li>
                        <li>{lang === 'ar' ? 'توصيل لكل المحافظات، والدفع عند الاستلام.' : 'Delivery to every governorate, paid on delivery.'}</li>
                        <li>{lang === 'ar' ? 'دعم على واتساب يساعدك تختار القطعة الصح قبل الشراء.' : 'WhatsApp support that helps you pick the right part before you buy.'}</li>
                    </ul>
                    <p className="pe-note pe-note-in">
                        {lang === 'ar'
                            ? 'الموقع ده نسخة تجريبية للعرض: بيانات القطع والأسعار والمخزون أمثلة مُعدّة للعرض وليست من مورد حقيقي، والطلب لا يتم ولا يتم أي دفع. صور القطع استوديو مولّدة، وموديل المحرك ثلاثي الأبعاد مرخّص تحت CC BY 4.0.'
                            : 'This is a demo site: the part data, prices and stock are display examples, not a real supplier feed, and no order or payment happens. The part images are generated studio renders, and the 3D engine model is used under CC BY 4.0.'}
                    </p>
                </>
            )}
        </div>
    );
}

export function ContactPage() {
    const { lang } = useI18n();
    const [name, setName] = useState('');
    const [msg, setMsg] = useState('');
    const text = (lang === 'ar' ? 'مرحبا، أنا ' : 'Hello, I am ') + (name || '...') + '. ' + (msg || (lang === 'ar' ? 'محتاج مساعدة في قطعة غيار.' : 'I need help with a part.'));
    return (
        <div className="pe-page pe-narrow">
            <Breadcrumbs items={[{ label: lang === 'ar' ? 'الرئيسية' : 'Home', to: '/' }, { label: lang === 'ar' ? 'تواصل معنا' : 'Contact us' }]} />
            <h1 className="pe-h1-sm">{lang === 'ar' ? 'تواصل معنا' : 'Contact us'}</h1>
            <p className="pe-lead-sm">
                {lang === 'ar' ? 'أسرع طريقة للتواصل هي واتساب. ابعتلنا صورة الرخصة أو رقم الشاسيه وبنحددلك القطعة الصح.' : 'WhatsApp is the fastest route. Send a photo of the licence or the VIN and we will pin down the right part.'}
            </p>
            <div className="pe-contact">
                <div className="pe-contact-cards">
                    <a className="pe-contact-card" href={'https://wa.me/' + WHATSAPP} target="_blank" rel="noreferrer">
                        <span><Icon name="whatsapp" size={22} /></span><b>WhatsApp</b><em dir="ltr">+20 101 790 7994</em><Placeholder />
                    </a>
                    <a className="pe-contact-card" href="tel:+201017907994">
                        <span><Icon name="phone" size={22} /></span><b>{lang === 'ar' ? 'اتصال' : 'Call'}</b><em dir="ltr">0101 790 7994</em><Placeholder />
                    </a>
                    <div className="pe-contact-card">
                        <span><Icon name="clock" size={22} /></span><b>{lang === 'ar' ? 'مواعيد العمل' : 'Opening hours'}</b>
                        <em>{lang === 'ar' ? 'السبت–الخميس، 10 ص – 8 م' : 'Sat to Thu, 10 am to 8 pm'}</em>
                    </div>
                    <div className="pe-contact-card">
                        <span><Icon name="pin" size={22} /></span><b>{lang === 'ar' ? 'المخزن' : 'Warehouse'}</b>
                        <em>{lang === 'ar' ? 'المعادي، القاهرة' : 'Maadi, Cairo'}</em><Placeholder />
                    </div>
                </div>
                <div className="pe-form">
                    <h2 className="pe-h3">{lang === 'ar' ? 'ابعت رسالة على واتساب' : 'Send a WhatsApp message'}</h2>
                    <label className="pe-field">
                        <span className="pe-field-label">{lang === 'ar' ? 'اسمك' : 'Your name'}</span>
                        <input value={name} onChange={(e) => setName(e.target.value)} />
                    </label>
                    <label className="pe-field">
                        <span className="pe-field-label">{lang === 'ar' ? 'رسالتك' : 'Your message'}</span>
                        <textarea rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder={lang === 'ar' ? 'اكتب ماركة عربيتك وموديلها والسنة، والقطعة اللي محتاجها' : 'Your make, model and year, and the part you need'} />
                    </label>
                    <a className="pe-btn pe-btn-wa pe-btn-block" href={'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text)} target="_blank" rel="noreferrer">
                        <Icon name="whatsapp" size={18} />{lang === 'ar' ? 'افتح واتساب بالرسالة' : 'Open WhatsApp with this message'}
                    </a>
                    <p className="pe-summary-note">{lang === 'ar' ? 'الرسالة بتتفتح في واتساب عندك، ومش بتتبعت من الموقع.' : 'The message opens in your WhatsApp; nothing is sent from the site.'}</p>
                </div>
            </div>
            <section className="pe-faq" id="faq">
                <h2 className="pe-h3">{lang === 'ar' ? 'أسئلة متكررة' : 'Frequently asked questions'}</h2>
                <div className="pe-faq-list">
                    {(lang === 'ar'
                        ? [
                            ['إزاي أتأكد إن القطعة تناسب عربيتي؟', 'ابحث برقم OEM اللي على القطعة القديمة، أو اختار الماركة والموديل والسنة من صفحات الكتالوج، وبعدها راجع رقم القطعة في صفحة المنتج قبل الشراء. لو لسه مش متأكد، ابعتلنا صورة الرخصة أو رقم الشاسيه على واتساب.'],
                            ['الأسعار والتوافر اللي على الموقع حقيقية؟', 'لأ. الموقع نسخة تجريبية للعرض، والأسعار والتوافر وأرقام OEM كلها بيانات تجريبية ومش أسعار بيع فعلية.'],
                            ['إيه الفرق بين القطعة الأصلية والبديلة؟', 'الأصلية بتطلع من نفس المصنع اللي بيورد للشركة المصنّعة للعربية، والبديلة بتطلع من مصنع تاني بنفس المقاس والمواصفات. الاتنين ليهم نفس رقم المرجع، والفرق عادة في السعر واسم الماركة.'],
                            ['الشحن بيوصل إمتى وبكام؟', 'التوصيل متاح لكل محافظات مصر، والرسوم والمدة بتختلف حسب المحافظة وبتظهر في صفحة الشحن والتوصيل. الأرقام المعروضة تجريبية في النسخة دي.'],
                            ['ينفع أرجّع القطعة لو مش مناسبة؟', 'شروط الاسترجاع والاستبدال مكتوبة في صفحة الاسترجاع، وضمان القطع في صفحة الضمان. راجع الصفحتين قبل الشراء.'],
                            ['إزاي أدفع؟', 'الدفع في النسخة التجريبية محاكاة: مفيش فلوس بتتخصم ومفيش شحنة بتتبعت. الموقع بيعرض بس البيانات اللي كانت هتتبعت للمتجر.'],
                        ]
                        : [
                            ['How do I know a part fits my car?', 'Search by the OEM number on the old part, or pick make, model and year in the catalogue, then check the part number on the product page before buying. If you are still unsure, send a photo of the registration or the VIN on WhatsApp.'],
                            ['Are the prices and stock real?', 'No. This site is a demo build: prices, stock and OEM numbers are display data, not real selling prices.'],
                            ['What is the difference between genuine and aftermarket?', 'A genuine part comes from the same supplier that builds for the car maker; an aftermarket part comes from another manufacturer to the same fitment and reference number. The difference is usually price and brand name.'],
                            ['How long does delivery take and what does it cost?', 'Delivery covers every governorate in Egypt; fees and timing vary by governorate and are listed on the shipping page. The figures shown in this build are demo data.'],
                            ['Can I return a part that does not fit?', 'The return and exchange terms are on the returns page, and part warranty is on the warranty page. Read both before ordering.'],
                            ['How do I pay?', 'Payment in this demo build is simulated: no money moves and nothing ships. The site only shows the details that would have been sent to the store.'],
                        ]
                    ).map(([q, a]) => (
                        <details key={q} className="pe-faq-item">
                            <summary>{q}</summary>
                            <p>{a}</p>
                        </details>
                    ))}
                </div>
            </section>
            <section className="pe-biz">
                <h2 className="pe-h3">{lang === 'ar' ? 'بيانات المتجر الرسمية' : 'Business details'}</h2>
                <p>
                    {lang === 'ar'
                        ? 'البيانات القانونية للمتجر لسه محتاجة تتضاف من صاحب المتجر. الخانات دي فاضية عن قصد، ومش هيتحط فيها أي رقم أو عنوان مخترع.'
                        : 'The store legal details still have to come from the owner. These fields are deliberately empty; no invented number or address is filled in.'}
                </p>
                <ul className="pe-biz-list">
                    <li><b>{lang === 'ar' ? 'الاسم القانوني' : 'Legal name'}</b><span>{lang === 'ar' ? 'محتاج يتضاف' : 'to be supplied'}</span></li>
                    <li><b>{lang === 'ar' ? 'السجل التجاري' : 'Commercial registration'}</b><span>{lang === 'ar' ? 'محتاج يتضاف' : 'to be supplied'}</span></li>
                    <li><b>{lang === 'ar' ? 'البطاقة الضريبية' : 'Tax card'}</b><span>{lang === 'ar' ? 'محتاج يتضاف' : 'to be supplied'}</span></li>
                    <li><b>{lang === 'ar' ? 'العنوان المسجل' : 'Registered address'}</b><span>{lang === 'ar' ? 'محتاج يتضاف' : 'to be supplied'}</span></li>
                    <li><b>{lang === 'ar' ? 'بريد إلكتروني رسمي' : 'Official email'}</b><span>{lang === 'ar' ? 'محتاج يتضاف' : 'to be supplied'}</span></li>
                </ul>
            </section>
        </div>
    );
}

export function NotFound() {
    const { lang, href } = useI18n();
    return (
        <div className="pe-page pe-narrow">
            <div className="pe-empty pe-empty-lg">
                <Icon name="search" size={32} />
                <h1 className="pe-h1-sm">{lang === 'ar' ? 'الصفحة مش موجودة' : 'Page not found'}</h1>
                <p>{lang === 'ar' ? 'الرابط اللي طلبته مش في الموقع.' : 'That link is not part of this site.'}</p>
                <div className="pe-empty-actions">
                    <Link className="pe-btn pe-btn-primary" to={href('/')}>{lang === 'ar' ? 'الرئيسية' : 'Home'}</Link>
                    <Link className="pe-btn pe-btn-soft" to={href('/brands')}>{lang === 'ar' ? 'الماركات' : 'Brands'}</Link>
                </div>
            </div>
        </div>
    );
}
