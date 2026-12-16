import exploded from './photos/exploded-engine.webp';
import hero from './photos/hero.webp';
import banner from './photos/banner.webp';
import brakes from './photos/cat-brakes.webp';
import filters from './photos/cat-filters.webp';
import suspension from './photos/cat-suspension.webp';
import engine from './photos/cat-engine.webp';
import electrical from './photos/cat-electrical.webp';
import body from './photos/cat-body.webp';
import oils from './photos/cat-oils.webp';
import accessories from './photos/cat-accessories.webp';

export const HERO_IMAGE = hero;
export const BANNER_IMAGE = banner;

export const CATEGORY_IMAGE: Record<string, string> = {
    brakes, filters, suspension, engine, electrical, body, oils, accessories,
};

export const CATEGORY_ALT: Record<string, string> = {
    brakes: 'طقم فرامل: طنبورة مهوّاة مع كاليبر أحمر',
    filters: 'فلتر زيت أزرق وفلتر هواء أصفر',
    suspension: 'مساعد تعليق رياضي بسوستة حمراء',
    engine: 'بلوك محرك بأربع أسطوانات ومجمع سحب',
    electrical: 'بطارية سيارة سوداء بأطراف حمراء',
    body: 'كشاف أمامي LED حديث',
    oils: 'جركنين زيت محرك أسود بغطاء ذهبي',
    accessories: 'دواسات أرضية سوداء للسيارة',
};

export const categoryImage = (slug: string) => CATEGORY_IMAGE[slug] ?? accessories;

/** لكل قطعة نفس صورة القسم، فبنغيّر التقريب والقص بشكل ثابت لكل معرّف عشان الكروت المتجاورة تبان مختلفة. */
export function photoVariant(id: string) {
    let h = 0;
    for (let i = 0; i < id.length; i += 1) h = (h * 31 + id.charCodeAt(i)) % 9973;
    const v = h % 4;
    const scale = [1, 1.1, 1.18, 1.28][v];
    const pos = ['50% 50%', '38% 46%', '62% 54%', '50% 38%'][v];
    return { transform: 'scale(' + scale + ')', objectPosition: pos };
}

/** صورة القطعة: صورة القسم، مع تصحيح للزيوت والسوائل اللي بتيجي جوه أقسام تانية. */
export function productImage(category: string, name: string) {
    if (/سائل|زيت|مياه|شحم|منظف/.test(name)) return CATEGORY_IMAGE.oils;
    return categoryImage(category);
}

export const EXPLODED_IMAGE = exploded;
