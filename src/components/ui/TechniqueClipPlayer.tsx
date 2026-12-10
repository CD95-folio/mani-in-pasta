import React, { useState } from 'react';
import { ExternalLink, Hand, Play, Search } from 'lucide-react';
import {
  TechniqueClip,
  youtubeEmbedUrl,
  youtubePosterUrl,
  youtubeWatchUrl,
} from '../../data/mediaCatalog';
import { t } from '../../i18n/messages';

interface Props {
  clip: TechniqueClip;
  title: string;
}

/**
 * Mini video dimostrativo di una tecnica.
 * - Clip YouTube: anteprima subito, riproduzione muta in loop al tocco (così non consuma dati finché non serve).
 * - Nessuna clip verificata: riquadro con il pulsante che apre la ricerca giusta su YouTube.
 * - Se un video non si apre, il link "Apri su YouTube" resta sempre disponibile.
 */
export const TechniqueClipPlayer: React.FC<Props> = ({ clip, title }) => {
  const [playing, setPlaying] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);

  const embed = youtubeEmbedUrl(clip);
  const poster = youtubePosterUrl(clip);
  const hasClip = Boolean(embed);

  if (!hasClip) {
    return (
      <div className="clip-frame rounded-2xl">
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-white"
          style={{
            background:
              'radial-gradient(120% 90% at 30% 15%, color-mix(in srgb, var(--accent) 80%, white), var(--accent-strong) 55%, var(--accent-deep))',
          }}
        >
          <Hand className="h-9 w-9 opacity-90" aria-hidden="true" />
          <p className="max-w-xs text-sm font-semibold">{t('clip.coming_soon')}</p>
          <a
            href={youtubeWatchUrl(clip)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-surface px-4 py-2.5 text-xs font-bold text-stone-900 shadow-lg transition hover:scale-[1.03] active:scale-95"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            {t('clip.search_yt')}
          </a>
        </div>
      </div>
    );
  }

  return (
    <figure className="space-y-2">
      <div className="clip-frame rounded-2xl shadow-xl ring-1 ring-black/10">
        {playing && embed ? (
          <iframe
            src={embed}
            title={t('clip.demo_title', { title })}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group absolute inset-0 block h-full w-full"
            aria-label={t('clip.play_aria', { cap: title })}
          >
            {poster && !posterFailed ? (
              <img
                src={poster}
                alt=""
                loading="lazy"
                onError={() => setPosterFailed(true)}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <span
                className="absolute inset-0"
                style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-deep))' }}
              />
            )}
            <span className="absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/10" />
            <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-surface text-[var(--accent-text)] shadow-2xl pulse-ring">
              <Play className="ml-1 h-7 w-7" fill="currentColor" aria-hidden="true" />
            </span>
          </button>
        )}
      </div>

      <figcaption className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-stone-600">
        <span className="min-w-0">
          {clip.related && (
            <span className="mr-1.5 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">
              {t('clip.badge_similar')}
            </span>
          )}
          {clip.caption}
          {clip.credit && <span className="text-stone-500"> · {clip.credit}</span>}
        </span>
        <a
          href={youtubeWatchUrl(clip)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-bold text-[var(--accent-text)] hover:underline"
        >
          {t('clip.open_yt')} <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </figcaption>
    </figure>
  );
};
