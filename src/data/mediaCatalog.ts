/**
 * Clip dimostrative per le tecniche di impasto.
 *
 * Nessun video è ospitato da noi: si incorporano da YouTube (canali citati nell'app)
 * oppure si puntano file/GIF esterni. Per aggiungere o cambiare una clip basta
 * modificare questa lista: l'interfaccia si adatta da sola.
 *
 * Campi:
 *  - youtubeId   ID del video (la parte dopo "v=" nell'indirizzo)
 *  - start / end secondi di inizio e fine riproduzione (opzionali)
 *  - videoUrl    file video diretto (.mp4/.webm) o GIF, in alternativa a youtubeId
 *  - searchQuery se non c'è una clip verificata, il pulsante apre questa ricerca su YouTube
 *  - credit      chi ha realizzato la clip (mostrato sotto il video)
 *  - caption     cosa mostra davvero la clip
 *  - related     true se la clip mostra una tecnica affine ma non identica: l'interfaccia lo dichiara
 */

export interface TechniqueClip {
  youtubeId?: string;
  start?: number;
  end?: number;
  videoUrl?: string;
  searchQuery: string;
  credit?: string;
  caption?: string;
  related?: boolean;
}

export const TECHNIQUE_CLIPS: Record<string, TechniqueClip> = {
  // Impasto a mano, bassa idratazione (pugno e compressione)
  hand_low: {
    searchQuery: 'impasto pizza napoletana a mano tecnica pugno',
  },

  // Impasto a mano, media idratazione (slap & fold)
  // Verificata: The Perfect Loaf, "Kneading with slap and fold"
  hand_mid: {
    youtubeId: 'Qzx7dxuvaCo',
    searchQuery: 'slap and fold technique kneading dough',
    credit: 'The Perfect Loaf',
    caption: 'Slap & fold su un impasto idratato: la maglia glutinica si rafforza in pochi minuti.',
  },

  // Impasto a mano, alta idratazione (Rubaud, pieghe a spirale)
  // Clip affine, non identica: The Perfect Loaf mostra le pieghe in ciotola, dove l'impasto
  // non lascia mai il recipiente (come nel Rubaud). Quando trovi un video del Rubaud o delle
  // coil folds che ti piace, sostituisci youtubeId e togli "related".
  hand_high: {
    youtubeId: '5u5_8aWBQL0',
    searchQuery: 'metodo Rubaud coil folds alta idratazione',
    credit: 'The Perfect Loaf',
    caption: 'Pieghe in ciotola: un impasto molto idratato si lavora senza toglierlo dal recipiente.',
    related: true,
  },

  machine_planetary: {
    searchQuery: 'impastatrice planetaria impasto pizza foglia gancio',
  },

  machine_spiral: {
    searchQuery: 'impastatrice a spirale impasto pizza come usare',
  },
};

export function youtubeEmbedUrl(clip: TechniqueClip): string | null {
  if (!clip.youtubeId) return null;
  const params = new URLSearchParams({
    autoplay: '1',
    mute: '1',
    playsinline: '1',
    rel: '0',
    modestbranding: '1',
    loop: '1',
    playlist: clip.youtubeId,
  });
  if (clip.start !== undefined) params.set('start', String(clip.start));
  if (clip.end !== undefined) params.set('end', String(clip.end));
  return `https://www.youtube-nocookie.com/embed/${clip.youtubeId}?${params.toString()}`;
}

export function youtubePosterUrl(clip: TechniqueClip): string | null {
  return clip.youtubeId ? `https://i.ytimg.com/vi/${clip.youtubeId}/hqdefault.jpg` : null;
}

export function youtubeWatchUrl(clip: TechniqueClip): string {
  return clip.youtubeId
    ? `https://www.youtube.com/watch?v=${clip.youtubeId}`
    : `https://www.youtube.com/results?search_query=${encodeURIComponent(clip.searchQuery)}`;
}

/**
 * Video di sfondo per la Home (opzionale).
 * Metti qui l'indirizzo diretto di un breve .mp4/.webm (senza audio, pochi MB) e la Home lo userà
 * al posto della rotazione di foto. Lascia null per usare le foto delle ricette.
 */
export const HOME_HERO_VIDEO_URL: string | null = null;
