import type { TranslatedLocale } from './stylesData';

export interface TechniqueTranslation {
  hydrationRangeLabel: string;
  title: string;
  subtitle: string;
  toolsNeeded: string[];
  recommendedFlours: string;
  phases: {
    title: string;
    duration: string;
    description: string;
    proTips: string;
  }[];
  estimatedFriction: string;
  overheatingRisk: string;
  preventativeMeasures: string[];
}

export interface ToppingTranslation {
  name: string;
  description: string;
  officialSource: string;
  ingredients: {
    name: string;
    notes: string;
  }[];
  assemblyInstructions: string[];
}

export interface GlossaryTranslation {
  term: string;
  shortDefinition: string;
  detailedExplanation: string;
  proTip?: string;
}

export const TOPPING_CATEGORY_I18N: Record<TranslatedLocale, Record<string, string>> = {
  en: { rossa: 'Red Tomato', bianca: 'White', focaccia: 'Focaccia', rustica: 'Rustic' },
  zh: { rossa: '经典红酱', bianca: '白酱风味', focaccia: '佛卡夏类', rustica: '地方风味' },
  ja: { rossa: 'ロッサ（トマト）', bianca: 'ビアンカ（白）', focaccia: 'フォカッチャ', rustica: '郷土風' },
};

export const GLOSSARY_CATEGORY_I18N: Record<TranslatedLocale, Record<string, string>> = {
  en: { fase: 'Stage', farina: 'Flour', fermentazione: 'Fermentation', gesto: 'Technique' },
  zh: { fase: '工艺阶段', farina: '面粉特性', fermentazione: '发酵工艺', gesto: '手法技巧' },
  ja: { fase: '工程', farina: '小麦粉', fermentazione: '発酵', gesto: '成形技法' },
};

export const CLIPS_I18N: Record<TranslatedLocale, Record<string, { caption?: string }>> = {
  en: {
    hand_low: { caption: 'Fist, roll and compression kneading for low-hydration doughs.' },
    hand_mid: { caption: 'Slap & fold on hydrated dough: gluten strengthens in just a few minutes.' },
    hand_high: { caption: 'Bowl folds: high-hydration dough is built cleanly without ever leaving the tub.' },
    machine_planetary: { caption: 'Home stand mixer kneading with flat beater followed by dough hook.' },
    machine_spiral: { caption: 'Spiral mixer kneading for optimal gluten structure and temperature control.' },
  },
  zh: {
    hand_low: { caption: '低含水面团手工揉压：通过拳压与折叠迅速融合面粉与水分。' },
    hand_mid: { caption: '中高含水面团甩打折叠（Slap & Fold）：几分钟内迅速建立面筋网络。' },
    hand_high: { caption: '盆内折叠实操：超高含水面团无需出盆即可构建饱满弹性。' },
    machine_planetary: { caption: '家用厨师机和面：先扁桨乳化后换勾形头完成出膜。' },
    machine_spiral: { caption: '螺旋和面机操作：精准控温并建立高强度面筋网格。' },
  },
  ja: {
    hand_low: { caption: '低加水生地の手ごね技法：拳での押し伸ばしと折り返し。' },
    hand_mid: { caption: 'スラップ＆フォールド：加水の高い生地も数分でしっかりグルテンが繋がります。' },
    hand_high: { caption: 'ボウル内フォールド：高加水生地を容器から出さずに鍛える実演映像。' },
    machine_planetary: { caption: '家庭用スタンドミキサーでの捏ね上げ手順（平面ビーターとドゥフック）。' },
    machine_spiral: { caption: 'スパイラルミキサーでの捏ね：温度管理と均一なグルテン形成。' },
  },
};

export const TECHNIQUES_I18N: Record<TranslatedLocale, Record<string, TechniqueTranslation>> = {
  en: {
    hand_low: {
      hydrationRangeLabel: 'Low Hydration (< 60%)',
      title: 'Fist, Roll & Compression Technique (Low Hydration)',
      subtitle: 'Ideal for True Neapolitan Pizza STG (55–60%), Crisp Roman Tonda (55%) and firmer doughs',
      toolsNeeded: ['Raw wood kneading board (beech or fir)', 'Rigid steel or plastic bench scraper', 'Probe thermometer'],
      recommendedFlours: 'Flour strength W 200–280 with balanced tenacity and extensibility (P/L 0.5–0.6).',
      phases: [
        {
          title: 'Dissolving Yeast & Base Water',
          duration: '3 minutes',
          description: 'Pour all water into the bowl or bench well. Dissolve salt completely, then whisk in a handful (~10%) of flour to buffer the yeast from high salinity. Crumble in yeast and dissolve thoroughly.',
          proTips: 'The canonical AVPN mixing sequence is always water → salt → 10% flour → yeast.',
        },
        {
          title: 'Gradual Flour Incorporation ("Dough Point")',
          duration: '7 – 10 minutes',
          description: 'Rain in remaining flour steadily while stirring clockwise with one hand and rotating the bowl with the other until stickiness turns into a cohesive shaggy mass.',
          proTips: 'Never dump all flour in at once or dry lumps will remain.',
        },
        {
          title: 'Fist Compression & Smooth Finish',
          duration: '8 – 10 minutes',
          description: 'Push dough forward with the heel of your hand, fold 90°, press down with closed knuckles rhythmically until the surface turns smooth, silky and non-sticky.',
          proTips: 'If the dough resists or tears, cover with a damp towel for a 10-minute bench rest.',
        },
      ],
      estimatedFriction: '+1.0°C to +1.5°C',
      overheatingRisk: 'Minimal—human hands transfer very little friction heat compared to mixers.',
      preventativeMeasures: [
        'Use cool water (16–18°C) whenever kitchen ambient temperature exceeds 24°C.',
        'Verify the finished dough core sits right around 23–24°C.',
      ],
    },
    hand_mid: {
      hydrationRangeLabel: 'Medium Hydration (60% – 70%)',
      title: 'Slap & Fold & Tri-Fold Method (Medium Hydration)',
      subtitle: 'Ideal for Focaccia Barese (68–72%), Palermo Sfincione (68%) and enriched olive oil doughs',
      toolsNeeded: ['Wide mixing bowl', 'Flexible bench scraper', 'Lightly oiled work surface'],
      recommendedFlours: 'W 260–300 flour with solid protein to support open gas expansion.',
      phases: [
        {
          title: 'Short Autolyse or Rest',
          duration: '20 – 30 minutes',
          description: 'Roughly combine all flour with ~90% of water until no dry spots remain. Cover and rest so amylase and protease enzymes relax gluten naturally.',
          proTips: 'Autolyse makes the dough more extensible and reduces kneading time and effort.',
        },
        {
          title: 'Slap & Fold on the Bench',
          duration: '6 – 8 minutes',
          description: 'Scoop fingers under dough, lift to stretch, slap the front edge onto the counter and fold the top smoothly back over to trap air. Rotate 90° and repeat briskly.',
          proTips: 'Do not flour the counter—light adhesion is what stretches the gluten sheet cleanly.',
        },
        {
          title: 'Tri-Fold Strengthening Turns',
          duration: '2 sets, 15 min apart',
          description: 'After 15 minutes covered rest, stretch into a rectangle and fold left and right thirds inward like a letter, then round smoothly (pirlatura).',
          proTips: 'Work olive oil or lard in toward the end once the gluten mesh is already developed.',
        },
      ],
      estimatedFriction: '+1.5°C to +2.0°C',
      overheatingRisk: 'Low—manual mechanical energy stays gentle.',
      preventativeMeasures: [
        'Use water chilled to 12–16°C.',
        'Keep dough covered between folds so a dry skin never forms.',
      ],
    },
    hand_high: {
      hydrationRangeLabel: 'High Hydration (> 70%)',
      title: 'Rubaud Method, Lamination & Coil Folds (High Hydration)',
      subtitle: 'Essential for Roman Teglia (78–85%), Pinsa Romana (78%) and Ciabatta (80%)',
      toolsNeeded: ['Wide rectangular tub or bowl', 'Water mister for hands', 'Thin bench scraper'],
      recommendedFlours: 'High-strength W 320–360 flours (13–14% protein) capable of binding 80% water.',
      phases: [
        {
          title: 'Mixing & Rubaud Aerating',
          duration: '10 minutes',
          description: 'Scoop from underneath with a cupped hand and lift rapidly upward against the bowl wall in a rhythmic circular piston motion until wet dough starts pulling clean.',
          proTips: 'Mist your hands with cold water instead of ever adding extra bench flour.',
        },
        {
          title: 'Wet-Bench Lamination',
          duration: '5 min (after 20 min rest)',
          description: 'Mist a stainless counter lightly with water, turn out dough and gently stretch outward in all directions into an ultra-thin translucent sheet, then fold neatly like a parcel.',
          proTips: 'Lamination aligns gluten chains 3-dimensionally without tearing.',
        },
        {
          title: 'Tub Coil Folds',
          duration: '3 sets every 30 minutes',
          description: 'With wet fingers, lift the center of the dough gently until both ends drape underneath themselves in a neat coil. Rotate 90° and repeat.',
          proTips: 'After three coil-fold sets, the dough turns glossy, taut and buoyant with trapped gas.',
        },
      ],
      estimatedFriction: '+1.0°C to +1.8°C',
      overheatingRisk: 'Low by hand, though starting cold makes high-hydration binding dramatically easier: start with fridge-cold water (4–6°C).',
      preventativeMeasures: [
        'Use ice-cold water (partially crushed ice if the room is hot).',
        'Perform cold bulk maturation at 4°C for 24–48h before shaping.',
      ],
    },
    machine_planetary: {
      hydrationRangeLabel: 'Stand Mixer: Paddle (K) & Spiral Hook',
      title: 'Operating Guide: Home / Semi-Pro Planetary Mixer',
      subtitle: 'Managing gluten hook-up ("incordatura"), paddle-to-hook switch and friction heat control',
      toolsNeeded: ['Planetary mixer with K-paddle and spiral hook', 'Infrared/probe thermometer', 'Pre-chilled steel bowl'],
      recommendedFlours: 'Flour W matched to hydration (W 240 at 60%, W 320+ at 75–80%).',
      phases: [
        {
          title: 'Start with Paddle (K) & 75% Water',
          duration: '4 – 5 minutes at Speed 1',
          description: 'Fit the flat beater/paddle. Add all flour, yeast and 70–75% of cold water. Mix at lowest speed until hydrated into a unified mass.',
          proTips: 'The paddle quickly gathers and hydrates flour and water at the start before switching to the hook.',
        },
        {
          title: 'Switch to Dough Hook & Add Salt',
          duration: '3 minutes at Speed 1–2',
          description: 'Swap to the dough hook, add salt and knead slowly until completely absorbed and bowl sides turn clean.',
          proTips: 'Do not ramp speed before salt fully integrates.',
        },
        {
          title: 'Trickle Remaining Water & Oil (Windowpane)',
          duration: '5 – 7 min at Speed 2 (short Speed 3 pulses)',
          description: 'Increase to Speed 2 and drizzle remaining water slowly spoon-by-spoon, waiting for full absorption before the next addition. Finish with olive oil. Dough must wrap the hook leaving mirror-clean walls.',
          proTips: 'If dough breaks down or exceeds 25°C, stop immediately and chill the whole bowl 10 min in the freezer.',
        },
      ],
      estimatedFriction: '+6.0°C to +9.0°C (intense floor friction)',
      overheatingRisk: 'CRITICAL—top motor heat and bowl bottom smear can push dough past 26°C, snapping gluten.',
      preventativeMeasures: [
        'Chill the stainless steel bowl and dough hook in the fridge for 1 hour beforehand.',
        'Use fridge-cold water (3–5°C).',
        'Avoid running firm doughs above Speed 2 for long stretches.',
        'Check core temperature every 3 minutes with a probe.',
      ],
    },
    machine_spiral: {
      hydrationRangeLabel: 'Commercial Spiral Dough Mixer',
      title: 'Operating Guide: Spiral Mixer (Single or Dual Speed)',
      subtitle: 'Gold standard of professional White Art: fast clean gluten build with minimal heat and maximum oxygenation.',
      toolsNeeded: ['Spiral mixer with breaker bar', 'Calibrated probe thermometer', 'Graduated pouring pitcher'],
      recommendedFlours: 'Any artisan bread or pizza flour matched to recipe timing.',
      phases: [
        {
          title: '1st Speed: Hydration & Homogeneous Mix',
          duration: '5 – 7 minutes (90–100 RPM)',
          description: 'Load flour and pre-ferment/yeast. Start 1st speed and pour 60–65% of water over 2 minutes until evenly absorbed around the breaker bar.',
          proTips: 'First speed hydrates evenly without tearing immature gluten.',
        },
        {
          title: 'Salt Addition',
          duration: '2 minutes at 1st Speed',
          description: 'Scatter salt evenly across the dough. It immediately tightens disulfide bonds, visibly stiffening elasticity.',
          proTips: 'Wait until the dough pulls completely clean off the rotating bowl floor.',
        },
        {
          title: '2nd Speed: Final Gluten Build & Trickle Hydration',
          duration: '4 – 6 minutes (180–200 RPM)',
          description: 'Shift to 2nd speed while pouring remaining water in a thin steady stream. Stop the moment the surface turns glossy, tight and silky.',
          proTips: 'Over-mixing past clean-up shears gluten irreversibly.',
        },
      ],
      estimatedFriction: '+8.0°C to +12.0°C depending on duration and speed',
      overheatingRisk: 'Significant near the end of 2nd speed.',
      preventativeMeasures: [
        'Heat Rule: Water Temp = (3 × Target Temp) − (Flour + Ambient + 9°C Friction).',
        'If calculated water is below 3°C, swap part of the base water with crushed ice.',
        'Aim for 20–22°C finished temp with Biga, or 23–24°C for direct doughs.',
      ],
    },
  },

  zh: {
    hand_low: {
      hydrationRangeLabel: '低水合面团 (< 60%)',
      title: '拳压搓揉法 (低含水量经典手工)',
      subtitle: '适用于正宗那不勒斯披萨 STG (55–60%)、罗马薄脆圆披萨 (55%) 及硬挺面团',
      toolsNeeded: ['原木揉面案板（榉木或冷杉）', '不锈钢或硬塑料刮板', '探针温度计'],
      recommendedFlours: 'W 200–280 筋度均衡面粉（P/L 比 0.5–0.6）。',
      phases: [
        {
          title: '溶盐、加粉护酵与融解酵母',
          duration: '3 分钟',
          description: '将全部水倒入面盆或案板粉墙中心，彻底化开食盐后投入一把面粉（约总粉 10%）搅拌稀释盐浓度，再捏碎溶入鲜/干酵母。',
          proTips: '水 → 盐 → 10% 面粉 → 酵母，这是 AVPN 国际规程严谨顺序，防止高盐直接杀死酵母。',
        },
        {
          title: '分次下粉成团（到达面筋初点）',
          duration: '7 – 10 分钟',
          description: '单手顺时针画圈拌水，另一手像下雪般分批抖落余粉，直至稀糊不再黏连并聚拢为一整块粗糙面团。',
          proTips: '切勿一次性倒空所有面粉，以免面团中心夹生干粉疙瘩。',
        },
        {
          title: '拳压叠揉与收圆光面',
          duration: '8 – 10 分钟',
          description: '用掌根向前推行面团、对折旋转 90°、握拳节律性按压拉伸面筋，直至表面洁白如丝绒且不粘案板。',
          proTips: '若感觉面筋过紧抵抗或表面发裂，请盖湿布静置松弛 10 分钟再揉。',
        },
      ],
      estimatedFriction: '+1.0°C 至 +1.5°C',
      overheatingRisk: '极低：双手的温升摩擦远小于机械拌面机。',
      preventativeMeasures: [
        '室温超过 24°C 时请使用凉水（16–18°C）。',
        '控制成品面团芯温刚好停留在 23–24°C 理想区间。',
      ],
    },
    hand_mid: {
      hydrationRangeLabel: '中水合面团 (60% – 70%)',
      title: '摔打折叠 Slap & Fold 与三折手法',
      subtitle: '适用于巴里佛卡夏 (68–72%)、巴勒莫海绵披萨 (68%) 及含橄榄油面团',
      toolsNeeded: ['大口宽面盆', '软质塑料刮板', '微抹油的不粘工作台'],
      recommendedFlours: 'W 260–300 中高筋粉，具有足够蛋白承受气体支撑。',
      phases: [
        {
          title: '短时水合静置（Autolisi）',
          duration: '20 – 30 分钟',
          description: '把全部面粉与约 90% 的水粗略拌匀至无干粉，覆盖静置让天然蛋白酶软化面筋、大大提升延展性。',
          proTips: '水合静置能提高面团延展性，并减少揉面时间与体力消耗。',
        },
        {
          title: '案板摔打折叠 (Slap & Fold)',
          duration: '6 – 8 分钟',
          description: '四指抄底托起面团拉长，“啪”地甩击前缘粘在台面，顺势向后甩翻覆叠卷入空气；旋转 90° 反复操作直至光滑。',
          proTips: '切忌在台面撒干粉！恰恰利用轻微黏连力拉伸出强韧面筋网。',
        },
        {
          title: '三折加固与滚圆',
          duration: '2 轮，间隔 15 分钟',
          description: '盖盆松弛 15 分钟后抻成长方形，左右向中心三折叠如信纸，旋转后团紧表面收球。',
          proTips: '配方含橄榄油或猪油时，请在面筋基本打稳后的后半程缓缓揉入。',
        },
      ],
      estimatedFriction: '+1.5°C 至 +2.0°C',
      overheatingRisk: '偏低：手部做功热能温和。',
      preventativeMeasures: [
        '采用 12–16°C 微凉清水揉面。',
        '间歇松弛全程加盖保湿，防止表面结风干硬皮。',
      ],
    },
    hand_high: {
      hydrationRangeLabel: '高水合面团 (> 70%)',
      title: 'Rubaud 盆搅法、水台叠被与抱卷折叠',
      subtitle: '罗马烤盘披萨 (78–85%)、罗马 Pinsa (78%) 及意式拖鞋 (80%) 必修技艺',
      toolsNeeded: ['宽敞方形发酵盒或大盆', '手部喷水壶', '薄钢片刮板'],
      recommendedFlours: '高强筋 W 320–360 面粉（蛋白质 13–14%），吃水能力卓越。',
      phases: [
        {
          title: 'Rubaud 勺手高速抄打',
          duration: '10 分钟',
          description: '单手曲成汤勺状探入湿润面泥底部，沿着盆壁快速高频画圆向上兜甩充气，直至粘糊感转为整团缠连离壁。',
          proTips: '觉得粘手就给双手喷冷水，绝对不要额外加干粉破坏含水比例。',
        },
        {
          title: '湿台延展叠被 (Laminazione)',
          duration: '5 分钟（静置 20 分钟后）',
          description: '工作台薄喷水膜，倒出面团双手兜边向四方轻柔拉展成薄至透光的方形大膜，按叠被法叠收整块。',
          proTips: '此步可令谷蛋白立体交错排布，却毫发不伤丝滑面网。',
        },
        {
          title: '盆中卷折抱团 (Coil Folds)',
          duration: '3 轮，每隔 30 分钟一次',
          description: '双手蘸水从面块中央托腰提起，令两端在重力下向底部自然卷叠包拢，转 90° 再提起折一次。',
          proTips: '三轮卷折后，高水合面团变得光泽饱满、紧致挺立且布满充沛气泡。',
        },
      ],
      estimatedFriction: '+1.0°C 至 +1.8°C',
      overheatingRisk: '手操摩擦微弱，但冰温环境能大幅降低高水成筋难度：务必冷水和面 (4–6°C)。',
      preventativeMeasures: [
        '使用冰箱冰水（气温高时可融入部分碎冰）。',
        '整形前先置于 4°C 冰箱进行 24–48 小时慢速熟化。',
      ],
    },
    machine_planetary: {
      hydrationRangeLabel: '机械：厨师机 K 浆与搅拌钩切换法',
      title: '厨师机精准打面操作指南（家用 / 准商用）',
      subtitle: '掌握起筋离壁点（Incordatura）、扁平浆转勾头节奏与严防摩擦过热',
      toolsNeeded: ['配备 K 字浆（扁平扇叶）与螺旋钩的厨师机', '激光或探针温度计', '提前冰镇的不锈钢缸'],
      recommendedFlours: '根据含水量配匹配筋度（60% 用 W 240，75–80% 用 W 320+）。',
      phases: [
        {
          title: 'K 浆低速打底与 75% 冷水混合',
          duration: '1 档 4 – 5 分钟',
          description: '装入扁平 K 浆，放入面粉、酵母和 70–75% 的冰水；开启 1 档慢搅直至面粉彻底成团裹上搅叶。',
          proTips: '起始阶段扁平浆可快速汇集并水合面粉与水，然后再换用揉面钩。',
        },
        {
          title: '换装揉面钩并下盐',
          duration: '1–2 档 3 分钟',
          description: '停机更换螺旋揉面钩，撒入盐继续慢速搅打 2 分钟，直至面团紧实将缸壁扫干净。',
          proTips: '在盐完全化开吃进面团之前严禁提速。',
        },
        {
          title: '“后加水”逐滴吃水与加油出膜',
          duration: '2 档 5 – 7 分钟（可短促点动 3 档）',
          description: '调至 2 档，分小勺甚至细流缓慢补入剩余冷水，务必确认上一口水吸收净尽后再加；最后滴油完成镜面挂钩离缸。',
          proTips: '若感觉面温升至 25°C 以上或面团开始发泄，立刻关机连缸放入冷冻室急救 10 分钟。',
        },
      ],
      estimatedFriction: '+6.0°C 至 +9.0°C（底部高摩擦生热）',
      overheatingRisk: '高危警示：顶部电机散热与缸底高速搓磨极易令面温飙破 26°C，彻底烫断脆弱面筋！',
      preventativeMeasures: [
        '打面前提前将不锈钢搅缸与面钩放入冰箱冷藏 1 小时。',
        '全程采用冰箱冷藏冰水（3–5°C）。',
        '揉干硬面团时切忌长时间停留在高于 2 档的转速。',
        '每隔 3 分钟用探针插测面团核心温度。',
      ],
    },
    machine_spiral: {
      hydrationRangeLabel: '商用单速/双速螺旋拌面机',
      title: '螺旋和面机大师操作规程（艺术级白色烘焙核心）',
      subtitle: '专业烘焙黄金准则：低热高效聚筋、绝佳充氧保香与精准控温闭环。',
      toolsNeeded: ['带分面定心柱的螺旋揉面机', '精密探针温度计', '尖嘴刻度加水壶'],
      recommendedFlours: '依据配方熟化时长匹配各类专业面包/披萨粉。',
      phases: [
        {
          title: '1 档低速：水合归拢（90–100 RPM）',
          duration: '5 – 7 分钟',
          description: '加入粉与老面/酵母，开 1 档并在前 2 分钟投入 60–65% 水量，让面粉充分吃水围绕中心柱形成匀质粗面块。',
          proTips: '1 档只为充分润湿混合，避免猛烈拉扯脆弱初始蛋白。',
        },
        {
          title: '投盐定骨强化阶段',
          duration: '1 档 2 分钟',
          description: '撒匀食盐。钠离子会立竿见影加固二硫键交联，肉眼可见面团瞬间绷紧弹滑。',
          proTips: '等待面团彻底离开旋转缸底再切换高速。',
        },
        {
          title: '2 档高速：极速聚筋与细流收水',
          duration: '4 – 6 分钟（180–200 RPM）',
          description: '切至 2 档将余下冷水呈细线淋入，螺旋臂伴随揉压迅速吃光水分，直至面表如丝绸光亮成团且完美离缸，即刻停机。',
          proTips: '一旦彻底离缸并拉出韧膜即立刻停止，过度搅拌会直接打断筋度（打过头）。',
        },
      ],
      estimatedFriction: '+8.0°C 至 +12.0°C（视打面耗时与档位而定）',
      overheatingRisk: '2 档高转末端温升显著，需精密预扣水温。',
      preventativeMeasures: [
        '热量守恒公式：所需水温 = (3 × 目标出面温) − (粉温 + 室温 + 机器摩擦温升 9°C)。',
        '若算出水温低于 3°C，请将部分首轮冷水直接替换为碎冰块同时打入。',
        '出面目标：Biga 中种面团控制在 20–22°C；直接法控在 23–24°C 最佳。',
      ],
    },
  },

  ja: {
    hand_low: {
      hydrationRangeLabel: '低加水 (< 60%)',
      title: '拳押し＆転がし圧縮法（低加水手捏ね）',
      subtitle: '真のナポリピッツァ STG (55–60%)、トンダ・ローマ (55%) などコシの強い生地に最適',
      toolsNeeded: ['無垢の木製こね台（ブナまたはモミ材）', 'ステンレスまたは硬質プラスチックカード', '針式中心温度計'],
      recommendedFlours: '強さと伸びのバランスが取れた W 200–280 の小麦粉（P/L 0.5–0.6）。',
      phases: [
        {
          title: 'イースト溶解とベース水の準備',
          duration: '3分',
          description: 'こね鉢または粉の土手の中央に全量の水を入れ、まず塩を完全に溶かします。次に一握り（全体の約10%）の粉を加えて塩分濃度を和らげてからイーストを指先で溶かします。',
          proTips: '「水 → 塩 → 10%の粉 → イースト」という順が AVPN 公式規程の鉄則です（直塩によるイースト死滅防止）。',
        },
        {
          title: '少しずつ粉を合わせる（まとまり点）',
          duration: '7〜10分',
          description: '片手で時計回りに混ぜながら残りの粉を雨を降らせるように少しずつ加え、ベタつきが消えて一つにまとまるまで練り上げます。',
          proTips: 'ダマを防ぐため、残りの粉を一度に全部ドサッと入れないでください。',
        },
        {
          title: '拳圧による伸展と仕上げ捏ね',
          duration: '8〜10分',
          description: '手のひらの付け根で前へ押し伸ばし、90度折り畳んで握り拳でリズミカルに圧力をかけ、表面が絹のように滑らかでベタつかなくなるまで捏ねます。',
          proTips: '抵抗が強く表面が裂け始めたら、濡れ布巾を掛けて10分間ベンチタイム（休ませ）を取ってください。',
        },
      ],
      estimatedFriction: '+1.0°C 〜 +1.5°C',
      overheatingRisk: '極めて低い：手捏ねは機械のような高い摩擦熱を生じません。',
      preventativeMeasures: [
        '室温が24℃を超える日は必ず冷水（16〜18℃）を使用してください。',
        '捏ね上がり温度が23〜24℃にぴったり収まっているか検温しましょう。',
      ],
    },
    hand_mid: {
      hydrationRangeLabel: '中加水 (60% 〜 70%)',
      title: 'スラップ＆フォールド ＆ 三つ折り法（中加水）',
      subtitle: 'フォカッチャ・バレーゼ (68–72%)、パレルモ風スフィンチョーネ (68%) 等の油脂入り柔らか生地に',
      toolsNeeded: ['広めのボウル', '柔軟なプラスチックドレッジ', 'ごく薄く油を塗った作業台'],
      recommendedFlours: '膨張ガスをしっかり保持できる W 260–300 の中〜強力粉。',
      phases: [
        {
          title: 'ショート・オートリーズ（水和休ませ）',
          duration: '20〜30分',
          description: '全量の粉と約90%の水を粉気がなくなるまで粗く混ぜ、覆いをして休ませることで酵素がグルテンを自然に緩めてくれます。',
          proTips: 'オートリーズにより生地の伸展性が高まり、捏ねの時間と労力が軽減されます。',
        },
        {
          title: '作業台でのスラップ＆フォールド',
          duration: '6〜8分',
          description: '指を生地の下に滑り込ませて持ち上げ、台に手前から叩きつけて（スラップ）手前側へ折り畳んで（フォールド）空気を抱き込みます。90度回して反復。',
          proTips: '台に打ち粉は絶対NG！台への軽い張り付きこそが生地を引き伸ばしてくれます。',
        },
        {
          title: '補強の三つ折り（観音/手紙折り）',
          duration: '15分間隔で2セット',
          description: '15分休ませた後、長方形に広げて左右を中央へ重ねる三つ折りを行い、最後に底を閉じて丸く張らせます。',
          proTips: 'オリーブ油やラード等の油脂は、グルテン骨格が出来上がった後半に加えるのが成功のコツ。',
        },
      ],
      estimatedFriction: '+1.5°C 〜 +2.0°C',
      overheatingRisk: '低い：手作業の機械エネルギーは穏やかです。',
      preventativeMeasures: [
        '12〜16℃の冷たい仕込み水を使用してください。',
        '乾燥肌を防ぐため休ませ中は必ずボウル等に密閉してください。',
      ],
    },
    hand_high: {
      hydrationRangeLabel: '高加水 (> 70%)',
      title: 'ルボー法・ラミネーション・コイルフォールド（高加水）',
      subtitle: 'ローマ風テッリャ (78–85%)、ピンサ (78%)、チャバッタ (80%) に不可欠なプロ技法',
      toolsNeeded: ['広口の長方形番重/コンテナ', '手濡らし用霧吹き', '薄型スケッパー'],
      recommendedFlours: '80%以上の水をしっかり吸える超強力 W 320–360（タンパク13〜14%）粉。',
      phases: [
        {
          title: 'ルボー（Rubaud）メソッドによる空気抱き込み',
          duration: '10分',
          description: 'お椀型にした手を生地底へ潜らせ、容器の壁へ向けて素早く持ち上げて空気を抱き込むリズミカルな円運動を繰り返し、手離れを良くします。',
          proTips: '手に付く際は打ち粉ではなく冷たい水で手を濡らしてください。',
        },
        {
          title: '濡れた台でのラミネーション（引き伸ばし畳み）',
          duration: '5分（20分休止後）',
          description: '作業台を霧吹きで薄く濡らし、生地を破れないよう四方へ極薄の半透明膜状まで優しく引き広げてから四角く丁寧に折り畳みます。',
          proTips: 'この操作によりグルテン網が痛まず立体的・格子状に配列されます。',
        },
        {
          title: '容器内でのコイルフォールド',
          duration: '30分おきに3セット',
          description: '濡らした両指を生地中央の下に入れ、そっと持ち上げて両端が自然に裏側へ巻き込まれるように落とし込みます。90度回して繰り返します。',
          proTips: '3セット終えると表面に艶と強いハリが出て大きな気泡を蓄え始めます。',
        },
      ],
      estimatedFriction: '+1.0°C 〜 +1.8°C',
      overheatingRisk: '手作業では低リスクですが、冷たい生地ほど繋がりやすいため4〜6℃の冷蔵冷水から開始を推奨。',
      preventativeMeasures: [
        '氷冷たい仕込み水（夏場は砕き氷を併用）を使うこと。',
        '成形前に4℃冷蔵庫で24〜48時間の熟成を行うこと。',
      ],
    },
    machine_planetary: {
      hydrationRangeLabel: '機械：卓上ミキサー（平面ビーター K ＆ フック使い分け）',
      title: '家庭用/業務用・卓上ミキサー実践操作ガイド',
      subtitle: 'グルテン結着（インコルダトゥーラ）の見極め・Kビーターとフック切替・摩擦発熱の抑制',
      toolsNeeded: ['フラットビーター(K)＆スパイラルドゥフック付きミキサー', '非接触/針式温度計', '事前冷却ボウル'],
      recommendedFlours: '加水率に見合うW値の粉（加水60%→W240、75〜80%→W320以上）。',
      phases: [
        {
          title: 'フラットビーター (K) ＋ 水分75%でスタート',
          duration: '速度1 で 4〜5分',
          description: '平面ビーターを装着し全量の粉・酵母・冷水の70〜75%を入れ低速で回し、粉気が消えて一塊になるまで水和させます。',
          proTips: '最初に平面ビーターを使うことで、フックに替える前に粉と水を素早くまとめ水和できます。',
        },
        {
          title: 'ドゥフックへ交換＆塩投入',
          duration: '速度1〜2 で 3分',
          description: '螺旋フックに付け替え、塩を加えて低速で2分ほどしっかり練り込みボウル側面が綺麗になるのを待ちます。',
          proTips: '塩が完全に馴染む前に絶対スピードを上げないでください。',
        },
        {
          title: '残り水の点滴追加＆油分仕上げ（捏ね上げ）',
          duration: '速度2 で 5〜7分（短時間速度3パルス）',
          description: '速度2へ上げ、残りの水をスプーン1杯〜細糸状に少しずつ垂らし都度吸い込ませてから次を入れ、最後に油を加え鏡面のようにフックへ巻き付かせます。',
          proTips: '生地が緩んだり25℃を超え始めたら即停止しボウルごと冷凍庫で10分冷やしてください。',
        },
      ],
      estimatedFriction: '+6.0°C 〜 +9.0°C（底面および遊星回転による強い摩擦熱）',
      overheatingRisk: '要注意：上部モーター熱とボウル底の擦れで26℃を超えグルテンが熱劣化・崩壊する危険大。',
      preventativeMeasures: [
        '仕込み1時間前からステンレスボウルとフックを冷蔵庫で冷やしておく。',
        '必ず冷蔵冷水（3〜5℃）を使用する。',
        '固めの生地で速度2を超える高速連続運転を行わない。',
        '3分毎に中心温度を測定する。',
      ],
    },
    machine_spiral: {
      hydrationRangeLabel: '機械：プロ用スパイラルミキサー',
      title: 'スパイラルミキサー操作マニュアル（単速・二速）',
      subtitle: 'プロの白色芸術におけるゴールドスタンダード：低発熱・高酸素供給・高速グルテン完成。',
      toolsNeeded: ['ブレーカーバー付きスパイラルミキサー', '校正済み温度計', '注ぎ口付き計量ピッチャー'],
      recommendedFlours: '各伝統レシピの発酵時間に合致した業務用小麦粉。',
      phases: [
        {
          title: '1速（低速）：水和と均一混合',
          duration: '5〜7分（90–100 RPM）',
          description: '粉と前発酵種（またはイースト）を入れ1速始動、最初の2分で水の60〜65%を注ぎ中心バーの周りで均一に吸水するのを待ちます。',
          proTips: '1速は脆弱な初期生地を引きちぎらず優しく混ぜ合わせる工程です。',
        },
        {
          title: '塩の投入と引き締め',
          duration: '1速で 2分',
          description: '塩を全体に散らすと瞬時にジスルフィド結合が強まり生地のコシが目に見えて強くなります。',
          proTips: '回転ボウルの底から生地が綺麗に剥がれ始めるまで待ちましょう。',
        },
        {
          title: '2速（高速）：迅速なグルテン形成とバシナージュ',
          duration: '4〜6分（180–200 RPM）',
          description: '2速へ切り替え残りの水を糸のように細く垂らし続けます。滑らかで光沢が出てボウル壁から美しく離れた瞬間に停止します。',
          proTips: '見極め完了後の過剰運転はグルテン鎖を物理的に切断（過捏ね）してしまいます。',
        },
      ],
      estimatedFriction: '+8.0°C 〜 +12.0°C（回転速度と総稼働時間に依存）',
      overheatingRisk: '2速後半に急激に温度が上昇するため事前の水温計算が不可欠。',
      preventativeMeasures: [
        '熱法則：仕込み水温 = (3 × 目標温度) − (粉温 + 室温 + 摩擦係数9℃)。',
        '計算水温が3℃未満になる場合は初期水分の一部をクラッシュアイスに置換してください。',
        '捏ね上げ目標：ビガ種入り 20〜22℃ / ダイレクト法 23〜24℃。',
      ],
    },
  },
};

export const TOPPINGS_I18N: Record<TranslatedLocale, Record<string, ToppingTranslation>> = {
  en: {
    'margherita-avpn': {
      name: 'True Margherita AVPN',
      description: 'Queen of Naples under international AVPN rules: San Marzano peeled tomatoes, fresh fior di latte or Campanian buffalo mozzarella, fresh basil leaves and a spiral drizzle of EVOO.',
      officialSource: 'International AVPN Standard Art. 3.2.1',
      ingredients: [
        { name: 'San Marzano DOP Peeled Tomatoes (hand-crushed)', notes: 'Crushed by hand or fork—never blended, so seeds remain whole and non-bitter.' },
        { name: 'Campanian Buffalo Mozzarella DOP or Fior di Latte', notes: 'Cut into strips or slices drained of excess whey in the fridge for at least 2 hours.' },
        { name: 'Grated Aged Cheese (Parmigiano Reggiano / Grana Padano)', notes: 'Sprinkled evenly in a rotating motion over the tomato.' },
        { name: 'Campanian Extra Virgin Olive Oil DOP', notes: 'Poured from a traditional narrow-spout copper oil can in a outward spiral.' },
        { name: 'Fresh Sweet Basil', notes: 'Whole fresh leaves laid gently right before or immediately after baking.' },
      ],
      assemblyInstructions: [
        'Stretch a 250–280g dough ball from center outward while leaving the airy rim untouched.',
        'Spoon 70–80g tomato onto the center and spread concentrically toward the rim.',
        'Dust lightly with salt (if sauce is unsalted) and grated hard cheese.',
        'Distribute drained mozzarella strips evenly.',
        'Place fresh basil leaves and trace an outward spiral of EVOO.',
        'Bake at 430–480°C for 60–90 seconds, rotating with a turning peel.',
      ],
    },
    'marinara-avpn': {
      name: 'True Marinara AVPN',
      description: 'Naples’ oldest traditional pizza, beloved by harbor fishermen. Cheese-free and intensely fragrant with paper-thin sliced garlic, wild oregano and bright San Marzano tomato.',
      officialSource: 'International AVPN Standard Art. 3.2.2',
      ingredients: [
        { name: 'San Marzano DOP Peeled Tomatoes', notes: 'Slightly more sauce than Margherita to stay juicy without mozzarella.' },
        { name: 'Fresh Italian Garlic', notes: '1 peeled clove shaved into whisper-thin translucent slices.' },
        { name: 'Wild Mountain Oregano', notes: 'Rubbed gently between fingertips to release essential oils.' },
        { name: 'Campanian Extra Virgin Olive Oil DOP', notes: 'Generous raw spiral drizzle before launching into the oven.' },
      ],
      assemblyInstructions: [
        'Stretch dough by hand preserving the thick outer rim.',
        'Ladle crushed tomatoes in the middle and spiral outward.',
        'Scatter shaved garlic petals harmoniously.',
        'Crumble wild oregano over the tomato.',
        'Finish with a generous spiral of EVOO.',
        'Flash-bake at 450°C for 60–75 seconds.',
      ],
    },
    'focaccia-genovese-salamoia': {
      name: 'Traditional Genovese Brine & EVOO Emulsion',
      description: 'The true secret behind Ligurian Fügassa: beaten EVOO-and-warm-water emulsion pooling inside deep fingertip dimples crowned with coarse sea salt.',
      officialSource: 'Focaccia Genovese Collective Trademark Standard',
      ingredients: [
        { name: 'Ligurian Extra Virgin Olive Oil', notes: 'Mild fruity oil, ideally Riviera Ligure DOP Taggiasca olive.' },
        { name: 'Lukewarm Water (for brine emulsion)', notes: '~30°C water that dissolves coarse salt partially into the dimples.' },
        { name: 'Coarse Sea Salt', notes: 'Sprinkled evenly across dough before sinking deep fingertip wells.' },
      ],
      assemblyInstructions: [
        'Coat baking sheet generously with EVOO.',
        'Ease proofed dough cleanly into every corner without tearing.',
        'Rain coarse sea salt across the entire top.',
        'Sink the middle three fingers deeply at an angle to create uniform brine wells ("ombrisalli").',
        'Whisk water and olive oil briskly into a creamy emulsion and pour into the dimples.',
        'Final proof 45–60 minutes until puffy before baking at 230°C.',
      ],
    },
    'recco-crescenza': {
      name: 'Fresh Cheese Filling for Focaccia di Recco PGI',
      description: 'Strictly regulated EU PGI filling: pure cow-milk soft fresh cheese (Ligurian Crescenza, Stracchino or Prescinsêua) free of preservatives.',
      officialSource: 'Focaccia di Recco PGI Specification (Art. 5)',
      ingredients: [
        { name: 'Ligurian Fresh Cheese (Crescenza / Stracchino)', notes: 'Creamy, smooth, unaged soft curd distributed in walnut-sized dollops.' },
        { name: 'Italian Extra Virgin Olive Oil', notes: 'Coats the pan floor and glistens across the upper paper-thin sheet.' },
        { name: 'Fine Sea Salt', notes: 'Dusted lightly across the top before high-heat baking.' },
      ],
      assemblyInstructions: [
        'Stretch bottom sheet paper-thin and drape into an oiled pan.',
        'Space walnut-sized dollops of fresh Crescenza evenly across the sheet.',
        'Cover with a second translucent tissue-thin dough sheet.',
        'Pinch rims tight and trim away excess dough edges.',
        'Tear small steam vents over the top sheet with your fingertips.',
        'Brush with EVOO, dust with fine salt and bake at 300°C for 6–8 minutes.',
      ],
    },
    'barese-pomodoro-olive': {
      name: 'Traditional Barese Topping (Tomatoes & Olives)',
      description: 'Iconic Pugliese dressing: ripe cherry tomatoes squeezed open directly by hand onto the raw dough alongside whole Bari black olives, wild oregano and bold olive oil.',
      officialSource: 'Bari tradition',
      ingredients: [
        { name: 'Ripe Fiaschetto or Regina Cherry Tomatoes', notes: 'Crushed directly between your fingers so juice and seeds hydrate the crust.' },
        { name: 'Pitted or Whole Bari Black Olives in Brine', notes: 'Pressed gently into the proofed dough among tomatoes.' },
        { name: 'Pugliese Coratina Extra Virgin Olive Oil', notes: 'Peppery fruity oil liberally coating pan base and top surface.' },
        { name: 'Wild Oregano & Fine Sea Salt', notes: 'Aromatic finishing scatter before launching.' },
      ],
      assemblyInstructions: [
        'Oil a round black-iron pan generously with Pugliese EVOO.',
        'Press proofed dough outward leaving a plump raised border.',
        'Squeeze cherry tomatoes open directly onto the dough surface, pressing skins cut-side down.',
        'Nestle black olives evenly between tomatoes.',
        'Dust with sea salt and wild Murgia oregano.',
        'Drizzle generously with EVOO across the top.',
        'Bake at 250°C for 20–25 min until crisp and deeply caramelized.',
      ],
    },
    'sfincione-concia': {
      name: 'Traditional Palermo Sfincione "Concia" Topping',
      description: 'Opulent Sicilian layer: slowly braised yellow onions in tomato, salted Sciacca anchovies, aged Caciocavallo cheese and skillet-toasted oiled breadcrumbs ("muddica atturrata").',
      officialSource: 'Sicily PAT Traditional Heritage - San Vito Monastery',
      ingredients: [
        { name: 'Braised Onion & Tomato Sauce', notes: 'Thinly sliced onions simmered very gently with tomato until jammy and sweet.' },
        { name: 'Anchovy Fillets in Oil or Salted Sciacca Sardines', notes: 'Tucked directly into dimples pressed into the raw dough.' },
        { name: 'Caciocavallo Ragusano DOP (Cubed & Grated)', notes: 'Cubes tucked inside the crumb; aged curls grated under the breadcrumbs.' },
        { name: 'Toasted Seasoned Breadcrumbs (Muddica Atturrata)', notes: 'Stale crumbs sautéed golden in EVOO with oregano.' },
        { name: 'Wild Sicilian Oregano & EVOO', notes: 'Final aromatic finishing touch.' },
      ],
      assemblyInstructions: [
        'Coat rectangular baking pan with lard or EVOO.',
        'Press soft dough out 2 cm thick and proof 30 minutes.',
        'Push anchovy pieces and caciocavallo cubes directly into the dough.',
        'Spread a lush blanket of cooled onion-tomato sauce.',
        'Rain grated caciocavallo evenly over the sauce.',
        'Blanket with golden toasted breadcrumbs and press lightly.',
        'Drizzle EVOO and bake at 220°C for 25–30 minutes.',
      ],
    },
    'teglia-patate-rosmarino': {
      name: 'Roman Potato, Rosemary & EVOO Pan Pizza',
      description: 'Star of Roman slice bakeries: mandoline-shaved 1 mm yellow potatoes tossed with fresh rosemary, sea salt, cracked black pepper and rich olive oil.',
      officialSource: 'Rome Historic Pizzerie al Taglio Tradition',
      ingredients: [
        { name: '1 mm Mandoline-Shaved Yellow Potatoes', notes: 'Soak in cold water 30 min to rinse surface starch, then pat bone-dry.' },
        { name: 'Extra Virgin Olive Oil', notes: 'Tossed directly with dried potato slices for crisp caramelization.' },
        { name: 'Freshly Chopped Rosemary', notes: 'Fresh needles release aromatic oils while roasting.' },
        { name: 'Fine Sea Salt & Freshly Cracked Black Pepper', notes: 'Seasons each overlapping potato shingle evenly.' },
      ],
      assemblyInstructions: [
        'Stretch high-hydration dough into an oiled blue-steel pan with light fingertips.',
        'Toss dry potato ribbons in a bowl with olive oil, salt, pepper and rosemary.',
        'Shingle slices slightly overlapping across the entire top.',
        'Finish with a light ribbon of EVOO.',
        'Bake at 280°C—start directly on the oven floor to crisp the crust, then move mid-rack.',
      ],
    },
  },

  zh: {
    'margherita-avpn': {
      name: '正宗玛格丽特披萨 AVPN',
      description: 'AVPN 国际认证的那不勒斯皇后：手压圣马扎诺番茄酱、水牛或鲜乳酪丝、整片鲜罗勒叶与一圈回旋初榨橄榄油。',
      officialSource: 'AVPN 国际技术规范第 3.2.1 条',
      ingredients: [
        { name: '圣马扎诺 DOP 去皮整番茄（手碾）', notes: '务必手工碾碎或叉压保留果肉纹理，切忌料理机打碎籽粒生苦。' },
        { name: '坎帕尼亚水牛芝士 DOP 或新鲜牛奶芝士 (Fior di Latte)', notes: '切条或厚片后置入冰箱滤网沥水至少 2 小时以防烤出水洼。' },
        { name: '帕玛森干酪或格拉纳硬芝士碎', notes: '画圈均匀撒在番茄酱之上。' },
        { name: '坎帕尼亚 DOP 特级初榨橄榄油', notes: '使用传统长细嘴铜油壶从中心向外划“6”字螺旋淋油。' },
        { name: '新鲜甜罗勒叶', notes: '入炉前或出炉瞬间摆上整片鲜叶增香。' },
      ],
      assemblyInstructions: [
        '将 250–280g 醒发面球由内向外推开，注意保护饱满外圈饼边。',
        '中心浇上 70–80g 番茄泥，以汤匙背顺时针螺旋推平。',
        '略撒微盐（若番茄未加盐）及细碎帕玛森硬干酪。',
        '均匀铺满预先控干水分的莫扎里拉鲜奶酪条。',
        '点缀鲜罗勒叶并用油壶淋出回旋橄榄油。',
        '于 430–480°C 窑炉高温快烤 60–90 秒，适时旋转受热均匀。',
      ],
    },
    'marinara-avpn': {
      name: '正宗渔夫/玛丽娜拉披萨 AVPN',
      description: '那不勒斯历史最悠久的传统素芝士披萨：不放一克奶酪，仅凭极薄大蒜片、野生牛至香草与鲜甜番茄绽放极致海港风味。',
      officialSource: 'AVPN 国际技术规范第 3.2.2 条',
      ingredients: [
        { name: '圣马扎诺 DOP 去皮番茄', notes: '比玛格丽特略多放些以保证无奶酪情况下的湿润感。' },
        { name: '新鲜意大利大蒜', notes: '取 1 瓣去皮切作半透明蝉翼蒜片。' },
        { name: '坎帕尼亚或西西里野生山牛至', notes: '置指腹揉碎撒落，瞬间激发浓郁精油芬芳。' },
        { name: '坎帕尼亚 DOP 特级初榨橄榄油', notes: '入炉前大方绕圈淋满生橄榄油。' },
      ],
      assemblyInstructions: [
        '手拉伸展保留外圈高起面边。',
        '浇入去皮番茄糊并画同心圆推开。',
        '错落平铺极薄生蒜片。',
        '搓碎干野生牛至洒遍全盘。',
        '由中心向外螺旋淋一圈 EVOO。',
        '入 450°C 炉窑爆烤 60–75 秒即成。',
      ],
    },
    'focaccia-genovese-salamoia': {
      name: '热那亚经典油水乳化盐卤 (Salamoia)',
      description: '正宗热那亚 Fügassa 的灵魂秘诀：剧烈打发的利古里亚橄榄油温盐水乳化液顺着深指坑渗入组织，烤出金黄油润的绝妙表皮。',
      officialSource: '热那亚佛卡夏集体商标规范',
      ingredients: [
        { name: '利古里亚温和型特级初榨橄榄油', notes: '首选塔贾斯卡（Taggiasca）果香型清淡橄榄油。' },
        { name: '30°C 温水（调配盐水乳液）', notes: '微温清水能助部分粗盐融解并与油乳化滋润指窝。' },
        { name: '粗颗粒天然海盐', notes: '按指坑前先均匀抛洒全盘。' },
      ],
      assemblyInstructions: [
        '烤盘抹入足量初榨橄榄油打底。',
        '将发酵好的面团轻柔拉伸至贴合方盘四角。',
        '全盘撒满粗粒海盐。',
        '并拢中食无名三指，呈斜角由下至上果断深按出一排排“Ombrisalli”指窝。',
        '将温水与油用力搅打成奶白悬浊乳液，缓缓浇满全部指窝表面。',
        '室温静置终醒 45–60 分钟至浮泡丰满，230°C 烘焙。',
      ],
    },
    'recco-crescenza': {
      name: '雷科佛卡夏 IGP 鲜奶酪填馅',
      description: '欧盟 PGI 严格界定的纯鲜奶软干酪夹心：唯采用无防腐剂鲜牛乳制成的利古里亚 Crescenza 或 Stracchino 乳酪。',
      officialSource: '雷科佛卡夏 PGI 生产规范（第 5 条）',
      ingredients: [
        { name: '利古里亚新鲜 Crescenza / Stracchino 软酪', notes: '质地浓稠细润的无熟化牛乳奶酪，掰成核桃大小块状均匀分布。' },
        { name: '意大利特级初榨橄榄油', notes: '盘底抹油，揭顶后薄刷透明上层皮面。' },
        { name: '细海盐', notes: '进炉前薄撒表面提鲜。' },
      ],
      assemblyInstructions: [
        '拉开第一层薄至透明的面片平铺涂油圆盘。',
        '间隔均匀摆入核桃大小块状鲜奶酪。',
        '铺覆同样薄如蝉翼的第二片面皮。',
        '紧捏压实周边封口并切去余料。',
        '用指尖在表皮揪扯出几处小排气撕口以放汽起脆泡。',
        '刷油洒细盐，300°C 猛火烤 6–8 分钟立刻出炉。',
      ],
    },
    'barese-pomodoro-olive': {
      name: '巴里经典铺料（手捏番茄配黑橄榄）',
      description: '普利亚风味精髓：鲜红成熟樱桃番茄直接在面坯上手挤爆浆，嵌入带核黑橄榄、野生牛至与豪爽特级初榨橄榄油。',
      officialSource: '巴里传统工艺',
      ingredients: [
        { name: '成熟甜樱桃小番茄（Fiaschetto/Regina）', notes: '千万别切，直接在面团上捏爆让红汁与籽自然浸润表面。' },
        { name: '盐水浸渍巴里黑橄榄（或莱切紫黑榄）', notes: '整颗嵌压在番茄间隙中烘烤。' },
        { name: '普利亚 Coratina 浓香型特级初榨橄榄油', notes: '底盘大油加顶面泼淋带来独特煎脆香气。' },
        { name: '野生牛至与细海盐', notes: '画龙点睛的地中海芳草气息。' },
      ],
      assemblyInstructions: [
        '黑铁圆盘刷足浓香普利亚橄榄油。',
        '指腹撑开面团并留出略高一圈的边墙。',
        '将小番茄于生坯正上方逐颗手捏破半，皮朝上挤入面层。',
        '黑橄榄稳稳镶嵌进番茄之间。',
        '撒匀盐和满盘野生干牛至。',
        '顶面再淋一大圈橄榄油。',
        '250°C 烤 20–25 分钟直至边缘焦化发脆。',
      ],
    },
    'sfincione-concia': {
      name: '巴勒莫 Sfincione 传统“Concia”酱层',
      description: '圣维托修女院传承千年的奢华铺料：慢火焦糖炖洋葱番茄酱、沙卡咸鳀鱼片、块状/碎状拉古萨卡乔卡瓦洛芝士与金黄油煎面包糠。',
      officialSource: '西西里 PAT 传统文化名录 - 圣维托修道院',
      ingredients: [
        { name: '慢炖洋葱番茄浓酱', notes: '洋葱切细丝慢炖至软糯焦甜后兑入去皮番茄煮至浓稠收汁。' },
        { name: '油浸鳀鱼片或盐渍沙丁鱼', notes: '切段直接深埋入厚实面坯内层提鲜。' },
        { name: '卡乔卡瓦洛 DOP 奶酪（丁＋粗磨丝）', notes: '方块嵌压进面团内部，粗擦碎撒在番茄酱上。' },
        { name: '牛至香油炒酥面包糠 (Muddica Atturrata)', notes: '陈面包糠下锅配 EVOO 炒至酥脆金褐，赋予独一无二脆顶。' },
        { name: '西西里野牛至与橄榄油', notes: '出炉前点亮西西里阳光风土芳香。' },
      ],
      assemblyInstructions: [
        '长方烤盘抹猪油或橄榄油。',
        '按平 2 cm 厚面团二次醒发 30 分钟。',
        '把鳀鱼段与芝士方块间隔深嵌入生面中。',
        '全盘覆盖已完全晾凉的厚实洋葱番茄浓酱。',
        '撒一层卡乔卡瓦洛擦碎奶酪丝。',
        '铺满炒酥金黄面包糠并用掌心轻压定型。',
        '绕淋一圈橄榄油后 220°C 烘焙约 25–30 分钟。',
      ],
    },
    'teglia-patate-rosmarino': {
      name: '罗马烤盘脆土豆迷迭香（白披萨）',
      description: '罗马大街小巷切块店的销量冠军：切作 1 毫米薄片的黄心土豆浸泡去淀粉后蘸满迷迭香与橄榄油，烤成扑鼻焦脆瓦片。',
      officialSource: '罗马传统切块披萨店大师谱系',
      ingredients: [
        { name: '1 毫米擦丝片黄心土豆', notes: '冷水浸泡 30 分钟冲洗表面游离淀粉后务必吸干水分，烤后才脆。' },
        { name: '特级初榨橄榄油', notes: '土豆片先入大碗抓拌均匀润油锁亮。' },
        { name: '鲜切迷迭香针叶', notes: '高温下释放松木清香。' },
        { name: '细盐与现磨黑胡椒', notes: '为叠加铺设的每片土豆赋予饱满咸香辣意。' },
      ],
      assemblyInstructions: [
        '指尖推平涂油蓝钢烤盘内的高含水披萨底面。',
        '擦干水分的薄土豆片加橄榄油、盐、黑胡椒与迷迭香拌匀。',
        '宛如铺设屋顶瓦片般微微交叠平铺满整盘面坯。',
        '表面微淋最后一点点橄榄油。',
        '280°C 先贴底烤脆底壳，后移至中层将土豆边缘烤成焦糖脆。',
      ],
    },
  },

  ja: {
    'margherita-avpn': {
      name: '真のマルゲリータ AVPN',
      description: 'AVPN国際規程が守るナポリの女王：手潰しサンマルツァーノトマト、新鮮なフィオル・ディ・ラッテ（または水牛モッツァレラ）、生バジル、渦巻きEXVオリーブ油の完璧な調和。',
      officialSource: 'AVPN 国際ガイドライン第3.2.1条',
      ingredients: [
        { name: 'サンマルツァーノ DOP ホールトマト（手潰し）', notes: 'ミキサーで種を砕いて苦味が出ないよう必ず手やフォークで潰します。' },
        { name: '水牛モッツァレラ DOP または フィオル・ディ・ラッテ', notes: '棒状・薄切りにして冷蔵庫で最低2時間しっかり水切りしておきます。' },
        { name: '硬質おろしチーズ（パルミジャーノ・レッジャーノ等）', notes: 'トマトソースの上へ円を描くように満遍なく振りかけます。' },
        { name: 'カンパニア産EXVオリーブオイル DOP', notes: '細口銅製オイルポットを使い中心から外側へ「6」の字螺旋状に回しかけます。' },
        { name: 'フレッシュ・スイートバジル', notes: '焼成直前または焼き上がり直後に丸ごとの生葉を載せます。' },
      ],
      assemblyInstructions: [
        '250〜280gの生地玉を額縁に触れないよう中心から外側へ円形に伸ばす。',
        '中央に70〜80gのトマトを乗せ、お玉の背で同心円状に広げる。',
        '必要に応じて塩少々と、おろし硬質チーズをふりかける。',
        'しっかり水切りしたモッツァレラを均等に並べる。',
        '生バジルの葉を添え、EXVオイルを螺旋状に回しかける。',
        '430〜480℃の窯でパーラーで回しながら60〜90秒焼き上げる。',
      ],
    },
    'marinara-avpn': {
      name: '真のマリナーラ AVPN',
      description: 'ナポリ港の船乗りたちが愛した最古の伝統ピッツァ。チーズを使わず極薄スライスニンニク・野生オレガノ・真っ赤なサンマルツァーノの鮮烈な香りだけで勝負します。',
      officialSource: 'AVPN 国際ガイドライン第3.2.2条',
      ingredients: [
        { name: 'サンマルツァーノ DOP ホールトマト', notes: 'チーズがない分ジューシーさを保つためマルゲリータよりやや多めに乗せます。' },
        { name: '新鮮なイタリア産ニンニク', notes: '1片を透けるほど極薄のスライスにします。' },
        { name: '野生オレガノ（カンパニア/シチリア産）', notes: '指先で揉み砕きながら振りかけて香りオイルを立たせます。' },
        { name: 'カンパニア産EXVオリーブオイル DOP', notes: '焼成前にたっぷりと渦巻き状に回しかけます。' },
      ],
      assemblyInstructions: [
        '額縁を潰さないよう手で円盤状に伸ばす。',
        '潰したトマトを中央に落とし螺旋状に塗り広げる。',
        '薄切りニンニクを偏りなく散らす。',
        '野生オレガノを指で揉みほぐしながら一面に振る。',
        '中心から外側へEXVオイルをたっぷり回しかける。',
        '450℃の炉床で60〜75秒一気に焼き切る。',
      ],
    },
    'focaccia-genovese-salamoia': {
      name: 'ジェノヴァ伝統・乳化オイル＆塩水（サラモイア）',
      description: '本場フュガッサの黄金色の秘密：リグーリア産EXV油とぬるま湯を激しく攪拌して作る乳化液が、三本指で開けた深い穴（オンブリサッリ）を満たします。',
      officialSource: 'ジェノヴァ・フォカッチャ団体商標認証規程',
      ingredients: [
        { name: 'リグーリア産EXVオリーブオイル', notes: '穏やかでフルーティーなタジャスカ種（リヴィエラDOP）が最適。' },
        { name: 'ぬるま湯（サラモイア乳化用）', notes: '約30℃のぬるま湯で塩を溶かしつつ生地の穴に潤いを与えます。' },
        { name: '粗粒海塩', notes: '穴を開ける前に全表面へ均等に振りかけておきます。' },
      ],
      assemblyInstructions: [
        '天板にオリーブオイルの一部をたっぷり塗る。',
        '発酵した生地をちぎらず四隅まで均一に広げる。',
        '表面全体に粗海塩をパラパラと振る。',
        '両手の中央3本指を揃えて斜め下から奥へと力強く押し込み深い「オンブリサッリ」の穴を作る。',
        '油とぬるま湯を白濁するまで激しく混ぜ合わせ、くぼみを満たすよう全体に回しかける。',
        '気泡が倍増するまでさらに45〜60分二次発酵させ230℃で焼成。',
      ],
    },
    'recco-crescenza': {
      name: 'レッコ風 IGP フレッシュチーズ・フィリング',
      description: '欧州IGP規程が厳格に定める無添加牛乳製フレッシュ軟質チーズ（リグーリア産クレッシェンツァ／ストラッキーノ等）の濃厚とろける具材。',
      officialSource: 'フォカッチャ・ディ・レッコ IGP 認証規程（第5条）',
      ingredients: [
        { name: 'リグーリア産生チーズ（クレッシェンツァ／ストラッキーノ）', notes: 'クリーミーで締まりのあるフレッシュな白チーズを胡桃大にちぎって並べます。' },
        { name: 'イタリア産EXVオリーブオイル', notes: '天板の底塗りおよび上の極薄生地への艶出しに使用。' },
        { name: '細粒海塩', notes: '焼成直前に軽く振りかけます。' },
      ],
      assemblyInstructions: [
        '1枚目の生地を透けるほど薄く伸ばし油を塗った天板に敷く。',
        '胡桃大に丸めたちぎりチーズを規則正しく均等に並べる。',
        '同様に極薄の2枚目の生地を被せる。',
        'フチを指でしっかり押さえて密着させ余分な生地をカットする。',
        '上の生地の所々を指で小さくつまんで破り蒸気抜きの穴を作る。',
        'EXVオイルを塗り細塩を振って300℃で6〜8分一気に焼く。',
      ],
    },
    'barese-pomodoro-olive': {
      name: 'バーリ伝統トッピング（手潰しトマト＆黒オリーブ）',
      description: 'プーリア州民熱愛の組み合わせ：熟したミニトマトを生の生地の上で直接手で潰して果汁ごと押し込み、黒オリーブと野生オレガノ、たっぷりのEXV油で焼き上げます。',
      officialSource: 'バーリの伝統製法',
      ingredients: [
        { name: '熟したフィアスケット／レジーナミニトマト', notes: '包丁は使わず生地の真上で手潰しにし、種と果汁を直接染み込ませます。' },
        { name: '塩水漬けバーリ産黒オリーブ（種付き）', notes: 'トマトの間にバランスよく押し込みます。' },
        { name: 'プーリア産コラティーナ種EXVオリーブオイル', notes: '底の揚げ焼き効果と表面の香りを担う豊かなフルーティーオイル。' },
        { name: '野生オレガノ ＆ 細塩', notes: '南イタリアらしい力強い仕上げの香り。' },
      ],
      assemblyInstructions: [
        '黒鉄の丸型パンにプーリア産EXVオイルをたっぷり塗る。',
        '発酵生地を指先で丸く広げ、ふっくらしたフチを残す。',
        'ミニトマトを生地の上で直接手で半分に押し潰し皮ごと押し込む。',
        'トマトの合間に黒オリーブを嵌め込む。',
        '細塩とたっぷりの野生オレガノを振りかける。',
        '表面全体へさらにEXVオイルを回しかける。',
        '250℃のオーブンで20〜25分、縁がカリッとキャラメリゼするまで焼成。',
      ],
    },
    'sfincione-concia': {
      name: 'パレルモ伝統「コンチャ（玉ねぎ＆炒りパン粉）」',
      description: 'シチリアPAT伝統の豪華なフィリング：甘く蒸し煮した玉ねぎトマトソース、アンチョビ、カチョカヴァッロ・ラグザーノ、そしてオレガノ風味のカリカリ炒めパン粉（ムッディカ）。',
      officialSource: 'シチリア州 PAT 伝統農産品 - サン・ヴィート修道院',
      ingredients: [
        { name: '蒸し煮玉ねぎとホールトマトの濃密ソース', notes: '薄切り玉ねぎを極弱火でトロトロになるまで煮詰めトマトを合わせた甘旨ソース。' },
        { name: '油漬けアンチョビまたはシャッカ産塩漬けイワシ', notes: '小さくちぎり生生地の中に直接グッと押し込みます。' },
        { name: 'カチョカヴァッロ・ラグザーノ DOP（角切り＆おろし）', notes: '角切りは生地へ埋め込み、おろしはソースの上に振りかけます。' },
        { name: 'EXVオイル＆オレガノ炒めパン粉（ムッディカ）', notes: '乾いたパン粉をフライパンで狐色になるまでカリッと炒ったパレルモ伝統の食感アクセント。' },
        { name: '野生シチリア産オレガノ ＆ EXVオイル', notes: '食欲をそそる最後の香り付け。' },
      ],
      assemblyInstructions: [
        '長方形天板にラードまたはEXVオイルを塗る。',
        '約2cm厚に広げたふっくら生地をさらに30分発酵させる。',
        'アンチョビ片と角切りチーズを生地の表面へまんべんなく押し込む。',
        '完全に冷ました濃密な玉ねぎトマトソースをたっぷり塗り広げる。',
        'おろしたカチョカヴァッロチーズを均一に振りかける。',
        '炒っておいたカリカリのパン粉を全面に敷き詰めて軽く押さえる。',
        'EXVオイルを回しかけ220℃で25〜30分焼成。',
      ],
    },
    'teglia-patate-rosmarino': {
      name: 'ローマ風テッリャ・極薄じゃがいも＆ローズマリー',
      description: 'ローマの切り売りピッツェリアの王道（白ピッツァ）：スライサーで1mm厚に切ったメークイン系じゃがいもを水晒しして水気を拭き、生ローズマリーと胡椒・EXV油で香ばしく焼き上げます。',
      officialSource: 'ローマ歴史的ピッツェリア・アル・タリオ伝統製法',
      ingredients: [
        { name: '1mmスライス・黄肉種じゃがいも', notes: '冷水30分さらして表面のデンプンを洗い流し、キッチンペーパーで徹底的に水気を拭き取ります。' },
        { name: 'EXVオリーブオイル', notes: '焼成前にボウルでじゃがいもと絡め美しい照りとカリッと感を出します。' },
        { name: '生フレッシュローズマリー（刻み）', notes: '加熱によって爽やかな芳香オイルが生地全体へ移ります。' },
        { name: '細塩 ＆ 挽きたて黒胡椒', notes: '重なり合うじゃがいも層にキリッと輪郭を与えます。' },
      ],
      assemblyInstructions: [
        '油を塗ったブルー鉄板へ高加水生地を指先でそっと広げる。',
        '完全に水気を取った薄切りじゃがいもをボウルでEXV油・塩・黒胡椒・ローズマリーと和える。',
        '瓦屋根のようにわずかに重ねながら生地一面に隙間なく並べる。',
        '仕上げにもう一筋EXVオイルを垂らす。',
        '280℃で前半は炉床直置きで底をカリッと、後半は中段で芋をこんがり焼き上げる。',
      ],
    },
  },

  };

export const GLOSSARY_I18N: Record<TranslatedLocale, Record<string, GlossaryTranslation>> = {
  en: {
    autolisi: {
      term: 'Autolyse',
      shortDefinition: 'Initial rest of only flour and water before mixing yeast and salt.',
      detailedExplanation: 'Technique described by Raymond Calvel: mix only flour and water and let rest 20–60 minutes before adding yeast and salt. It reduces kneading time and increases extensibility.',
      proTip: 'Ideal with very strong flours (W > 300) for 30–60 minutes.',
    },
    puntata: {
      term: 'Bulk Fermentation (Puntata)',
      shortDefinition: 'First resting fermentation of the undivided dough mass right after mixing.',
      detailedExplanation: 'During bulk fermentation, yeast produces its initial wave of CO₂ and aromatic esters. It can run 1–2h at room temperature or overnight at 4°C for slow enzymatic maturation.',
      proTip: 'Properly fermented bulk dough looks puffy, taut and springs back slowly when poked.',
    },
    staglio: {
      term: 'Dividing & Balling (Staglio)',
      shortDefinition: 'Portioning the bulk dough into exact individual dough balls.',
      detailedExplanation: 'Using a bench scraper, cut exact weights (e.g. 260g Neapolitan, 550g Roman tray) and tuck/round ("pirlatura") cleanly on the bench to seal the seam and build skin tension.',
      proTip: 'Never tear dough apart by hand: cut cleanly with a bench knife to preserve gluten fibers.',
    },
    appretto: {
      term: 'Final Proofing (Appretto)',
      shortDefinition: 'Second rise of the individual shaped dough balls until baking time.',
      detailedExplanation: 'Dough balls relax inside lidded proofing boxes for 4–8h so the gluten relaxes enough to stretch smoothly by hand without snapping back.',
      proTip: 'If your dough fights back and shrinks while stretching, final proofing needs more time.',
    },
    pirlatura: {
      term: 'Rounding (Pirlatura)',
      shortDefinition: 'Circular palm cupping motion to seal and tighten a dough ball into a smooth sphere.',
      detailedExplanation: 'Seals the underside seam and builds uniform surface tension ("skin") so fermentation gas remains trapped inside without leaking.',
    },
    w_forza: {
      term: 'Flour Strength (W Value)',
      shortDefinition: 'Mechanical energy measured on a Chopin Alveograph required to burst a dough bubble.',
      detailedExplanation: 'Indicates water absorption and fermentation endurance:\n• W 160–200: Weak flour (biscuits, quick 4h pizzas)\n• W 220–280: Medium (Neapolitan 8–24h)\n• W 300–360: Strong (80% Roman tray, Biga, 48–72h cold ferments)',
      proTip: 'For hydrations above 75%, never drop below W 300.',
    },
    rapporto_pl: {
      term: 'P/L Ratio (Tenacity vs Extensibility)',
      shortDefinition: 'Balance between resistance to stretching (P) and distance before tearing (L).',
      detailedExplanation: 'Ideal pizza and focaccia balance is 0.50–0.65. Above 0.8 dough resists stretching and shrinks back; below 0.40 dough turns slack and tears easily.',
    },
    incordatura: {
      term: 'Gluten Window / Clean-Up (Incordatura)',
      shortDefinition: 'Exact moment dough pulls together into a smooth, silky, non-sticky elastic web.',
      detailedExplanation: 'Inside a spiral or planetary mixer, the dough gathers tightly around the hook and leaves bowl walls mirror-clean.',
      proTip: 'If core temp climbs past 25°C right after water absorption, stop before shearing gluten.',
    },
    frizione: {
      term: 'Mechanical Friction Heat',
      shortDefinition: 'Thermal energy transferred into the dough by the kneading tool.',
      detailedExplanation: 'Friction adds roughly +1°C by hand, +6°C in a slow stand mixer, and up to +11°C in a fast spiral mixer. The Heat Rule subtracts this temperature from water temp.',
    },
    ombrisalli: {
      term: 'Ombrisalli (Focaccia Dimples)',
      shortDefinition: 'Signature fingertip pockets pressed into Genovese focaccia to pool olive-oil brine.',
      detailedExplanation: 'Pressed firmly with the middle three fingers from bottom to top, holding puddles of salted olive oil emulsion that contrast crisp crust with tender crumb.',
    },
    biga: {
      term: 'Traditional Italian Biga',
      shortDefinition: 'Stiff, dry pre-ferment (44–48% hydration) mixed briefly and fermented 16–24h.',
      detailedExplanation: 'Dry pre-ferment mixed into loose clumps for 2–3 minutes and fermented at 16–18°C for 16–24 hours. It gives strong rim rise and complex aromas.',
    },
    poolish: {
      term: 'Poolish (Liquid Pre-ferment)',
      shortDefinition: '100% hydration (1:1 flour and water) overnight sponge with tiny yeast dose.',
      detailedExplanation: 'Originated in Poland and perfected across Italian bakeries: 8–16h ferment creates sweet milky lactic aromas ideal for ciabatta and crisp tray crusts.',
    },
    licoli: {
      term: 'Li.Co.Li (Liquid Sourdough Starter)',
      shortDefinition: '100% hydration liquid natural starter refreshed with equal weights of water and flour.',
      detailedExplanation: 'Easier to stir and maintain than stiff pasta madre; yields balanced mild lactic notes, soft crumb and extended shelf life.',
    },
  },

  zh: {
    autolisi: {
      term: '水合静置 (Autolisi)',
      shortDefinition: '揉面加酵母与盐前，仅将面粉与水拌匀静置的酶解预处理。',
      detailedExplanation: '由 Raymond Calvel 描述的技法：仅将面粉与水拌匀静置 20–60 分钟，再加入酵母和盐。可缩短揉面时间并提高延展性。',
      proTip: '使用 W > 300 超强筋粉时静置 30–60 分钟效果尤佳。',
    },
    puntata: {
      term: '一发 / 整块基础发酵 (Puntata)',
      shortDefinition: '揉成团后分割前，大块整面团进行的首轮发酵阶段。',
      detailedExplanation: '此时酵母产气并酿出首批酯香。可室温进行 1–2 小时，也可转入 4°C 冰箱进行长时间缓慢酶解熟成。',
      proTip: '完成一发的面团饱满充盈，轻触微塌并徐徐回弹。',
    },
    staglio: {
      term: '分割滚圆 (Staglio)',
      shortDefinition: '将大块醒发好的面团精确切分并团成光滑圆球。',
      detailedExplanation: '用面刮切出精准克重（如那不勒斯 260g、罗马托盘 550g），随后绕掌心滚圆收紧底缝，绷出紧致光滑外皮。',
      proTip: '绝对不可用手硬拽拉断，务必用面刮干脆利落一刀切分，保护宝贵面筋链。',
    },
    appretto: {
      term: '二发 / 分剂末醒 (Appretto)',
      shortDefinition: '切分团圆后单个面剂子在箱盒内静待进炉前的最终松弛膨发。',
      detailedExplanation: '在密封发酵箱内室温醒发 4–8 小时，充分放松弹性拉力，令后续徒手推饼不再剧烈回缩（消除回弹效应）。',
      proTip: '如果延展面皮时像橡皮筋一样缩回来，说明二发时间仍未到位。',
    },
    pirlatura: {
      term: '团圆收紧 (Pirlatura)',
      shortDefinition: '双手掌窝贴台打圈推动面团底部闭合形成光滑紧致球体的手法。',
      detailedExplanation: '彻底封住底部排气缝，造就均匀无裂纹外皮，把发酵二氧化碳牢牢锁于球心。',
    },
    w_forza: {
      term: '面粉筋度指标 (W 值)',
      shortDefinition: '肖邦吹泡示功仪测定的面筋泡泡膨胀破裂所需能量（代表面粉实力）。',
      detailedExplanation: '决定吸水量及抗久发能力：\n• W 160–200：低筋（曲奇饼干、4 小时快手饼）\n• W 220–280：中筋（8–24h 那不勒斯披萨）\n• W 300–360：高筋（80% 罗马烤盘、Biga 中种、48–72h 长熟化）',
      proTip: '水合率一旦超过 75%，请务必选用 W ≥ 300 的面粉。',
    },
    rapporto_pl: {
      term: '韧延比 (P/L Ratio)',
      shortDefinition: '面团抗变形筋力韧性 (P) 与断裂前延伸长度 (L) 的黄金比率。',
      detailedExplanation: '披萨与佛卡夏最理想区间为 0.50–0.65。大于 0.8 过于死硬回缩；小于 0.40 则软塌粘手易破。',
    },
    incordatura: {
      term: '出筋离缸 / 面筋结网 (Incordatura)',
      shortDefinition: '面粉吸收水气后交织成弹性丝滑且完全不粘容器内壁的完美瞬间。',
      detailedExplanation: '厨师机或螺旋机打面时表现为整块面团紧抱搅钩旋转，缸壁与底部变得镜面般光滑洁净。',
      proTip: '若水全部打完时面温突破 25°C，务必即刻停机以防烫坏打断筋度。',
    },
    frizione: {
      term: '机械搅拌摩擦生热',
      shortDefinition: '手工搓揉或机器搅臂高速做功传递至面团的热能升高值。',
      detailedExplanation: '参考温升：手揉约 +1°C，慢速厨师机 +6°C，高速商用螺旋机高达 +11°C。“水温热法则”正是预先在水温里扣除此部分温升。',
    },
    ombrisalli: {
      term: '佛卡夏指窝 (Ombrisalli)',
      shortDefinition: '热那亚佛卡夏特有的手指按压深窝，用来盛住咸味橄榄油盐水乳液。',
      detailedExplanation: '并拢中间三指从底部直按到底层不穿透，留住金亮油水混合液，烤出外酥内嫩的经典咸鲜口感。',
    },
    biga: {
      term: '意式硬质中种 (Biga)',
      shortDefinition: '含水量仅 44–48% 的干松中种，仅粗拌 2–3 分钟不揉光即发酵 16–24 小时。',
      detailedExplanation: '干松型预发酵面团，拌成碎块状 2–3 分钟后在 16–18°C 下发酵 16–24 小时。能赋予饼边充沛膨胀力与复合香气。',
    },
    poolish: {
      term: '液态波兰种 (Poolish)',
      shortDefinition: '面粉与水 1:1（100% 水合）并仅添极少量酵母的隔夜液种。',
      detailedExplanation: '源自波兰发扬于意法烘焙房：8–16 小时酿出甜美果香及柔和乳酸风味，最宜拖鞋面包与高脆烤盘披萨。',
    },
    licoli: {
      term: '100% 液态天然酵母 (Li.Co.Li)',
      shortDefinition: 'Lievito in Coltura Liquida，面水等重喂养维护的液态天然老面。',
      detailedExplanation: '比传统固体老面更易搅拌维护，带出复合乳酸与优雅果酸香气，大幅延长面包保湿保鲜天数。',
    },
  },

  ja: {
    autolisi: {
      term: 'オートリーズ (Autolisi)',
      shortDefinition: 'イーストや塩を加える前に粉と水だけを混ぜて休ませる水和前工程。',
      detailedExplanation: 'レーモン・カルヴェルが紹介した技法：粉と水だけを混ぜて20〜60分休ませてからイーストと塩を加えます。捏ね時間を短縮し伸展性を高めます。',
      proTip: 'W > 300 の強力粉で 30〜60分行うと抜群の効果を発揮します。',
    },
    puntata: {
      term: '一次発酵（プンタータ / 塊発酵）',
      shortDefinition: '捏ね上がり直後、分割する前の大きな塊状態で行う最初の発酵休止。',
      detailedExplanation: '生地全体で炭酸ガスと芳醇なアルコール香を生み出します。室温1〜2時間のほか、4℃冷蔵庫で長時間かけて酵素熟成させることも多い工程です。',
      proTip: '適切に進んだ生地はふっくら張りがあり、指で押すとゆっくり戻ります。',
    },
    staglio: {
      term: '分割・玉取り（スタリオ / Staglio）',
      shortDefinition: '一塊の生地を指定の重量に切り分けて個別の生地玉へ丸める工程。',
      detailedExplanation: 'スケッパーで正確な重量（ナポリ260g、ローマ鉄板650gなど）を切り出し、底を閉じて表面に均一な張り（ピルラトゥーラ）を持たせます。',
      proTip: 'グルテン繊維を傷めるため手でちぎらず、必ずカードでスパッと一刀で切り分けてください。',
    },
    appretto: {
      term: '二次発酵（アップレット / 玉発酵）',
      shortDefinition: '丸めた個別の生地玉を番重や容器に入れ焼成直前まで休ませる最終発酵。',
      detailedExplanation: '4〜8時間の二次発酵でグルテン網の弾力が程よく緩み、手伸ばし時にゴムのように縮み戻るのを防ぎます。',
      proTip: '生地を広げてすぐ縮んで戻ってしまう時は、まだアップレットが不足しています。',
    },
    pirlatura: {
      term: '丸め（ピルラトゥーラ）',
      shortDefinition: '手のひら全体を使って台上で生地玉の底を綴じ、滑らかな球体へ整える動き。',
      detailedExplanation: '内部のガスが漏れないよう継ぎ目のない滑らかな表面張力（「皮」）を作り上げます。',
    },
    w_forza: {
      term: '小麦粉の強さ（W値）',
      shortDefinition: 'ショパン・アルベオグラフ測定によるグルテン膜が破れるまでの機械的エネルギー値。',
      detailedExplanation: '吸水力と長時間発酵への耐性を示す指標です：\n• W 160–200：薄力（焼き菓子、4時間時短ピザ）\n• W 220–280：中力（ナポリ 8〜24時間）\n• W 300–360：強力（80%テッリャ、ビガ種、48〜72時間熟成）',
      proTip: '加水75%以上の場合は必ず W 300 以上の粉をお使いください。',
    },
    rapporto_pl: {
      term: 'P/L比（粘弾性バランス）',
      shortDefinition: '伸びに対する抵抗力（P：コシ）と破断までの伸び（L：伸展性）の比率。',
      detailedExplanation: 'ピッツァやフォカッチャの理想は 0.50〜0.65。0.8を超えると硬く縮みやすくなり、0.40未満ではダレて破れやすくなります。',
    },
    incordatura: {
      term: 'グルテン完成点（インコルダトゥーラ）',
      shortDefinition: '生地が滑らかで艶がありベタつかず一塊の弾性網になった瞬間。',
      detailedExplanation: 'ミキサー運転中、生地がフックにしっかり巻き付きボウル内壁や底面が鏡のように綺麗に剥がれる状態を指します。',
      proTip: '水を入れ終えて25℃を超えた場合はグルテン崩壊を防ぐため直ちにミキサーを止めてください。',
    },
    frizione: {
      term: '機械摩擦発熱',
      shortDefinition: '捏ね手やミキサー羽根の回転摩擦によって生地へ伝わる温度上昇。',
      detailedExplanation: '目安として手捏ね +1℃、家庭用卓上ミキサー +6℃、高速スパイラル +11℃。仕込み水温の公式はこの摩擦分を差し引いて逆算します。',
    },
    ombrisalli: {
      term: 'オンブリサッリ（フォカッチャの指穴）',
      shortDefinition: 'ジェノヴァ風フォカッチャ特有の、乳化塩水を溜める深い指のくぼみ。',
      detailedExplanation: '両手の中央3本の指で底を破らないようしっかり押し込み、EXVオリーブ油と塩水のエマルジョンを受け止めることで極上のカリふわ対比を生みます。',
    },
    biga: {
      term: 'イタリア伝統ビガ種（Biga）',
      shortDefinition: '加水率44〜48%の硬くボソボソした前発酵種（16〜24℃/時間熟成）。',
      detailedExplanation: '2〜3分ほどほぐすように混ぜて16〜18°Cで16〜24時間発酵させる硬めの前発酵種。額縁の大きな膨らみと複雑な香りを生みます。',
    },
    poolish: {
      term: 'ポーリッシュ種（液状前発酵種）',
      shortDefinition: '粉と水を1:1（加水100%）＋微量イーストで一晩仕込む液種。',
      detailedExplanation: 'ポーランド発祥で仏伊で発展。8〜16時間で甘くミルキーな乳酸香を生み、チャバッタやパリッと軽いテッリャに最適です。',
    },
    licoli: {
      term: 'リコリ Li.Co.Li（液状天然酵母）',
      shortDefinition: '加水100%（種:水:粉=同量掛け継ぎ）で管理する液状の自家製天然酵母。',
      detailedExplanation: '固形パスタ・マードレより混ぜやすく管理が容易で、穏やかな乳酸・酢酸香と柔らかいクラム、優れた日持ちをもたらします。',
    },
  },
};
