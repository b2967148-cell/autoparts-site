/* The hero is the owner's own artwork, used exactly as he made it: one image,
   full bleed, nothing overlaid on it. The headline and the two buttons are
   painted into that image, so the copy is repeated in visually hidden text for
   search and screen readers, and two transparent click areas sit precisely over
   the painted buttons so a tap does what it looks like it does. */

import { Link } from '@instinct/files';
import { useI18n } from './i18n';
import heroWebp from './photos/hero-user-1920.webp';
import heroJpg from './photos/hero-user-1920.jpg';
import hero2x from './photos/hero-user-2560.jpg';
import carCut from './photos/car-cutout.webp';
import partBrakes from './photos/cat-brakes.webp';
import partEngine from './photos/cat-engine.webp';
import partElectrical from './photos/cat-electrical.webp';

export function HeroCinema() {
    const { lang, href } = useI18n();
    const ar = lang === 'ar';

    const headline = ar ? 'قطع غيار أصلية' : 'Genuine car parts';
    const headline2 = ar ? 'لكل أنواع السيارات' : 'for every kind of car';
    const sub = ar
        ? 'تسوق آلاف قطع الغيار عالية الجودة من أفضل الماركات العالمية بأسعار تنافسية وتوصيل سريع إلى باب منزلك.'
        : 'Shop thousands of high-quality parts from the world’s best brands at competitive prices, delivered quickly to your door.';

    return (
        <section className="pe-hero3" aria-label={ar ? 'قطع غيار أصلية لكل أنواع السيارات' : 'Genuine car parts for every kind of car'}>
            <picture className="pe-hero3-media">
                <source type="image/webp" srcSet={`${heroWebp} 1920w, ${hero2x} 2560w`} sizes="100vw" />
                <img
                    src={heroJpg}
                    srcSet={`${heroJpg} 1920w, ${hero2x} 2560w`}
                    sizes="100vw"
                    alt=""
                    width={1920}
                    height={740}
                    fetchPriority="high"
                    decoding="async"
                />
            </picture>

            {/* Real click areas over the painted buttons. */}
            <Link
                className="pe-hero3-hit is-shop"
                to={href('/parts')}
                aria-label={ar ? 'تسوق قطع الغيار' : 'Shop parts'}
            />
            <Link
                className="pe-hero3-hit is-vehicle"
                to={href('/vehicle')}
                aria-label={ar ? 'اختر سيارتك' : 'Choose your car'}
            />

            {/* 390: a portrait composition of the same car and parts above real text. */}
            <div className="pe-hero3-m">
                <div className="pe-hero3-m-parts">
                    <img src={partBrakes} alt="" loading="eager" />
                    <img src={partEngine} alt="" loading="eager" />
                    <img src={partElectrical} alt="" loading="eager" />
                </div>
                <img className="pe-hero3-m-car" src={carCut} alt="" loading="eager" />
                <div className="pe-hero3-m-copy">
                    <span className="pe-hero3-m-pill">🛡 {ar ? 'متجر قطع غيار السيارات' : 'Car parts store'}</span>
                    <h1>{headline} <span>{headline2}</span></h1>
                    <p>{sub}</p>
                </div>
                <div className="pe-hero3-m-btns">
                    <Link className="is-red" to={href('/parts')}>{ar ? 'تسوق قطع الغيار' : 'Shop parts'}</Link>
                    <Link className="is-line" to={href('/vehicle')}>{ar ? 'اختر سيارتك' : 'Choose your car'}</Link>
                </div>
            </div>

            <div className="pe-hero3-sr">
                <h1>{headline} <span>{headline2}</span></h1>
                <p>{sub}</p>
            </div>
        </section>
    );
}
