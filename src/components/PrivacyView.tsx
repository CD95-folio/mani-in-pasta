import React from 'react';
import { PRIVACY_CONTACT } from '../config/about';
import { t } from '../i18n/messages';

const LINKS = [
  {
    key: 'privacy.link.github',
    href: 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',
  },
  { key: 'privacy.link.google', href: 'https://policies.google.com/privacy' },
] as const;

/** Pagina Privacy: breve e in linguaggio semplice. Raggiungibile dal piè di pagina. */
export const PrivacyView: React.FC = () => (
  <div className="view-enter mx-auto max-w-2xl space-y-5">
    <h1 className="font-serif text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">{t('privacy.title')}</h1>
    <section className="glass space-y-3 rounded-3xl p-5 text-base leading-relaxed text-stone-700 sm:p-6">
      <p>{t('privacy.hosting')}</p>
      <p>{t('privacy.links')}</p>
      <ul className="list-disc space-y-1 pl-5">
        {LINKS.map((l) => (
          <li key={l.href}>
            <a
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[var(--accent-text)] underline underline-offset-4 hover:no-underline"
            >
              {t(l.key)}
            </a>
          </li>
        ))}
      </ul>
      <p>{t('privacy.device')}</p>
      <p>{t('privacy.youtube')}</p>
      <p>{t('privacy.nothing')}</p>
      {PRIVACY_CONTACT && (
        <p>
          {t('privacy.contact')}{' '}
          <a href={`mailto:${PRIVACY_CONTACT}`} className="font-bold text-[var(--accent-text)] underline underline-offset-4">
            {PRIVACY_CONTACT}
          </a>
          .
        </p>
      )}
    </section>
  </div>
);
