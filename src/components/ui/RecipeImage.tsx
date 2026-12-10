import React, { useState } from 'react';
import { DoughStyleId } from '../../types/dough';
import { RECIPE_THEMES, mixHex } from '../../data/recipeThemes';

interface Props {
  src: string;
  alt: string;
  styleId: DoughStyleId;
  className?: string;
  loading?: 'lazy' | 'eager';
}

/**
 * Foto della ricetta. Se l'immagine non carica (link scaduto, rete assente)
 * mostra un fondo nei colori della ricetta invece di un'icona rotta.
 */
export const RecipeImage: React.FC<Props> = ({ src, alt, styleId, className = '', loading = 'lazy' }) => {
  const [failed, setFailed] = useState(false);
  const theme = RECIPE_THEMES[styleId];

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={className}
        style={{
          background: `radial-gradient(120% 90% at 30% 20%, ${mixHex(theme.accent, '#ffffff', 0.2)}, ${theme.accentStrong} 55%, ${theme.deep})`,
        }}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
