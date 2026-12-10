/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface GlossaryTerm {
  term: string;
  category: 'fase' | 'farina' | 'fermentazione' | 'gesto';
  shortDefinition: string;
  detailedExplanation: string;
  proTip?: string;
}

export const BAKER_GLOSSARY: Record<string, GlossaryTerm> = {
  'autolisi': {
    term: 'Autolisi',
    category: 'fase',
    shortDefinition: 'Riposo preliminare di sola farina e acqua prima dell\'impasto vero e proprio.',
    detailedExplanation: 'Tecnica descritta da Raymond Calvel: si mescolano solo farina e acqua lasciando riposare 20–60 minuti prima di aggiungere lievito e sale. Riduce i tempi di impastamento e aumenta l\'estensibilità.',
    proTip: 'Ideale per farine molto forti (W > 300) per 30-60 minuti.'
  },
  'puntata': {
    term: 'Puntata (Prima Lievitazione in Massa)',
    category: 'fase',
    shortDefinition: 'La fase di riposo dell\'impasto intero, subito dopo la chiusura e prima dello staglio.',
    detailedExplanation: 'Durante la puntata la massa sviluppa la prima generazione di anidride carbonica e alcoli aromatici. Può avvenire a temperatura ambiente (1-2 ore) o prolungarsi in frigorifero a 4°C per la maturazione enzimatica lenta.',
    proTip: 'Un impasto ben puntato risulta gonfio, teso e al tatto cede leggermente tornando lentamente in posizione.'
  },
  'staglio': {
    term: 'Staglio (Porzionamento e Pirlatura)',
    category: 'gesto',
    shortDefinition: 'La divisione dell\'impasto in panetti singoli del peso desiderato.',
    detailedExplanation: 'Con il tarocco si tagliano le porzioni esatte (es. 260g per la napoletana, 650g per la teglia) e si "pirlano" facendole roteare sul banco con il palmo per sigillare la base e dare tensione superficiale.',
    proTip: 'Non strappare mai la pasta: usa un colpo netto di tarocco per non lacerare il glutine.'
  },
  'appretto': {
    term: 'Appretto (Seconda Lievitazione dei Panetti)',
    category: 'fase',
    shortDefinition: 'La lievitazione finale dei panetti formati fino al momento dell\'infornata.',
    detailedExplanation: 'I panetti riposano nei cassetti o contenitori chiusi per 4-8 ore a temperatura ambiente. Durante l\'appretto il reticolo glutinico si rilassa, consentendo la stesura a mano senza ritiri elastici ("effetto molla").',
    proTip: 'Se il panetto fa resistenza e torna indietro mentre lo stendi, l\'appretto non è ancora completo.'
  },
  'pirlatura': {
    term: 'Pirlatura',
    category: 'gesto',
    shortDefinition: 'Movimento circolare con i palmi delle mani per arrotondare e tendere la superficie del panetto.',
    detailedExplanation: 'Permette di intrappolare i gas di lievitazione all\'interno della sfera creando una pelle esterna liscia e priva di fessure da cui potrebbe sfuggire l\'anidride carbonica.',
  },
  'w_forza': {
    term: 'Forza Alveografica (W)',
    category: 'farina',
    shortDefinition: 'L\'energia meccanica necessaria per rompere una bolla di pasta all\'alveografo di Chopin.',
    detailedExplanation: 'Indica la capacità della farina di assorbire liquidi e trattenere i gas durante le ore di fermentazione:\n• W 160-200: Farine deboli (biscotti, pizze veloci 4h)\n• W 220-280: Farine medie (Napoletana 8-24h)\n• W 300-360: Farine di forza (Teglia romana 80% idratazione, canotto con biga, 48-72h)',
    proTip: 'Per idratazioni > 75%, non scendere mai sotto W 300.'
  },
  'rapporto_pl': {
    term: 'Rapporto P/L (Tenacità / Estensibilità)',
    category: 'farina',
    shortDefinition: 'Equilibrio tra la resistenza alla deformazione (P) e l\'allungamento prima della rottura (L).',
    detailedExplanation: 'Un valore ideale per pizza e focaccia è compreso tra 0.50 e 0.65. Se P/L è > 0.8 l\'impasto sarà troppo rigido e tenderà a restringersi; se è < 0.40 risulterà colloso e si straccerà facilmente.',
  },
  'incordatura': {
    term: 'Incordatura',
    category: 'fase',
    shortDefinition: 'Il punto perfetto in cui il glutine forma una maglia elastica, setosa e non appiccicosa.',
    detailedExplanation: 'In planetaria o spirale, si manifesta quando l\'impasto si aggrappa all\'organo di lavoro lasciando le pareti e il fondo della ciotola completamente puliti a specchio.',
    proTip: 'Se dopo aver incorporato tutta l\'acqua l\'impasto si scalda oltre i 25°C, fermati subito per non rischiare di snervarlo.'
  },
  'frizione': {
    term: 'Frizione Meccanica',
    category: 'fase',
    shortDefinition: 'Il calore trasmesso all\'impasto dal moto rotatorio delle braccia della macchina.',
    detailedExplanation: 'La rotazione genera attrito termico: +1°C a mano, +6°C in planetaria lenta, fino a +11°C in spirale veloce. La "Regola del calore" calcola la temperatura dell\'acqua da versare per sottrarre questo riscaldamento.',
  },
  'ombrisalli': {
    term: 'Ombrisalli (Fossette della Focaccia)',
    category: 'gesto',
    shortDefinition: 'I tipici fori impressi con i polpastrelli nella Focaccia Genovese per accogliere la salamoia.',
    detailedExplanation: 'Si praticano con decisione con le tre dita centrali di entrambe le mani, dal fondo verso l\'alto, lasciando lo spazio alla caratteristica emulsione di olio EVO e acqua per creare il contrasto tra crosta dorata e cuore morbidissimo.',
  },
  'biga': {
    term: 'Biga Tradizionale Italiana',
    category: 'fermentazione',
    shortDefinition: 'Pre-fermento solido e asciutto (idratazione 44-48%) a base di farina, acqua e 1% di lievito.',
    detailedExplanation: 'Pre-fermento asciutto lasciato sgranato per 2–3 minuti e fermentato a 16–18°C per 16–24 ore. Dona grande sviluppo al cornicione e aromi complessi.',
  },
  'poolish': {
    term: 'Poolish (Pre-fermento Liquido)',
    category: 'fermentazione',
    shortDefinition: 'Pre-fermento liquido al 100% di idratazione (stesso peso di farina e acqua) con una minima quota di lievito.',
    detailedExplanation: 'Originario della Polonia e perfezionato dai fornai francesi e italiani. Fermenta per 8-16 ore sviluppando un profumo dolce, lattico e fruttato, ideale per ciabatta e teglia croccante.',
  },
  'licoli': {
    term: 'Li.Co.Li (Lievito Madre Liquido)',
    category: 'fermentazione',
    shortDefinition: 'Lievito naturale a coltura liquida con idratazione al 100%, rinfrescato in parti uguali.',
    detailedExplanation: 'Facile da gestire rispetto alla pasta madre solida: conferisce aromi acetici e lattici complessi, prolunga la conservabilità e ammorbidisce la mollica.',
  }
};
