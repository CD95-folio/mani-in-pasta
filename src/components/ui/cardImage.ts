/**
 * Immagine delle carte ricetta (selettore ricette e catalogo in Home).
 * UN SOLO POSTO per regolare tutte le carte. Se il cibo è ancora tagliato, cambia SOLO queste righe.
 *
 * CARD_IMAGE_ASPECT  larghezza / altezza dell'immagine. Prima era '16 / 10' (troppo bassa: tagliava il cibo).
 *                    Più il SECONDO numero è grande rispetto al primo, più l'immagine è ALTA.
 *                    Dalla più bassa alla più alta: '16 / 10' · '4 / 3' · '5 / 4' · '1 / 1' · '4 / 5'
 * CARD_IMAGE_ANCHOR  quale parte della foto resta visibile quando serve un ritaglio.
 *                    70% = ancorata verso il basso, così si vede il piatto e non lo sfondo.
 *                    (La classe va scritta per intero, altrimenti Tailwind non la trova.)
 * CARD_IMAGE_FADE    sfumatura dall'immagine al riquadro del testo, al posto della linea dritta.
 *                    Usa il colore della carta (--mip-surface): vale in chiaro e in scuro.
 */
export const CARD_IMAGE_ASPECT = '5 / 4';

export const CARD_IMAGE_ANCHOR = 'object-[50%_70%]';

export const CARD_IMAGE_FADE_HEIGHT = '24%';

export const CARD_IMAGE_FADE =
  'linear-gradient(to bottom, transparent 0%, color-mix(in srgb, var(--mip-surface) 40%, transparent) 55%, var(--mip-surface) 100%)';
