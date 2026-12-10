/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface KneadingTechniqueDetail {
  id: string;
  category: 'hand' | 'machine';
  hydrationRangeLabel: string;
  title: string;
  subtitle: string;
  applicableHydration: { min: number; max: number };
  toolsNeeded: string[];
  recommendedFlours: string;
  phases: {
    stepNumber: number;
    title: string;
    duration: string;
    description: string;
    proTips: string;
  }[];
  temperatureAndFrictionControl: {
    estimatedFriction: string;
    overheatingRisk: string;
    preventativeMeasures: string[];
  };
}

export const TECHNIQUES_DATABASE: KneadingTechniqueDetail[] = [
  {
    id: 'hand_low',
    category: 'hand',
    hydrationRangeLabel: 'Bassa Idratazione (< 60%)',
    title: 'Tecnica a Pugno, Rullata e Compressione (Bassa Idratazione)',
    subtitle: 'Ideale per Pizza Napoletana Verace STG (55-60%), Pizza Tonda Scrocchiarella Romana (55%) e impasti tenaci',
    applicableHydration: { min: 45, max: 59.9 },
    toolsNeeded: ['Spianatoia in legno grezzo (faggio o abete)', 'Tarocco in acciaio o plastica rigida', 'Termometro a sonda'],
    recommendedFlours: 'Farine con W 200 - 280, con buon equilibrio tra tenacità ed estensibilità (P/L 0.5-0.6).',
    phases: [
      {
        stepNumber: 1,
        title: 'Scioglimento Lievito e Acqua di Base',
        duration: '3 minuti',
        description: 'Versare tutta l\'acqua nella madia o sul banco. Sciogliere il sale completamente, poi aggiungere una manciata di farina (circa 10%) per proteggere il lievito dal contatto diretto con la salinità elevata. Aggiungere il lievito e scioglierlo coi polpastrelli.',
        proTips: 'La sequenza acqua -> sale -> prima farina -> lievito è quella canonica prescritta dal disciplinare AVPN.'
      },
      {
        stepNumber: 2,
        title: 'Spolvero Graduale a Pioggia (Punto di Pasta)',
        duration: '7 - 10 minuti',
        description: 'Incorporare la farina restante a pioggia, lavorando in senso orario con una mano e sostenendo la massa con l\'altra. Quando la miscela perde appiccicosità e assume consistenza coesa, si raggiunge il "punto di pasta".',
        proTips: 'Non versare mai tutta la farina in un colpo solo per evitare la formazione di grumi asciutti.'
      },
      {
        stepNumber: 3,
        title: 'Compressione a Pugno e Chiusura',
        duration: '8 - 10 minuti',
        description: 'Spingere l\'impasto con il palmo della mano verso avanti, ripiegarlo su se stesso di 90° e ripetere il movimento con ritmo costante. Utilizzare la pressione del pugno chiuso per stirare la maglia glutinica fino a ottenere una superficie liscia, setosa e non appiccicosa.',
        proTips: 'Se l\'impasto oppone troppa resistenza o si strappa, coprirlo con un telo umido per 10 minuti (pausa di rilassamento).'
      }
    ],
    temperatureAndFrictionControl: {
      estimatedFriction: '+1.0°C a +1.5°C',
      overheatingRisk: 'Minimo. Le mani cedono poco calore rispetto agli organi meccanici.',
      preventativeMeasures: [
        'Utilizzare acqua fresca (16-18°C) se la temperatura ambiente supera i 24°C.',
        'Controllare che l\'impasto finito si trovi esattamente a 23-24°C.'
      ]
    }
  },

  {
    id: 'hand_mid',
    category: 'hand',
    hydrationRangeLabel: 'Media Idratazione (60% - 70%)',
    title: 'Tecnica Slap & Fold e Pieghe a Tre (Media Idratazione)',
    subtitle: 'Ideale per Focaccia Barese (68-72%), Sfincione Palermitano (68%) e impasti semiricchi con olio',
    applicableHydration: { min: 60.0, max: 70.0 },
    toolsNeeded: ['Ciotola ampia', 'Tarocco flessibile', 'Banco da lavoro leggermente oleato'],
    recommendedFlours: 'Farine W 260 - 300 con discreto contenuto proteico per reggere l\'espansione dei gas.',
    phases: [
      {
        stepNumber: 1,
        title: 'Autolisi Breve o Riposo Iniziale',
        duration: '20 - 30 minuti',
        description: 'Mescolare grossolanamente tutta la farina con il 90% dell\'acqua fino a idratare ogni granello. Lasciare riposare coperto: le amilasi e le proteasi inizieranno a rilassare le proteine del glutine rendendo l\'impasto duttile.',
        proTips: 'L\'autolisi rende l\'impasto più estensibile e riduce tempi e fatica d\'impastamento.'
      },
      {
        stepNumber: 2,
        title: 'Slap & Fold (Schiaffo sul Banco)',
        duration: '6 - 8 minuti',
        description: 'Infilare le dita sotto l\'impasto, sollevarlo in aria estendendolo, sbatterlo ("slap") sul piano di lavoro e ripiegarlo ("fold") su se stesso intrappolando aria al suo interno. Ruotare di 90° e ripetere.',
        proTips: 'Non infarinare il banco: l\'impasto deve sfruttare la leggera aderenza iniziale per allungarsi.'
      },
      {
        stepNumber: 3,
        title: 'Pieghe di Rinforzo a Tre (Portafoglio)',
        duration: '2 serie a intervalli di 15 min',
        description: 'Lasciare riposare 15 minuti in ciotola coperta, poi allungare l\'impasto a rettangolo sul banco e ripiegare il lembo destro verso il centro e il sinistro sopra di esso. Ruotare e chiudere a sfera (pirlatura).',
        proTips: 'Se la ricetta prevede grassi (olio EVO o strutto), inserirli verso la fine quando la maglia è già strutturata.'
      }
    ],
    temperatureAndFrictionControl: {
      estimatedFriction: '+1.5°C a +2.0°C',
      overheatingRisk: 'Basso. L\'energia meccanica manuale è moderata.',
      preventativeMeasures: [
        'Utilizzare acqua a temperatura compresa tra 12°C e 16°C.',
        'Mantenere pause di riposo al coperto per evitare evaporazione superficiale.'
      ]
    }
  },

  {
    id: 'hand_high',
    category: 'hand',
    hydrationRangeLabel: 'Alta Idratazione (> 70%)',
    title: 'Tecnica Rubaud, Coil Folds e Laminazione (Alta Idratazione)',
    subtitle: 'Indispensabile per Pizza in Teglia alla Romana (78-85%), Pinsa (78%) e Ciabatta Casereccia (80%)',
    applicableHydration: { min: 70.1, max: 90.0 },
    toolsNeeded: ['Ciotola rettangolare ampia o teca in policarbonato', 'Nebulizzatore d\'acqua per le mani', 'Tarocco sottile'],
    recommendedFlours: 'Farine di grande forza W 320 - 360, proteine 13-14%, capaci di assorbire l\'80% d\'acqua.',
    phases: [
      {
        stepNumber: 1,
        title: 'Miscelazione e Metodo Rubaud',
        duration: '10 minuti',
        description: 'Con la mano a coppetta inserita sotto la massa, sollevare rapidamente l\'impasto verso la parete della ciotola incorporando aria con un moto continuo circolare a pistone. Continuare finché la massa liquida comincia a staccarsi dai bordi.',
        proTips: 'Bagnarsi costantemente le mani con acqua fredda invece di aggiungere farina.'
      },
      {
        stepNumber: 2,
        title: 'Laminazione sul Banco Umido',
        duration: '5 minuti (dopo 20 min di riposo)',
        description: 'Inumidire il banco d\'acciaio con un velo d\'acqua. Rovesciare l\'impasto e afferrarlo dai bordi allargandolo delicatamente con entrambe le mani fino a creare un velo sottilissimo (laminazione). Ripiegare a pacchetto.',
        proTips: 'Questa tecnica orienta le catene di gliadina e glutenina in modo tridimensionale senza strapparle.'
      },
      {
        stepNumber: 3,
        title: 'Coil Folds a Rotolo (Pieghe in Vasca)',
        duration: '3 serie ogni 30 minuti',
        description: 'Con le mani bagnate, infilare le dita sotto il centro dell\'impasto nella vasca, sollevarlo lasciando che i due capi cadano verso il basso ripiegandosi sotto se stessi a rotolo. Ruotare di 90° e ripetere.',
        proTips: 'Al termine delle tre pieghe la massa sarà tesa, lucida e piena di grandi bolle di gas intrappolate.'
      }
    ],
    temperatureAndFrictionControl: {
      estimatedFriction: '+1.0°C a +1.8°C',
      overheatingRisk: 'Basso a mano, ma l\'impasto freddo facilita l\'incordatura: iniziare con acqua da frigo (4-6°C).',
      preventativeMeasures: [
        'Utilizzare acqua gelata (anche con cubetti di ghiaccio tritato).',
        'Effettuare la maturazione a 4°C per 24-48 ore prima della stesura.'
      ]
    }
  },

  {
    id: 'machine_planetary',
    category: 'machine',
    hydrationRangeLabel: 'Macchina: Planetaria con Gancio & Foglia (K)',
    title: 'Guida Operativa: Impastatrice Planetaria Domestica / Semi-Pro',
    subtitle: 'Gestione dell\'incordatura, alternanza foglia-gancio e prevenzione del surriscaldamento da attrito',
    applicableHydration: { min: 50.0, max: 85.0 },
    toolsNeeded: ['Planetaria con foglia (foglia/K) e gancio a spirale', 'Termometro laser o a sonda', 'Vasca in acciaio inox fredda'],
    recommendedFlours: 'Farine con W proporzionato all\'idratazione (W 240 per 60%, W 320+ per 75-80%).',
    phases: [
      {
        stepNumber: 1,
        title: 'Partenza con Foglia (K) e 75% dell\'Acqua',
        duration: '4 - 5 minuti a Vel. 1',
        description: 'Montare la foglia (K). Inserire tutta la farina, il lievito e il primo 70-75% dell\'acqua fredda. Lavorare a velocità minima (Vel. 1) per 4-5 minuti fino a quando la farina è completamente idratata e comincia a fare massa.',
        proTips: 'La foglia raccoglie e idrata rapidamente farina e acqua all\'avvio prima di passare al gancio.'
      },
      {
        stepNumber: 2,
        title: 'Passaggio al Gancio e Inserimento Sale',
        duration: '3 minuti a Vel. 1-2',
        description: 'Sostituire la foglia con il gancio a spirale. Aggiungere il sale e lasciarlo incorporare a velocità 1 per 2 minuti finché la vasca non torna pulita.',
        proTips: 'Non forzare la velocità prima che il sale sia completamente assorbito.'
      },
      {
        stepNumber: 3,
        title: 'Goccia a Goccia dell\'Acqua Residua & Olio (Incordatura)',
        duration: '5 - 7 minuti a Vel. 2 (max Vel. 3 a impulsi)',
        description: 'Aumentare a velocità 2. Aggiungere l\'acqua rimanente a filo sottilissimo (a piccoli cucchiai o goccia a goccia), attendendo che ogni dose sia assorbita prima della successiva. Infine versare l\'eventuale olio a filo. L\'impasto deve "arrampicarsi" sul gancio lasciando le pareti della ciotola a specchio.',
        proTips: 'Se la massa si sgrana o si scalda oltre i 25°C, fermare la macchina e riporre la ciotola 10 minuti in freezer.'
      }
    ],
    temperatureAndFrictionControl: {
      estimatedFriction: '+6.0°C a +9.0°C (alto attrito del fondo e rotazione planetaria)',
      overheatingRisk: 'CRITICO. Il motore superiore e l\'attrito sulla vasca possono surriscaldare l\'impasto oltre i 26°C degradando il glutine.',
      preventativeMeasures: [
        'Tenere la ciotola d\'acciaio e il gancio in frigorifero per 1 ora prima di impastare.',
        'Utilizzare acqua da frigorifero (3-5°C).',
        'Non superare mai velocità 2 prolungata con impasti duri.',
        'Misurare la temperatura ogni 3 minuti con termometro a sonda.'
      ]
    }
  },

  {
    id: 'machine_spiral',
    category: 'machine',
    hydrationRangeLabel: 'Macchina: Impastatrice a Spirale Professionale',
    title: 'Guida Operativa: Impastatrice a Spirale (Mono o Doppia Velocità)',
    subtitle: 'Il gold standard dell\'Arte Bianca professionale. Chiusura rapida con minimo surriscaldamento e massima ossigenazione.',
    applicableHydration: { min: 55.0, max: 90.0 },
    toolsNeeded: ['Impastatrice a spirale con piantone frangipasta', 'Termometro a sonda calibrato', 'Caraffa graduata con beccuccio'],
    recommendedFlours: 'Qualsiasi farina professionale calibrata secondo lo stile desiderato.',
    phases: [
      {
        stepNumber: 1,
        title: '1ª Velocità: Amalgama e Distribuzione',
        duration: '5 - 7 minuti (90-100 RPM)',
        description: 'Inserire farina e prefermento (o lievito). Avviare la spirale in 1ª velocità e versare circa il 60-65% dell\'acqua nei primi 2 minuti. Attendere che la farina assorba il liquido formando una massa omogenea attorno al frangipasta.',
        proTips: 'La prima velocità serve solo a miscelare senza sottoporre le maglie a stiramento violento.'
      },
      {
        stepNumber: 2,
        title: 'Aggiunta del Sale',
        duration: '2 minuti in 1ª velocità',
        description: 'Spargere il sale su tutta la superficie. Il sale rinforzerà istantaneamente i ponti dissolfuro della maglia glutinica, aumentando la resistenza elastica.',
        proTips: 'Attendere che l\'impasto si stacchi completamente dal fondo della vasca.'
      },
      {
        stepNumber: 3,
        title: '2ª Velocità: Incordatura Rapida e Acqua a Filo',
        duration: '4 - 6 minuti (180-200 RPM)',
        description: 'Passare in 2ª velocità. Versare l\'acqua rimanente a filo costante mentre la spirale comprime la pasta contro il piantone. L\'impasto deve diventare lucido, setoso e compatto, staccandosi perfettamente dalla vasca rotante.',
        proTips: 'Arrestare la macchina appena l\'impasto è incordato; prolungare la lavorazione provocherebbe lo snervamento glutinico.'
      }
    ],
    temperatureAndFrictionControl: {
      estimatedFriction: '+8.0°C a +12.0°C (dipende dal tempo totale e dalla velocità)',
      overheatingRisk: 'Significativo a fine corsa in 2ª velocità.',
      preventativeMeasures: [
        'Regola del calore: Acqua = (3 × Temp Target) - (Temp Farina + Temp Ambiente + Frizione 9°C).',
        'Se il calcolo richiede acqua sotto i 3°C, sostituire parte dell\'acqua con scaglie di ghiaccio nel primo inserimento.',
        'Temperatura target di uscita per impasti con biga: 20-22°C; per impasto diretto: 23-24°C.'
      ]
    }
  }
];
