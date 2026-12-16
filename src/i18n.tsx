import React, { createContext, useContext, useMemo } from 'react';

export type Lang = 'ar' | 'en';
export type Dir = 'rtl' | 'ltr';

/** Arabic is the default language; English lives under /en. */
export const langFromPath = (pathname: string): Lang =>
    pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'ar';

export const stripLang = (pathname: string): string => {
    if (pathname === '/en') return '/';
    if (pathname.startsWith('/en/')) return pathname.slice(3);
    return pathname || '/';
};

export const withLang = (lang: Lang, path: string): string => {
    const clean = path.startsWith('/') ? path : '/' + path;
    if (lang === 'ar') return clean;
    return clean === '/' ? '/en' : '/en' + clean;
};

/** Pick the string for the active language. Keeps both versions next to each other. */
export function pick<T>(lang: Lang, ar: T, en: T): T {
    return lang === 'ar' ? ar : en;
}

type Pair = [string, string];
const STRINGS: Record<string, Pair> = {
    'nav.home': ['الرئيسية', 'Home'],
    'nav.categories': ['الأقسام', 'Categories'],
    'nav.brands': ['الماركات', 'Brands'],
    'nav.vehicle': ['عربيتي', 'My vehicle'],
    'nav.explorer': ['مخطط المحرك', 'Engine explorer'],
    'nav.offers': ['العروض', 'Offers'],
    'nav.about': ['من نحن', 'About us'],
    'nav.contact': ['تواصل', 'Contact'],
    'nav.shop': ['تسوّق', 'Shop'],
    'nav.service': ['خدمة العملاء', 'Customer service'],
    'nav.support': ['دعم على واتساب', 'WhatsApp support'],
    'nav.supportSub': ['السبت–الخميس، 10 ص – 8 م', 'Sat–Thu, 10 am – 8 pm'],
    'nav.search': ['ابحث عن قطعة أو رقم OEM…', 'Search a part or an OEM number…'],
    'nav.searchLabel': ['بحث في القطع', 'Search parts'],
    'nav.clear': ['مسح البحث', 'Clear search'],
    'nav.openMenu': ['فتح القائمة', 'Open menu'],
    'nav.closeMenu': ['إغلاق القائمة', 'Close menu'],
    'nav.cart': ['السلة', 'Cart'],
    'nav.lang': ['اللغة', 'Language'],
    'nav.langTo': ['English', 'العربية'],
    'nav.langToLabel': ['التبديل إلى الإنجليزية', 'Switch to Arabic'],
    'nav.allCategories': ['كل الأقسام', 'All categories'],
    'nav.allBrands': ['كل الماركات', 'All brands'],
    'common.add': ['أضف للسلة', 'Add to cart'],
    'common.added': ['تمت الإضافة', 'Added'],
    'common.notify': ['نبلغك عند التوفر', 'Notify me'],
    'common.out': ['غير متوفر', 'Out of stock'],
    'common.in': ['متوفر', 'In stock'],
    'common.low': ['آخر كمية', 'Low stock'],
    'common.priceNote': ['شامل ضريبة القيمة المضافة', 'VAT included'],
    'common.viewAll': ['اعرض الكل', 'View all'],
    'common.parts': ['قطعة', 'parts'],
    'common.results': ['نتيجة', 'results'],
    'common.of': ['من', 'of'],
    'common.demo': ['بيانات تجريبية — الأسعار والتوافر وأرقام OEM للعرض فقط', 'Demo data: prices, stock and OEM numbers are for display only'],
    'common.demoCheckout': ['بيانات تجريبية — مفيش دفع أو شحن حقيقي، والأسعار والتوافر للعرض فقط', 'Demo data: no real payment or shipping, prices and stock are for display only'],
    'common.placeholder': ['للتوضيح فقط', 'Placeholder'],
    'common.partNumber': ['رقم القطعة', 'Part number'],
    'common.brand': ['الماركة', 'Brand'],
    'common.category': ['القسم', 'Category'],
    'common.warranty': ['الضمان', 'Warranty'],
    'common.months': ['شهر', 'months'],
    'common.noWarranty': ['بدون ضمان', 'No warranty'],
    'common.qty': ['الكمية', 'Quantity'],
    'common.remove': ['شيل', 'Remove'],
    'common.subtotal': ['الإجمالي الفرعي', 'Subtotal'],
    'common.shipping': ['الشحن', 'Shipping'],
    'common.total': ['الإجمالي', 'Total'],
    'common.free': ['مجاني', 'Free'],
    'common.workingDays': ['أيام عمل', 'working days'],
    'common.reset': ['إعادة ضبط', 'Reset'],
    'common.sort': ['الترتيب', 'Sort'],
    'common.brandFilter': ['الماركة', 'Brand'],
    'common.allBrands': ['كل الماركات', 'All brands'],
    'common.allCategories': ['كل الأقسام', 'All categories'],
    'common.breadcrumb': ['مسار التصفح', 'Breadcrumb'],
    'common.close': ['إغلاق', 'Close'],
    'common.year': ['سنة الصنع', 'Year'],
    'common.model': ['الموديل', 'Model'],
    'common.make': ['الماركة', 'Make'],
    'common.engine': ['الموتور', 'Engine'],
    'common.pickMake': ['اختار الماركة', 'Choose a make'],
    'common.pickModel': ['اختار الموديل', 'Choose a model'],
    'common.pickMakeFirst': ['اختار الماركة الأول', 'Choose a make first'],
    'common.pickModelFirst': ['اختار الموديل الأول', 'Choose a model first'],
    'common.pickYear': ['اختار السنة', 'Choose a year'],
    'common.allEngines': ['كل المواتير', 'All engines'],
    'common.showParts': ['اعرض القطع', 'Show parts'],
    'common.fits': ['يناسب', 'Fits'],
    'common.notSure': ['مش متأكد؟', 'Not sure?'],
    'common.askWhatsapp': ['اسأل على واتساب', 'Ask on WhatsApp'],
    'common.askWhatsappShort': ['كلّمنا على واتساب', 'Message us on WhatsApp'],
    'common.reviews': ['تقييم', 'rating'],
    'common.sold': ['اتباعت', 'sold'],
    'common.new': ['جديد', 'New'],
    'common.save': ['خصم', 'Sale'],
    'common.pick': ['دي عربيتي', 'This is my car'],
    'common.changeCar': ['غيّر العربية', 'Change vehicle'],
    'common.savedCar': ['محفوظة', 'Saved'],
    'sort.popular': ['الأكثر مبيعًا', 'Best selling'],
    'sort.priceAsc': ['الأرخص أولًا', 'Price: low to high'],
    'sort.priceDesc': ['الأغلى أولًا', 'Price: high to low'],
    'sort.rating': ['الأعلى تقييمًا', 'Top rated'],
    'sort.newest': ['الأحدث', 'Newest'],
};

export function t(lang: Lang, key: string): string {
    const pair = STRINGS[key];
    if (!pair) return key;
    return lang === 'ar' ? pair[0] : pair[1];
}

export function moneyIn(lang: Lang, n: number): string {
    const value = n.toLocaleString('en-US');
    return lang === 'ar' ? value + ' ج.م' : 'EGP ' + value;
}

export function numIn(n: number): string {
    return n.toLocaleString('en-US');
}

export function dateIn(lang: Lang, iso: string): string {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    const monthsAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    if (lang === 'ar') return `${d.getDate()} ${monthsAr[d.getMonth()]} ${d.getFullYear()}، ${hh}:${mm}`;
    return `${d.getDate()} ${monthsEn[d.getMonth()]} ${d.getFullYear()}, ${hh}:${mm}`;
}

export type I18n = {
    lang: Lang;
    dir: Dir;
    t: (key: string) => string;
    pick: <T>(ar: T, en: T) => T;
    href: (path: string) => string;
    money: (n: number) => string;
    num: (n: number) => string;
    date: (iso: string) => string;
};

const LangCtx = createContext<I18n>({
    lang: 'ar',
    dir: 'rtl',
    t: (k) => t('ar', k),
    pick: (ar) => ar,
    href: (p) => p,
    money: (n) => moneyIn('ar', n),
    num: numIn,
    date: (iso) => dateIn('ar', iso),
});

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
    const value = useMemo<I18n>(() => ({
        lang,
        dir: lang === 'ar' ? 'rtl' : 'ltr',
        t: (key: string) => t(lang, key),
        pick: <T,>(ar: T, en: T) => pick<T>(lang, ar, en),
        href: (path: string) => withLang(lang, path),
        money: (n: number) => moneyIn(lang, n),
        num: numIn,
        date: (iso: string) => dateIn(lang, iso),
    }), [lang]);
    return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}

export const useI18n = () => useContext(LangCtx);
