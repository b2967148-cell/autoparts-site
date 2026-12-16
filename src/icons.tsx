import React from 'react';

const D: Record<string, React.ReactNode> = {
    car: <><path d="M3.4 15.2h1.3v1.6a1.3 1.3 0 0 0 2.6 0v-1.6h9.4v1.6a1.3 1.3 0 0 0 2.6 0v-1.6h1.3a1 1 0 0 0 1-1v-2a1 1 0 0 0-.8-1l-2.1-.4-1.9-3.2a2 2 0 0 0-1.7-1H8.9a2 2 0 0 0-1.7 1L5.3 10.4l-1.9.4a1 1 0 0 0-.8 1v2a1 1 0 0 0 .8 1.4z" /><path d="M6.4 10.6h11.2" /><circle cx="7.6" cy="13" r=".7" fill="currentColor" /><circle cx="16.4" cy="13" r=".7" fill="currentColor" /></>,
    brakes: <><circle cx="12" cy="12" r="8.3" /><circle cx="12" cy="12" r="3" /><path d="M12 4.2v2M12 17.8v2M4.2 12h2M17.8 12h2M6.5 6.5l1.4 1.4M16.1 16.1l1.4 1.4M17.5 6.5l-1.4 1.4M7.9 16.1l-1.4 1.4" /></>,
    disc: <><circle cx="12" cy="12" r="8.3" /><circle cx="12" cy="12" r="3.1" /><circle cx="12" cy="7.2" r=".85" fill="currentColor" /><circle cx="16.2" cy="14.4" r=".85" fill="currentColor" /><circle cx="7.8" cy="14.4" r=".85" fill="currentColor" /></>,
    pad: <><path d="M5.4 14.4h13.2v3.1a1.6 1.6 0 0 1-1.6 1.6H7a1.6 1.6 0 0 1-1.6-1.6z" /><path d="M6.3 14.4c0-3.5 2.6-6.4 5.7-6.4s5.7 2.9 5.7 6.4" /><path d="M9.5 14.4v-3.2M12 14.4v-3.9M14.5 14.4v-3.2" /></>,
    filter: <><path d="M3.5 5h17l-6.4 7.4V19l-4.2 2v-8.6z" /><path d="M6.5 8.2h11" /></>,
    spring: <><path d="M8.5 3.8h7M8.5 20.2h7M12 3.8v1.7M12 5.5l3.2 1.6-6.4 2.5 6.4 2.5-6.4 2.5 3.2 1.6v1.9" /></>,
    shock: <><rect x="8.8" y="3.6" width="6.4" height="9" rx="1.4" /><path d="M12 12.6v7.8M9 20.4h6M9.6 7h4.8" /></>,
    balljoint: <><circle cx="12" cy="8.6" r="3.4" /><path d="M12 12v4.4M9.4 20.4h5.2M8.4 16.4h7.2" /></>,
    bearing: <><circle cx="12" cy="12" r="8.2" /><circle cx="12" cy="12" r="4.4" /><circle cx="12" cy="6.4" r=".9" fill="currentColor" /><circle cx="17.6" cy="12" r=".9" fill="currentColor" /><circle cx="12" cy="17.6" r=".9" fill="currentColor" /><circle cx="6.4" cy="12" r=".9" fill="currentColor" /></>,
    engine: <><rect x="4.2" y="8.2" width="15.6" height="9.6" rx="2" /><path d="M8.6 8.2v9.6M15.4 8.2v9.6" /><path d="M9.6 5.6h4.8v2.6M12 5.6V3.4" /><path d="M6.2 12.4h1.2M16.6 12.4h1.2" /></>,
    belt: <><circle cx="7.4" cy="12" r="3.1" /><circle cx="16.6" cy="12" r="3.1" /><path d="M7.4 8.9h9.2M7.4 15.1h9.2" /></>,
    pump: <><rect x="3.6" y="7" width="12.4" height="10" rx="2" /><circle cx="9.8" cy="12" r="2.8" /><path d="M16 10.5h4.4M16 13.5h4.4M6 17v2.6M13 17v2.6" /></>,
    spark: <><path d="M9.2 3.6h5.6v4.2H9.2z" /><path d="M10.4 7.8v2.6M13.6 7.8v2.6" /><path d="M8.6 10.4h6.8v3.2H8.6z" /><path d="M10.6 13.6v3.4M13.4 13.6v3.4M10.6 17h2.8" /></>,
    battery: <><rect x="3" y="8" width="18" height="9.4" rx="2" /><path d="M7 8V5.8M11 8V5.8M17 8V5.8M7 17.4v2.2M17 17.4v2.2" /><path d="M6.6 11.6v2.4M5.4 12.8h2.4M14.4 12.8h3.2" /></>,
    lamp: <><path d="M4 8.8c5.4-1.8 10.6-1.8 16 0v6.4c-5.4 1.8-10.6 1.8-16 0z" /><circle cx="14.6" cy="12" r="2.4" /><path d="M4 12h3.4" /></>,
    body: <><path d="M3.4 16.4v-2.6c0-.6.4-1.1 1-1.3l2.3-.7 2.6-3.2c.3-.4.8-.6 1.3-.6h4.4c.5 0 1 .2 1.3.6l2.5 3.2 2.3.7c.6.2 1 .7 1 1.3v2.6" /><circle cx="7.4" cy="16.8" r="1.7" /><circle cx="16.6" cy="16.8" r="1.7" /><path d="M9.1 16.8h5.8" /></>,
    mirror: <><rect x="3.6" y="7.4" width="9.6" height="7.4" rx="2.2" /><path d="M13.2 11.1h4l2.6 1.4-2.6 1.4h-4" /></>,
    oil: <><path d="M10 3.4h4v2.2l1.5 1.7c.4.4.6 1 .6 1.6v10a1.4 1.4 0 0 1-1.4 1.4H9.3a1.4 1.4 0 0 1-1.4-1.4V8.9c0-.6.2-1.2.6-1.6L10 5.6z" /><path d="M10.4 13.4c0 1.4 1 2.4 2 2.4s2-1 2-2.4-2-3.4-2-3.4-2 2-2 3.4z" /></>,
    sensor: <><path d="M12 3.4v5.4" /><circle cx="12" cy="14" r="5.2" /><path d="M9.6 11.6h4.8M9.6 16.4h4.8" /></>,
    hose: <><path d="M3.6 16.4c4.2 0 4.2-8.4 8.4-8.4s4.2 8.4 8.4 8.4" /><path d="M3.6 14.4v4M20.4 14.4v4" /></>,
    wiper: <><path d="M4 17.4l12.6-8.8" /><path d="M3.4 17.4h4.2" /><path d="M17.2 8.2a6.4 6.4 0 0 0-3.6-4.2" /></>,
    accessory: <><circle cx="12" cy="12" r="8.2" /><circle cx="12" cy="12" r="2.6" /><path d="M3.8 12h5.6M14.6 12h5.6M12 14.6v5.4" /></>,
    search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></>,
    cart: <><path d="M3 4h2.2l2.3 10.5h9.8L19 7H6" /><circle cx="9" cy="19" r="1.4" /><circle cx="17" cy="19" r="1.4" /></>,
    phone: <><path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z" /></>,
    whatsapp: <><path d="M12 3.8a8.2 8.2 0 0 0-7 12.4L3.8 20l3.9-1.1A8.2 8.2 0 1 0 12 3.8z" /><path d="M9.2 8.6c.3 2.5 2.2 4.6 4.7 5.2.7.2 1.3-.3 1.3-1v-.8l-1.9-.7-.8.9c-1-.5-1.7-1.2-2.1-2.2l.9-.8-.7-1.9h-.7c-.6 0-1 .6-.7 1.3z" /></>,
    truck: <><path d="M2.5 6.5h10v9h-10zM12.5 10h4l3 3v2.5h-7z" /><circle cx="6" cy="18" r="1.6" /><circle cx="16.5" cy="18" r="1.6" /></>,
    heart: <><path d="M12 20s-7-4.4-7-9.2A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7 2.8C19 15.6 12 20 12 20z" /></>,
    shield: <><path d="M12 3.5 19 6v5.5c0 4-3 7-7 9-4-2-7-5-7-9V6z" /><path d="m9 11.8 2 2 4-4.2" /></>,
    check: <><path d="m4.5 12.5 5 5 10-11" /></>,
    chevron: <><path d="m9 5 7 7-7 7" /></>,
    arrow: <><path d="M20 12H4M10 6l-6 6 6 6" /></>,
    pin: <><path d="M12 21s6.5-6 6.5-10.5a6.5 6.5 0 1 0-13 0C5.5 15 12 21 12 21z" /><circle cx="12" cy="10.4" r="2.2" /></>,
    star: <><path d="m12 3.8 2.5 5.2 5.6.8-4 4 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4-4 5.6-.8z" /></>,
    close: <><path d="M6 6l12 12M18 6 6 18" /></>,
    box: <><path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z" /><path d="M4 7.5 12 12l8-4.5M12 12v9" /></>,
    card: <><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 10.5h18M7 14.5h4" /></>,
    clock: <><circle cx="12" cy="12" r="8.2" /><path d="M12 7.5V12l3 2" /></>,
    user: <><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20c1.2-3.6 3.8-5.2 7-5.2s5.8 1.6 7 5.2" /></>,
    play: <><path d="M8.5 5.6v12.8l10-6.4z" fill="currentColor" stroke="none" /></>,
    down: <><path d="m5 9 7 7 7-7" /></>,
    up: <><path d="m5 15 7-7 7 7" /></>,
    headset: <><path d="M4.2 14v-2.2a7.8 7.8 0 0 1 15.6 0V14" /><rect x="2.4" y="13.4" width="3.8" height="6" rx="1.6" /><rect x="17.8" y="13.4" width="3.8" height="6" rx="1.6" /><path d="M19.6 19.4c0 1.4-1.6 2.4-3.6 2.4" /></>,
    refresh: <><path d="M20 11.5A8 8 0 0 0 6.4 6.6L4 9" /><path d="M4 4.6V9h4.4" /><path d="M4 12.5a8 8 0 0 0 13.6 4.9L20 15" /><path d="M20 19.4V15h-4.4" /></>,
    grid: <><rect x="3.6" y="3.6" width="7" height="7" rx="1.6" /><rect x="13.4" y="3.6" width="7" height="7" rx="1.6" /><rect x="3.6" y="13.4" width="7" height="7" rx="1.6" /><rect x="13.4" y="13.4" width="7" height="7" rx="1.6" /></>,
    bolt: <><path d="M13.4 2.8 5.6 13.4h5.2l-1 7.8 8-10.8h-5.3z" /></>,
    wrench: <><path d="M14.4 6.4a4.4 4.4 0 0 0 5.8 5.8l-8 8a2.6 2.6 0 0 1-3.7-3.7z" /><path d="m14.4 6.4 2.2-2.2 3.6 3.6-2.2 2.2" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    minus: <><path d="M5 12h14" /></>,
    mail: <><rect x="3" y="5.4" width="18" height="13.2" rx="2.2" /><path d="m3.8 6.6 8.2 6 8.2-6" /></>,
    arrowL: <><path d="M4 12h16M14 6l6 6-6 6" /></>,
    info: <><circle cx="12" cy="12" r="8.4" /><path d="M12 11.2v5.2" /><circle cx="12" cy="7.9" r=".95" fill="currentColor" stroke="none" /></>,
};

export type IconName = keyof typeof D;

export function Icon({ name, size = 20, className }: { name: IconName | string; size?: number; className?: string }) {
    return (
        <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth={1.55} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            {D[name] ?? D.box}
        </svg>
    );
}

const RULES: [RegExp, IconName][] = [
    [/تيل/, 'pad'],
    [/طنبورة|طمبورة|قرص/, 'disc'],
    [/خرطوم|جلبة/, 'hose'],
    [/ماستر|اسطوانة/, 'pump'],
    [/حساس/, 'sensor'],
    [/فلتر/, 'filter'],
    [/مساعد/, 'shock'],
    [/سوستة/, 'spring'],
    [/بلوف|بيض|مقص|علاقة/, 'balljoint'],
    [/كوبلن|رمان|بلي/, 'bearing'],
    [/كاتينة|سير/, 'belt'],
    [/طرمبة|دينامو|مارش|موتور|ردياتير|ترموستات/, 'pump'],
    [/بوجيه|كويل/, 'spark'],
    [/بطارية/, 'battery'],
    [/كشاف|لمبة|إضاءة/, 'lamp'],
    [/مرايا/, 'mirror'],
    [/إكصدام|رفرف|كبوت|باب|شبكة|عتب|جوان/, 'body'],
    [/زيت|مياه|سائل|شحم|منظف/, 'oil'],
    [/مساحات/, 'wiper'],
];

export function partIcon(name: string, category: string): IconName {
    for (const [re, icon] of RULES) if (re.test(name)) return icon;
    return (category as IconName) in D ? (category as IconName) : 'box';
}

export const catIcon = (slug: string): IconName => (({
    brakes: 'brakes', filters: 'filter', suspension: 'spring', engine: 'engine',
    electrical: 'battery', body: 'body', oils: 'oil', accessories: 'accessory',
} as Record<string, IconName>)[slug] ?? 'box');
