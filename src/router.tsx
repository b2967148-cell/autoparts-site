import React, { useEffect } from 'react';
import { Route, Routes } from '@instinct/files';
import { categories, categoryBySlug, makes, productById, products } from './data';
import { moneyIn, stripLang, withLang, type Lang } from './i18n';
import { categoryBlurb, categoryName, productName } from './localize';
import heroShare from './photos/hero-corolla-night-1200.jpg';
import { Home } from './pages-home';
import { Brands, MakePage, CategoryPage, VehiclePage, PartsForVehicle, SearchPage, OffersPage, ExplorerPage } from './pages-shop';
import { ProductPage } from './pages-product';
import { MakeRequestPage, RequestIndex, REQUEST_MAKES } from './pages-request';
import { CartPage, Checkout, OrderDone, PolicyPage, ContactPage, NotFound, WishlistPage } from './pages-cart';

/* Route table, page resolution and the per-page document head. */
/* The tab icon is a real file next to index.html, so it also survives with JS off. */
const FAVICON = 'favicon.svg';
const MANIFEST = 'data:application/manifest+json,' + encodeURIComponent(JSON.stringify({
    name: 'AutoParts — متجر قطع غيار السيارات',
    short_name: 'AutoParts',
    start_url: '.',
    display: 'standalone',
    background_color: '#070c1b',
    theme_color: '#e11d2e',
    dir: 'rtl',
    lang: 'ar',
    icons: [],
}));

/* ---------------------------------- app ---------------------------------- */

const PATHS = [
    '/', '/brands', '/vehicle', '/parts', '/search', '/explorer', '/offers',
    '/cart', '/checkout', '/order', '/shipping', '/returns', '/warranty', '/about', '/contact', '/request', '/shop', '/wishlist',
];

function pageFor(path: string) {
    switch (path) {
        case '/': return <Home />;
        case '/brands': return <Brands />;
        case '/vehicle': return <VehiclePage />;
        case '/parts': return <PartsForVehicle />;
        case '/shop': return <PartsForVehicle />;
        case '/wishlist': return <WishlistPage />;
        case '/search': return <SearchPage />;
        case '/explorer': return <ExplorerPage />;
        case '/offers': return <OffersPage />;
        case '/cart': return <CartPage />;
        case '/checkout': return <Checkout />;
        case '/order': return <OrderDone />;
        case '/shipping': return <PolicyPage kind="shipping" />;
        case '/returns': return <PolicyPage kind="returns" />;
        case '/warranty': return <PolicyPage kind="warranty" />;
        case '/about': return <PolicyPage kind="about" />;
        case '/contact': return <ContactPage />;
        case '/request': return <RequestIndex />;
        default: return <NotFound />;
    }
}


export function Meta({ pathname, lang }: { pathname: string; lang: Lang }) {
    const path = stripLang(pathname);
    useEffect(() => {
        const titles: Record<string, [string, string]> = {
            '/': ['قطع غيار السيارات الأصلية والبديلة في مصر', 'Original and OEM-equivalent car parts in Egypt'],
            '/brands': ['ماركات السيارات', 'Car brands'],
            '/vehicle': ['اختار عربيتك', 'Choose your vehicle'],
            '/parts': ['قطع عربيتك', 'Parts for your car'],
            '/shop': ['قطع عربيتك', 'Parts for your car'],
            '/search': ['البحث في الكتالوج', 'Catalogue search'],
            '/explorer': ['مخطط المحرك ثلاثي الأبعاد', '3D engine explorer'],
            '/offers': ['العروض', 'Special offers'],
            '/cart': ['السلة', 'Cart'],
            '/checkout': ['إتمام الطلب', 'Checkout'],
            '/order': ['تم تسجيل الطلب', 'Order recorded'],
            '/shipping': ['الشحن والتوصيل', 'Shipping and delivery'],
            '/returns': ['الاسترجاع والاستبدال', 'Returns and exchanges'],
            '/warranty': ['الضمان', 'Warranty'],
            '/about': ['عن المتجر', 'About the store'],
            '/contact': ['تواصل معنا', 'Contact us'],
            '/request': ['ماركات بالطلب', 'Makes to order'],
            '/wishlist': ['المفضلة', 'Wishlist'],
        };
        const makeMatch = /^\/make\/([^/]+)$/.exec(path);
        const makeHit = makeMatch ? makes.find((m) => m.slug === makeMatch[1]) : null;
        const reqMatch = /^\/request\/([^/]+)$/.exec(path);
        const reqMake = reqMatch ? REQUEST_MAKES.find((m) => m.slug === reqMatch[1]) : null;
        const catMatch = /^\/c\/([^/]+)$/.exec(path);
        const prodMatch = /^\/p\/([^/]+)$/.exec(path);
        const cat = catMatch ? categoryBySlug(catMatch[1]) : null;
        const prod = prodMatch ? productById(prodMatch[1]) : null;
        const ar = lang === 'ar';
        let base = titles[path] ? titles[path][ar ? 0 : 1] : (ar ? 'الصفحة مش موجودة' : 'Page not found');
        let desc = ar
            ? 'قطع غيار أصلية وما يعادلها لموديلات السوق المصري: كتالوج بالموديل والسنة، خريطة محرك ثلاثية الأبعاد، أسعار بالجنيه المصري، توصيل لكل المحافظات، استرجاع خلال 14 يوم، ودعم على واتساب.'
            : 'Original and OEM-equivalent parts for models sold in Egypt: a catalogue by model and year, a 3D engine map, prices in Egyptian pounds, delivery to every governorate, 14-day returns and WhatsApp support.';
        if (makeHit) {
            const nm = ar ? makeHit.name : makeHit.nameEn;
            const models = makeHit.models.length;
            base = ar ? 'قطع ' + nm : nm + ' parts';
            desc = ar
                ? 'قطع غيار ' + nm + ' لموديلات السوق المصري: ' + models + ' موديل بسنينها ومواتيرها، أسعار بالجنيه المصري، وتوصيل لكل المحافظات.'
                : nm + ' car parts for models sold in Egypt: ' + models + ' models with their years and engines, prices in Egyptian pounds, delivery across Egypt.';
        } else if (reqMake) {
            const nm = ar ? reqMake.nameAr : reqMake.name;
            base = nm + (ar ? ' · قطع بالطلب' : ' · parts sourced to order');
            desc = ar
                ? 'قطع ' + nm + ' بالطلب: ابعت رقم الشاسيه والموديل والسنة على واتساب، وبنرد بالسعر والمدة. مفيش أسعار معلنة على الموقع لهذه الماركة.'
                : nm + ' parts sourced to order: send the chassis number, model and year on WhatsApp and we come back with the price and lead time. No prices are published on the site for this make.';
        } else if (prod) {
            const nm = productName(lang, prod);
            base = nm + ' · ' + prod.brand + ' · ' + prod.oem;
            desc = ar
                ? nm + ' من ' + prod.brand + '، رقم OEM ' + prod.oem + '، بسعر ' + moneyIn(lang, prod.price) + '. ضمان ' + prod.warranty + ' شهر وتوصيل لكل المحافظات.'
                : nm + ' by ' + prod.brand + ', OEM ' + prod.oem + ', ' + moneyIn(lang, prod.price) + '. ' + prod.warranty + '-month warranty, delivery across Egypt.';
        } else if (cat) {
            const nm = categoryName(lang, cat);
            base = nm + ' · ' + (ar ? 'قطع غيار السيارات' : 'car parts');
            desc = categoryBlurb(lang, cat) + ' ' + (ar ? 'أسعار بالجنيه المصري وضمان على كل قطعة.' : 'Prices in Egyptian pounds, warranty on every part.');
        }
        document.title = base + ' | AutoParts';
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
        const setMeta = (selector: string, attrs: Record<string, string>) => {
            let el = document.head.querySelector(selector) as HTMLMetaElement | HTMLLinkElement | null;
            if (!el) {
                el = document.createElement(selector.startsWith('link') ? 'link' : 'meta') as HTMLMetaElement | HTMLLinkElement;
                document.head.appendChild(el);
            }
            Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
        };
        setMeta('meta[name="description"]', { name: 'description', content: desc });
        setMeta('meta[property="og:title"]', { property: 'og:title', content: base + ' | AutoParts' });
        setMeta('meta[property="og:description"]', { property: 'og:description', content: desc });
        setMeta('meta[property="og:locale"]', { property: 'og:locale', content: lang === 'ar' ? 'ar_EG' : 'en_GB' });
        setMeta('link[rel="alternate"][hreflang="ar"]', { rel: 'alternate', hreflang: 'ar', href: withLang('ar', path) });
        setMeta('link[rel="alternate"][hreflang="en"]', { rel: 'alternate', hreflang: 'en', href: withLang('en', path) });
        setMeta('link[rel="canonical"]', { rel: 'canonical', href: withLang(lang, path) });
        const share = new URL(heroShare, document.baseURI).href;
        setMeta('meta[property="og:image"]', { property: 'og:image', content: share });
        setMeta('meta[property="og:image:alt"]', { property: 'og:image:alt', content: ar ? 'تويوتا كورولا ليلًا، منظر أمامي جانبي' : 'A Toyota Corolla at night, front three-quarter view' });
        setMeta('meta[property="og:type"]', { property: 'og:type', content: prod ? 'product' : 'website' });
        setMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
        setMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: base + ' | AutoParts' });
        setMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: desc });
        setMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: share });
        setMeta('link[rel="icon"]', { rel: 'icon', type: 'image/svg+xml', href: FAVICON });
        setMeta('link[rel="apple-touch-icon"]', { rel: 'apple-touch-icon', href: share });
        setMeta('link[rel="manifest"]', { rel: 'manifest', href: MANIFEST });

        // structured data: a real Product for product pages, the site itself everywhere else
        const ld: Record<string, unknown> = prod
            ? {
                '@context': 'https://schema.org',
                '@type': 'Product',
                name: productName(lang, prod),
                brand: { '@type': 'Brand', name: prod.brand },
                sku: prod.oem,
                mpn: prod.oem,
                category: categoryBySlug(prod.category) ? categoryName(lang, categoryBySlug(prod.category)!) : undefined,
                description: desc,
                image: [share],
                offers: {
                    '@type': 'Offer',
                    price: prod.price,
                    priceCurrency: 'EGP',
                    availability: prod.stock === 'out' ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
                    url: location.href,
                },
            }
            : {
                '@context': 'https://schema.org',
                '@type': 'WebSite',
                name: 'AutoParts',
                inLanguage: ar ? 'ar-EG' : 'en',
                description: desc,
                url: location.href,
            };
        let ldEl = document.getElementById('pe-jsonld') as HTMLScriptElement | null;
        if (!ldEl) {
            ldEl = document.createElement('script');
            ldEl.type = 'application/ld+json';
            ldEl.id = 'pe-jsonld';
            document.head.appendChild(ldEl);
        }
        ldEl.textContent = JSON.stringify(ld);
    }, [path, lang]);
    return null;
}

/* Cart and chosen vehicle are kept in the browser so a refresh does not empty the
   basket. Storage can be unavailable (sandboxed frame, private mode), so every
   access is guarded and the app simply falls back to an empty basket. */

/* Every route, in both languages: the language lives in the path prefix, so each
   page is registered twice and the router resolves it from the URL. */
export function AppRoutes() {
    return (
        <Routes>
            {PATHS.map((p) => (
                <Route key={'ar' + p} path={withLang('ar', p)} element={pageFor(p)} />
            ))}
            {PATHS.map((p) => (
                <Route key={'en' + p} path={withLang('en', p)} element={pageFor(p)} />
            ))}
            {REQUEST_MAKES.map((m) => <Route key={'req-ar-' + m.slug} path={'/request/' + m.slug} element={<MakeRequestPage slug={m.slug} />} />)}
            {REQUEST_MAKES.map((m) => <Route key={'req-en-' + m.slug} path={'/en/request/' + m.slug} element={<MakeRequestPage slug={m.slug} />} />)}
            {makes.map((m) => <Route key={'make-ar-' + m.slug} path={'/make/' + m.slug} element={<MakePage make={m} />} />)}
            {makes.map((m) => <Route key={'make-en-' + m.slug} path={'/en/make/' + m.slug} element={<MakePage make={m} />} />)}
            {categories.map((c) => <Route key={'cat-ar-' + c.slug} path={'/c/' + c.slug} element={<CategoryPage cat={c} />} />)}
            {categories.map((c) => <Route key={'cat-en-' + c.slug} path={'/en/c/' + c.slug} element={<CategoryPage cat={c} />} />)}
            {products.map((p) => <Route key={'p-ar-' + p.id} path={'/p/' + p.id} element={<ProductPage product={p} />} />)}
            {products.map((p) => <Route key={'p-en-' + p.id} path={'/en/p/' + p.id} element={<ProductPage product={p} />} />)}
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
}
