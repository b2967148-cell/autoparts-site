import React from 'react';
import { Link } from '@instinct/files';
import { BrandLogo } from './brands';
import { Breadcrumbs, Icon, SectionHead, WhatsAppLink } from './ui';
import { useI18n } from './i18n';

/* Makes we source to order. There is no catalogue data for these: no prices,
   no OEM numbers, no stock. The page says exactly that and routes the shopper
   to WhatsApp with the make already in the message. */
export type RequestMake = { slug: string; name: string; nameAr: string; blurbAr: string; blurbEn: string };

export const REQUEST_MAKES: RequestMake[] = [
    { slug: 'bmw', name: 'BMW', nameAr: 'بي إم دبليو', blurbAr: 'قطع أصلية وبديلة لموديلات بي إم دبليو بالطلب', blurbEn: 'Genuine and aftermarket BMW parts, sourced to order' },
    { slug: 'mercedes', name: 'Mercedes-Benz', nameAr: 'مرسيدس-بنز', blurbAr: 'قطع مرسيدس-بنز بالطلب', blurbEn: 'Mercedes-Benz parts, sourced to order' },
    { slug: 'audi', name: 'Audi', nameAr: 'أودي', blurbAr: 'قطع أودي بالطلب', blurbEn: 'Audi parts, sourced to order' },
    { slug: 'volkswagen', name: 'Volkswagen', nameAr: 'فولكس فاجن', blurbAr: 'قطع فولكس فاجن بالطلب', blurbEn: 'Volkswagen parts, sourced to order' },
    { slug: 'porsche', name: 'Porsche', nameAr: 'بورش', blurbAr: 'قطع بورش بالطلب', blurbEn: 'Porsche parts, sourced to order' },
    { slug: 'lexus', name: 'Lexus', nameAr: 'لكزس', blurbAr: 'قطع لكزس بالطلب', blurbEn: 'Lexus parts, sourced to order' },
    { slug: 'volvo', name: 'Volvo', nameAr: 'فولفو', blurbAr: 'قطع فولفو بالطلب', blurbEn: 'Volvo parts, sourced to order' },
    { slug: 'ford', name: 'Ford', nameAr: 'فورد', blurbAr: 'قطع فورد بالطلب', blurbEn: 'Ford parts, sourced to order' },
    { slug: 'honda', name: 'Honda', nameAr: 'هوندا', blurbAr: 'قطع هوندا بالطلب', blurbEn: 'Honda parts, sourced to order' },
];

export const requestMakeBySlug = (slug: string) => REQUEST_MAKES.find((m) => m.slug === slug);

export function RequestStrip() {
    const { lang, href } = useI18n();
    return (
        <section className="pe-section pe-request-sec">
            <SectionHead
                kicker={lang === 'ar' ? 'بالطلب' : 'To order'}
                title={lang === 'ar' ? 'ماركات بنجيب قطعها بالطلب' : 'Makes we source to order'}
                sub={lang === 'ar'
                    ? 'مش كل الماركات عندنا في الكتالوج. دي ماركات بنجيب قطعها بعد ما تأكد الموديل والسنة ورقم الشاسيه على واتساب.'
                    : 'Not every make is in the catalogue. For these we source the part once the model, year and chassis number are confirmed on WhatsApp.'}
            />
            <ul className="pe-request-grid">
                {REQUEST_MAKES.map((m) => (
                    <li key={m.slug}>
                        <Link className="pe-request-tile" to={href('/request/' + m.slug)}>
                            <span className="pe-request-mark"><BrandLogo slug={m.slug} name={m.name} height={26} /></span>
                            <span className="pe-request-name">{lang === 'ar' ? m.nameAr : m.name}</span>
                            <span className="pe-request-note">{lang === 'ar' ? 'بالطلب' : 'To order'}</span>
                        </Link>
                    </li>
                ))}
            </ul>
            <p className="pe-note">
                {lang === 'ar'
                    ? 'الأسعار والمدة بتتأكد على واتساب قبل الشحن. مفيش أسعار أو أرقام OEM معلنة على الموقع لقطع الماركات دي، وكل شعار علامة تجارية ملك صاحبه والمتجر مستقل.'
                    : 'Price and lead time are confirmed on WhatsApp before shipping. No prices or OEM numbers are published on the site for these makes, and every logo is a trademark of its owner; this store is independent.'}
            </p>
        </section>
    );
}

export function MakeRequestPage({ slug }: { slug: string }) {
    const { lang, href } = useI18n();
    const make = requestMakeBySlug(slug);
    const name = make ? (lang === 'ar' ? make.nameAr : make.name) : slug;
    const en = lang !== 'ar';
    const waText = en
        ? 'Hello, I want to order a ' + (make ? make.name : slug) + ' part.\nModel: \nYear: \nChassis (VIN): \nPart or OEM number: '
        : 'مرحبا، عايز أطلب قطعة ' + name + '.\nالموديل: \nالسنة: \nرقم الشاسيه: \nاسم القطعة أو رقم OEM: ';

    if (!make) {
        return (
            <div className="pe-page pe-narrow">
                <Breadcrumbs items={[{ label: en ? 'Home' : 'الرئيسية', to: '/' }, { label: en ? 'To order' : 'بالطلب', to: '/request' }]} />
                <SectionHead title={en ? 'This make is not listed' : 'الماركة دي مش موجودة'} sub={en ? 'Pick one of the makes we source to order.' : 'اختار ماركة من اللي بنجيبها بالطلب.'} />
                <Link className="pe-btn pe-btn-soft" to={href('/request')}>{en ? 'All makes to order' : 'كل الماركات بالطلب'}<Icon name="arrow" size={15} /></Link>
            </div>
        );
    }

    const steps = en
        ? [
            { t: 'Chassis number', d: 'The VIN from the windscreen or the registration card. It settles the exact variant.' },
            { t: 'The part', d: 'Its name in Arabic or English, or the OEM number if you have it on the old part.' },
            { t: 'Model and year', d: 'So we can cross-check the fitment before anything is quoted.' },
        ]
        : [
            { t: 'رقم الشاسيه', d: 'الـVIN من الرخصة أو من قدام الزجاج. ده اللي بيحدد الفئة بالظبط.' },
            { t: 'القطعة', d: 'اسمها بالعربي أو الإنجليزي، أو رقم OEM لو مكتوب على القطعة القديمة.' },
            { t: 'الموديل والسنة', d: 'علشان نتأكد من التوافق قبل ما نحدد أي سعر.' },
        ];

    return (
        <div className="pe-page pe-narrow">
            <Breadcrumbs items={[
                { label: en ? 'Home' : 'الرئيسية', to: '/' },
                { label: en ? 'To order' : 'بالطلب', to: '/request' },
                { label: en ? make.name : make.nameAr },
            ]} />

            <div className="pe-req-hero">
                <div className="pe-req-mark"><BrandLogo slug={make.slug} name={make.name} height={54} /></div>
                <div className="pe-req-copy">
                    <p className="pe-kicker">{en ? 'Sourced to order' : 'بالطلب'}</p>
                    <h1 className="pe-h2 pe-h2-bar">
                        {en ? make.name + ' parts, sourced to order' : 'قطع ' + make.nameAr + ' بالطلب'}
                    </h1>
                    <p className="pe-sub">
                        {en
                            ? 'This make is not in our catalogue, so there is no price list, stock count or OEM number for it on the site. Send the details on WhatsApp and we come back with the part, its price and how long it takes.'
                            : 'الماركة دي مش في الكتالوج، فمفيش على الموقع قائمة أسعار ولا كميات ولا أرقام OEM ليها. ابعت البيانات على واتساب وبنرد عليك بالقطعة وسعرها ومدة وصولها.'}
                    </p>
                    <div className="pe-req-actions">
                        <WhatsAppLink block label={en ? 'Request a ' + make.name + ' part' : 'اطلب قطعة ' + make.nameAr} text={waText} />
                        <Link className="pe-btn pe-btn-ghost" to={href('/brands')}>{en ? 'See makes in the catalogue' : 'شوف الماركات في الكتالوج'}</Link>
                    </div>
                </div>
            </div>

            <ol className="pe-req-steps">
                {steps.map((s, i) => (
                    <li key={s.t}>
                        <span className="pe-req-step-n">{i + 1}</span>
                        <b>{s.t}</b>
                        <p>{s.d}</p>
                    </li>
                ))}
            </ol>

            <div className="pe-req-facts">
                <div>
                    <span className="pe-kicker">{en ? 'What we will not do' : 'اللي مش بنعمله'}</span>
                    <p>
                        {en
                            ? 'We do not claim a part fits before the chassis number is checked, and we do not publish a price or a delivery date for these makes until the supplier confirms them.'
                            : 'مش بنقول إن قطعة تركب قبل ما نتأكد من رقم الشاسيه، ومش بننشر سعر أو مدة توصيل لقطع الماركات دي قبل ما المورد يأكدها.'}
                    </p>
                </div>
                <div>
                    <span className="pe-kicker">{en ? 'Reach us' : 'تواصل معنا'}</span>
                    <p dir="ltr" className="pe-req-phone">+20 101 790 7994</p>
                    <p>{en ? 'WhatsApp, Saturday to Thursday, 10:00–19:00 Cairo time.' : 'واتساب، من السبت للخميس، 10:00–19:00 بتوقيت القاهرة.'}</p>
                </div>
            </div>

            <p className="pe-note">
                {en
                    ? make.name + ' is a trademark of its owner. This store is independent and not affiliated with or authorised by the manufacturer; the logo identifies the brand only.'
                    : make.nameAr + ' علامة تجارية ملك صاحبها. المتجر مستقل وغير تابع أو معتمد من الشركة المصنعة، والشعار للدلالة على الماركة فقط.'}
            </p>
        </div>
    );
}

export function RequestIndex() {
    const { lang, href } = useI18n();
    return (
        <div className="pe-page pe-narrow">
            <Breadcrumbs items={[{ label: lang === 'ar' ? 'الرئيسية' : 'Home', to: '/' }, { label: lang === 'ar' ? 'بالطلب' : 'To order' }]} />
            <SectionHead
                kicker={lang === 'ar' ? 'بالطلب' : 'To order'}
                title={lang === 'ar' ? 'ماركات بنجيب قطعها بالطلب' : 'Makes we source to order'}
                sub={lang === 'ar'
                    ? 'اختار الماركة وابعت رقم الشاسيه على واتساب، وبنرد بالسعر والمدة.'
                    : 'Pick a make, send the chassis number on WhatsApp, and we come back with price and lead time.'}
            />
            <ul className="pe-request-grid">
                {REQUEST_MAKES.map((m) => (
                    <li key={m.slug}>
                        <Link className="pe-request-tile" to={href('/request/' + m.slug)}>
                            <span className="pe-request-mark"><BrandLogo slug={m.slug} name={m.name} height={26} /></span>
                            <span className="pe-request-name">{lang === 'ar' ? m.nameAr : m.name}</span>
                            <span className="pe-request-note">{lang === 'ar' ? m.blurbAr : m.blurbEn}</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}
