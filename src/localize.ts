import type { Category, Governorate, Make, Model, Product } from './data';
import { PRODUCT_PHOTO } from './product-photos';
import type { Lang } from './i18n';

/** English names for the Arabic model names in the catalogue. */
const MODEL_EN: Record<string, string> = {
    'toyota/corolla': 'Corolla', 'toyota/yaris': 'Yaris', 'toyota/hilux': 'Hilux', 'toyota/fortuner': 'Fortuner',
    'hyundai/elantra': 'Elantra', 'hyundai/accent': 'Accent', 'hyundai/tucson': 'Tucson', 'hyundai/verna': 'Verna',
    'nissan/sunny': 'Sunny', 'nissan/qashqai': 'Qashqai', 'nissan/juke': 'Juke',
    'chevrolet/optra': 'Optra', 'chevrolet/lanos': 'Lanos', 'chevrolet/cruze': 'Cruze',
    'kia/cerato': 'Cerato', 'kia/rio': 'Rio', 'kia/sportage': 'Sportage',
    'fiat/tipo': 'Tipo', 'fiat/punto': 'Punto',
    'renault/logan': 'Logan', 'renault/sandero': 'Sandero', 'renault/duster': 'Duster',
    'mitsubishi/lancer': 'Lancer', 'mitsubishi/attrage': 'Attrage', 'mitsubishi/pajero': 'Pajero',
    'skoda/octavia': 'Octavia', 'skoda/fabia': 'Fabia',
    'seat/ibiza': 'Ibiza', 'seat/leon': 'Leon', 'seat/ateca': 'Ateca',
    'peugeot/301': '301', 'peugeot/208': '208', 'peugeot/2008': '2008',
    'mg/mg5': 'MG5', 'mg/mg6': 'MG6', 'mg/zs': 'ZS',
    'chery/tiggo': 'Tiggo', 'chery/arrizo': 'Arrizo',
    'byd/f3': 'F3', 'byd/f0': 'F0',
    'opel/astra': 'Astra', 'opel/corsa': 'Corsa',
    'suzuki/swift': 'Swift', 'suzuki/vitara': 'Vitara',
};

const GOV_EN: Record<string, string> = {
    cairo: 'Cairo', giza: 'Giza', alex: 'Alexandria', qalyubia: 'Qalyubia', dakahlia: 'Dakahlia',
    sharqia: 'Sharqia', gharbia: 'Gharbia', monufia: 'Monufia', beheira: 'Beheira',
    kafrelsheikh: 'Kafr El Sheikh', damietta: 'Damietta', portsid: 'Port Said', portsaid: 'Port Said',
    ismailia: 'Ismailia', suez: 'Suez', fayoum: 'Fayoum', benisuef: 'Beni Suef', minya: 'Minya',
    asyut: 'Asyut', sohag: 'Sohag', qena: 'Qena', luxor: 'Luxor', aswan: 'Aswan', redsea: 'Red Sea',
    matrouh: 'Matrouh', northsinai: 'North Sinai', southsinai: 'South Sinai', newvalley: 'New Valley',
};

const CAT_BLURB_EN: Record<string, string> = {
    brakes: 'Pads, discs and everything that stops the car safely',
    filters: 'Oil, air and cabin filters that protect the engine',
    suspension: 'Shocks, springs and arms for comfort and stability',
    engine: 'Timing, cooling and the core running parts',
    electrical: 'Batteries, alternators and lighting',
    body: 'Bumpers, fenders, mirrors and exterior lighting',
    oils: 'Engine oils and fluids to factory specification',
    accessories: 'Everything that makes the car cleaner and easier',
};

const SPEC_LABEL_EN: Record<string, string> = {
    'العلامة': 'Brand',
    'بلد المنشأ': 'Country of origin',
    'الضمان': 'Warranty',
    'رقم القطعة': 'Part number',
};

const COUNTRY_EN: Record<string, string> = {
    'إيطاليا': 'Italy', 'كوريا الجنوبية': 'South Korea', 'ألمانيا': 'Germany', 'اليابان': 'Japan',
    'فرنسا': 'France', 'الولايات المتحدة': 'United States', 'الصين': 'China', 'إسبانيا': 'Spain',
    'تايوان': 'Taiwan', 'المملكة المتحدة': 'United Kingdom', 'مصر': 'Egypt',
};

const WARRANTY_EN: Record<string, string> = {
    '12 شهر': '12 months', '3 شهر': '3 months', '18 شهر': '18 months', '6 شهر': '6 months',
    'بدون ضمان (مادة استهلاكية)': 'None, consumable',
};

export const modelName = (lang: Lang, makeSlug: string, model: Model): string =>
    lang === 'ar' ? model.name : MODEL_EN[makeSlug + '/' + model.slug] ?? model.slug;

export const makeName = (lang: Lang, make: Make): string => (lang === 'ar' ? make.name : make.nameEn);

export const govName = (lang: Lang, gov: Governorate): string => (lang === 'ar' ? gov.name : GOV_EN[gov.slug] ?? gov.slug);

export const categoryName = (lang: Lang, cat: Category): string => (lang === 'ar' ? cat.name : cat.nameEn);

export const categoryBlurb = (lang: Lang, cat: Category): string =>
    lang === 'ar' ? cat.blurb : CAT_BLURB_EN[cat.slug] ?? cat.nameEn;

export const engineLabel = (lang: Lang, engine: string): string => {
    if (lang === 'ar' || !engine) return engine;
    return engine.replace('ديزل', 'Diesel').replace('تيربو', 'Turbo').trim();
};

export const specLabel = (lang: Lang, label: string): string =>
    lang === 'ar' ? label : SPEC_LABEL_EN[label] ?? label;

export const specValue = (lang: Lang, value: string): string => {
    if (lang === 'ar') return value;
    return COUNTRY_EN[value] ?? WARRANTY_EN[value] ?? value;
};

/* Localisation fallbacks: Arabic is the source text and never falls back, English
   falls back to the Arabic string rather than rendering an empty label, so a new
   catalogue row shows up in English with its Arabic name until it is translated. */
export const productName = (lang: Lang, p: Product): string => (lang === 'ar' ? p.name : p.nameEn);

export const productDesc = (lang: Lang, p: Product, descEn: Record<string, string>): string =>
    lang === 'ar' ? p.desc : descEn[p.id] ?? p.nameEn;

/** Every product carries its own studio image, keyed by product id. */
export const productImage = (p: Product): string => PRODUCT_PHOTO[p.id];

export const productAlt = (lang: Lang, p: Product, cat?: Category): string => {
    const name = productName(lang, p);
    if (!cat) return name;
    return lang === 'ar' ? name + ' — ' + cat.name : name + ' — ' + cat.nameEn;
};

export const warrantyText = (lang: Lang, months: number): string => {
    if (!months) return lang === 'ar' ? 'بدون ضمان' : 'No warranty';
    return lang === 'ar' ? months + ' شهر' : months + ' months';
};
