/* The vehicle search panel that sits under the hero.
   It writes the same vehicle the rest of the site already uses, so whatever a
   visitor picks here is what filters the catalogue, and the counts it shows come
   from the same fitment function the parts pages use. */

import { useMemo, useState } from 'react';
import { Link } from '@instinct/files';
import { makeBySlug, makes, productsForVehicle } from './data';
import { useStore } from './App';
import { makeName, modelName } from './localize';
import { useI18n } from './i18n';
import { Icon } from './ui';

export function VehiclePanel() {
    const { lang, href, num, t } = useI18n();
    const { vehicle, setVehicle } = useStore();
    const [make, setMake] = useState(vehicle?.make ?? '');
    const [model, setModel] = useState(vehicle?.model ?? '');
    const [year, setYear] = useState<number | 0>(vehicle?.year ?? 0);
    const [engine, setEngine] = useState(vehicle?.engine ?? '');

    const mk = makeBySlug(make);
    const md = mk && model ? mk.models.find((m) => m.slug === model) : undefined;
    const years = useMemo(() => (md ? Array.from({ length: md.to - md.from + 1 }, (_, i) => md.to - i) : []), [md]);
    const engines = md ? md.engines : [];
    const ready = Boolean(mk && md && year);
    const count = ready ? productsForVehicle(make, model, year).length : 0;
    const target = ready ? '/parts' : '/vehicle';

    const apply = () => {
        if (!ready) return;
        setVehicle({ make, model, year: Number(year), engine: engine || engines[0] || '' });
    };

    return (
        <section className="pe-vpanel" aria-label={lang === 'ar' ? 'ابحث عن قطع الغيار المناسبة' : 'Find the parts that fit'}>
            <div className="pe-vpanel-caption">
                <b><Icon name="car" size={18} />{lang === 'ar' ? 'ابحث عن قطع الغيار المناسبة لسيارتك' : 'Find the parts that fit your car'}</b>
                <span className="pe-vpanel-check">
                    <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#22c55e" /><path d="M5.8 10.3l2.7 2.6 5.7-5.6" fill="none" stroke="#06210f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    {lang === 'ar' ? 'اختر سيارتك وستعرض لك القطع المتوافقة فقط' : 'Pick your car and you only see the parts that fit'}
                </span>
            </div>
            <div className="pe-vpanel-fields">
                <label className="pe-vpanel-field">
                    <Icon name="car" size={17} />
                    <span className="pe-vpanel-label">{t('common.make')}</span>
                    <select
                        value={make}
                        onChange={(e) => { setMake(e.target.value); setModel(''); setYear(0); setEngine(''); }}
                        aria-label={t('common.make')}
                    >
                        <option value="">{t('common.pickMake')}</option>
                        {makes.map((m) => <option key={m.slug} value={m.slug}>{makeName(lang, m)}</option>)}
                    </select>
                </label>
                <label className="pe-vpanel-field">
                    <Icon name="engine" size={17} />
                    <span className="pe-vpanel-label">{t('common.model')}</span>
                    <select
                        value={model}
                        disabled={!mk}
                        onChange={(e) => { setModel(e.target.value); setYear(0); setEngine(''); }}
                        aria-label={t('common.model')}
                    >
                        <option value="">{mk ? t('common.pickModel') : t('common.pickMakeFirst')}</option>
                        {mk && mk.models.map((m) => <option key={m.slug} value={m.slug}>{modelName(lang, mk.slug, m)}</option>)}
                    </select>
                </label>
                <label className="pe-vpanel-field">
                    <Icon name="clock" size={17} />
                    <span className="pe-vpanel-label">{lang === 'ar' ? 'سنة الصنع' : 'Year'}</span>
                    <select
                        value={year || ''}
                        disabled={!md}
                        onChange={(e) => setYear(Number(e.target.value) || 0)}
                        aria-label={lang === 'ar' ? 'سنة الصنع' : 'Year'}
                    >
                        <option value="">{md ? (lang === 'ar' ? 'اختر السنة' : 'Pick a year') : (lang === 'ar' ? 'اختر الموديل أولًا' : 'Pick a model first')}</option>
                        {years.map((y) => <option key={y} value={y}>{y}</option>)}
                    </select>
                </label>
                <label className="pe-vpanel-field">
                    <Icon name="bolt" size={17} />
                    <span className="pe-vpanel-label">{lang === 'ar' ? 'نوع السيارة' : 'Engine'}</span>
                    <select
                        value={engine}
                        disabled={!md}
                        onChange={(e) => setEngine(e.target.value)}
                        aria-label={lang === 'ar' ? 'نوع السيارة' : 'Engine'}
                    >
                        <option value="">{md ? (lang === 'ar' ? 'كل المواتير' : 'All engines') : (lang === 'ar' ? 'اختر الموديل أولًا' : 'Pick a model first')}</option>
                        {engines.map((e) => <option key={e} value={e}>{e}</option>)}
                    </select>
                </label>
            </div>
            <div className="pe-vpanel-action">
                <Link
                    className={'pe-btn pe-btn-red pe-vpanel-go' + (ready ? '' : ' is-off')}
                    to={href(target)}
                    onClick={apply}
                    aria-disabled={!ready}
                >
                    <Icon name="search" size={17} />
                    {lang === 'ar' ? 'عرض القطع' : 'Show parts'}
                </Link>
                <p className="pe-vpanel-hint" aria-live="polite">
                    {ready
                        ? (lang === 'ar'
                            ? num(count) + ' قطعة متوافقة مع ' + makeName(lang, mk!) + ' ' + modelName(lang, mk!.slug, md!) + ' ' + year
                            : num(count) + ' parts fit your ' + makeName(lang, mk!) + ' ' + modelName(lang, mk!.slug, md!) + ' ' + year)
                        : (lang === 'ar' ? 'المطابقة بالسنة والموديل من بيانات الكتالوج.' : 'Matching uses the catalogue year and model data.')}
                </p>
            </div>
        </section>
    );
}
