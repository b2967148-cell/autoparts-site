import React from 'react';
import { Link } from '@instinct/files';
import { WHATSAPP, categories } from './data';
import { Icon } from './icons';
import { useI18n } from './i18n';
import { categoryName } from './localize';
import { Placeholder } from './ui';
import { LogoMark, Wordmark } from './header';

export function Footer() {
    const { t, lang, href } = useI18n();
    return (
        <footer className="pe-footer">
            <ul className="pe-footer-trust">
                <li><Icon name="shield" size={22} /><span>{lang === 'ar' ? 'متجر قطع غيار أصلية 100% مضمونة' : '100% genuine parts, guaranteed'}</span></li>
                <li><Icon name="check" size={22} /><span>{lang === 'ar' ? 'ضمان الجودة نختار الأفضل لك' : 'Quality checked, we pick the best'}</span></li>
                <li><Icon name="truck" size={22} /><span>{lang === 'ar' ? 'شحن سريع إلى جميع المناطق' : 'Fast delivery to every area'}</span></li>
                <li><Icon name="headset" size={22} /><span>{lang === 'ar' ? 'دعم فني متخصص جاهزون لمساعدتك' : 'Specialist support ready to help'}</span></li>
            </ul>
            <div className="pe-footer-grid">
                <div>
                    <p className="pe-logo pe-logo-foot">
                        <span className="pe-logo-mark"><LogoMark size={34} /></span>
                        <Wordmark />
                    </p>
                    <p className="pe-footer-note">
                        {lang === 'ar'
                            ? 'قطع غيار أصلية وبديلة مختارة لموديلات السوق المصري، بأسعار بالجنيه ودفع عند الاستلام. نساعدك تختار القطعة الصح لعربيتك قبل ما تدفع.'
                            : 'Genuine and aftermarket parts picked for models sold in Egypt, priced in Egyptian pounds with cash on delivery. We help you pick the right part for your car before you pay.'}
                    </p>
                    <p className="pe-footer-badges">
                        <span><Icon name="check" size={13} />{lang === 'ar' ? ' قطع مطابقة لرقم OEM' : ' OEM-matched parts'}</span>
                        <span><Icon name="truck" size={13} />{lang === 'ar' ? ' شحن 27 محافظة' : ' Delivery to 27 governorates'}</span>
                    </p>
                </div>
                <div>
                    <h3>{t('nav.shop')}</h3>
                    <ul>
                        <li><Link to={href('/brands')}>{t('nav.allBrands')}</Link></li>
                        <li><Link to={href('/request')}>{lang === 'ar' ? 'ماركات بالطلب' : 'Makes to order'}</Link></li>
                        <li><Link to={href('/vehicle')}>{t('nav.vehicle')}</Link></li>
                        <li><Link to={href('/explorer')}>{t('nav.explorer')}</Link></li>
                        {categories.slice(0, 3).map((c) => <li key={c.slug}><Link to={href('/c/' + c.slug)}>{categoryName(lang, c)}</Link></li>)}
                    </ul>
                </div>
                <div>
                    <h3>{t('nav.service')}</h3>
                    <ul>
                        <li><Link to={href('/shipping')}>{lang === 'ar' ? 'الشحن والتوصيل' : 'Shipping and delivery'}</Link></li>
                        <li><Link to={href('/returns')}>{lang === 'ar' ? 'الاسترجاع والاستبدال' : 'Returns and exchanges'}</Link></li>
                        <li><Link to={href('/warranty')}>{lang === 'ar' ? 'الضمان' : 'Warranty'}</Link></li>
                        <li><Link to={href('/contact')}>{lang === 'ar' ? 'تواصل معنا' : 'Contact us'}</Link></li>
                        <li><Link to={href('/about')}>{t('nav.about')}</Link></li>
                    </ul>
                </div>
                <div>
                    <h3>{lang === 'ar' ? 'تواصل' : 'Contact'}</h3>
                    <ul>
                        <li><a href={'https://wa.me/' + WHATSAPP} target="_blank" rel="noreferrer">WhatsApp: <span dir="ltr">0101 790 7994</span></a><Placeholder /></li>
                        <li><a href="tel:+201017907994" dir="ltr">0101 790 7994</a><Placeholder /></li>
                        <li>{lang === 'ar' ? 'السبت–الخميس، 10 ص – 8 م' : 'Sat to Thu, 10 am to 8 pm'}</li>
                        <li>{lang === 'ar' ? 'العاصمة الإدارية الجديدة – منطقة الشركات' : 'New Administrative Capital – business district'}</li>
                    </ul>
                </div>
            </div>
            <p className="pe-footer-credit">
                {lang === 'ar' ? 'الغلاف من تصميم المتجر. ' : 'Hero artwork by the store. '}
                <Link to={href('/about')}>{lang === 'ar' ? 'عن المتجر' : 'About'}</Link>
            </p>
            <div className="pe-footer-bottom">
                <span>{lang === 'ar' ? '© 2026 AutoParts — موقع تجريبي للعرض' : '© 2026 AutoParts — demo site for display only'}</span>
                <span>{lang === 'ar' ? 'الأسعار بالجنيه المصري وتشمل ضريبة القيمة المضافة 14%' : 'Prices in Egyptian pounds, VAT at 14% included'}</span>
            </div>
        </footer>
    );
}

