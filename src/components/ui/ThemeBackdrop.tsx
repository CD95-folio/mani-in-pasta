import React, { useEffect, useState } from 'react';
import { DoughStyleId } from '../../types/dough';
import { DISCIPLINARY_DATABASE } from '../../data/disciplinaryDatabase';
import { RECIPE_THEMES, mixHex } from '../../data/recipeThemes';

interface Props {
  /** Ricetta che colora lo sfondo. null = sfondo neutro. */
  styleId: DoughStyleId | null;
  /** Sfondo neutro ma scuro: serve quando la pagina ha testo bianco e nessuna ricetta scelta. */
  dark?: boolean;
}

interface Layer {
  key: string;
  url: string | null;
}

/**
 * Sfondo fisso dietro a tutta l'app.
 * - Senza ricetta: neutro, con due aloni morbidi in lento movimento.
 * - Con ricetta: la sua foto, sfocata e tinta con i suoi colori. Il cambio è una dissolvenza.
 */
export const ThemeBackdrop: React.FC<Props> = ({ styleId, dark = false }) => {
  const nextUrl = styleId ? DISCIPLINARY_DATABASE[styleId].imageUrl : null;
  const [layers, setLayers] = useState<Layer[]>([{ key: String(styleId), url: nextUrl }]);

  useEffect(() => {
    setLayers((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.url === nextUrl) return prev;
      // tiene lo strato precedente per la dissolvenza, poi lo toglie
      return [...prev.slice(-1), { key: `${styleId}-${Date.now()}`, url: nextUrl }];
    });
    const t = window.setTimeout(() => setLayers((prev) => prev.slice(-1)), 1000);
    return () => window.clearTimeout(t);
  }, [nextUrl, styleId]);

  const theme = styleId ? RECIPE_THEMES[styleId] : null;
  const veil = theme
    ? `radial-gradient(120% 80% at 50% 10%, ${theme.deep}b8 0%, ${theme.deep}d4 52%, ${mixHex(theme.deep, '#181415', 0.35)}e8 100%)`
    : dark
    ? 'radial-gradient(115% 85% at 18% 10%, rgba(36, 78, 123, 0.42) 0%, rgba(27, 33, 45, 0.72) 48%, rgba(21, 25, 34, 0.88) 100%)'
    : 'transparent';

  return (
    <div className="backdrop" aria-hidden="true">
      {/* aloni atmosferici, ben visibili e stratificati quando nessuna ricetta è attiva */}
      <div
        style={{ opacity: theme ? 0 : dark ? 0.72 : 1, transition: 'opacity 900ms' }}
        className="absolute inset-0"
      >
        <div className="flour-blob" style={{ width: '48vw', height: '48vw', left: '-10vw', top: '-12vh', background: 'var(--blob-1)' }} />
        <div className="flour-blob" style={{ width: '40vw', height: '40vw', right: '-8vw', top: '26vh', background: 'var(--blob-2)', animationDelay: '-9s' }} />
        <div className="flour-blob" style={{ width: '36vw', height: '36vw', left: '28vw', bottom: '-16vh', background: 'var(--blob-3)', animationDelay: '-17s' }} />
      </div>

      {layers.map((layer, i) => (
        <div
          key={layer.key}
          className="backdrop-layer"
          data-visible={layer.url && i === layers.length - 1 ? 'true' : 'false'}
          style={{
            backgroundImage: layer.url ? `url("${layer.url}")` : undefined,
            filter: 'blur(26px) saturate(1.15)',
          }}
        />
      ))}

      <div className="backdrop-veil" style={{ background: veil, opacity: theme || dark ? 1 : 0 }} />
    </div>
  );
};
