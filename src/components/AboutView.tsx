import React from 'react';
import { ABOUT_LINK } from '../config/about';
import { useLocale } from '../i18n/LocaleProvider';
import { t } from '../i18n/messages';
import { useEffectiveDark } from '../utils/theme';
import { assetUrl } from '../config/hosting';

/** Pagina «Il progetto»: breve, in prima persona, con lo stesso tono del resto del sito. */
const SECTIONS = ['why', 'how', 'me'] as const;

export const AboutView: React.FC = () => {
  useLocale();
  const isDark = useEffectiveDark();

  return (
    <div className="view-enter mx-auto max-w-2xl space-y-5">
      <header className="space-y-3 text-center">
        <img
          src={assetUrl(isDark ? 'logo/mip-simbolo-invertito.svg' : 'logo/mip-simbolo-colore.svg')}
          alt=""
          width="72"
          height="72"
          className="mx-auto h-[72px] w-[72px]"
        />
        <h1 className="font-serif text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">{t('about.title')}</h1>
        <p className="text-base leading-relaxed text-stone-700">{t('about.intro')}</p>
      </header>

      {SECTIONS.map((id) => (
        <section key={id} className="glass rounded-3xl p-5 sm:p-6">
          <h2 className="font-serif text-xl font-bold text-stone-900">{t(`about.${id}.title`)}</h2>
          <p className="mt-2 text-base leading-relaxed text-stone-700">{t(`about.${id}.text`)}</p>
        </section>
      ))}

      <section className="glass rounded-3xl p-5 sm:p-6">
        <h2 className="font-serif text-xl font-bold text-stone-900">{t('about.meet.title')}</h2>
        {ABOUT_LINK ? (
          <a
            href={ABOUT_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-[#B85D38] px-5 text-base font-bold text-white hover:bg-[#9F4926] keep-light"
          >
            {t('about.meet.cta')}
          </a>
        ) : (
          <p className="mt-2 text-base leading-relaxed text-stone-700">{t('about.meet.soon')}</p>
        )}
      </section>

      <p className="pb-2 text-center font-serif text-lg italic text-stone-700">{t('about.bye')}</p>
    </div>
  );
};
