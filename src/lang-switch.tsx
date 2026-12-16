import React from 'react';
import { Link } from '@instinct/files';
import { useI18n, withLang, stripLang, type Lang } from './i18n';

/* Arabic / English switch. It rewrites the current path with the other language
   prefix and keeps the visitor on the same page. */
export function LangSwitch({ pathname }: { pathname: string }) {
    const { lang, t } = useI18n();
    const other: Lang = lang === 'ar' ? 'en' : 'ar';
    const target = withLang(other, stripLang(pathname));
    return (
        <Link className="pe-lang" to={target} aria-label={t('nav.langToLabel')} hrefLang={other}>
            <span className={lang === 'ar' ? 'is-on' : ''}>العربية</span>
            <i aria-hidden="true">|</i>
            <span className={lang === 'en' ? 'is-on' : ''}>English</span>
        </Link>
    );
}

