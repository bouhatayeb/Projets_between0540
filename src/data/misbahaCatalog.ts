import {
  BeadCountOption,
  BeadShapeSpec,
  BeadSizeSpec,
  DhikrItem,
  GoldFinishSpec,
  MisbahaConfig,
  MisbahaPreset,
  TasselStyleSpec,
  VelvetThemeSpec,
} from '../types/misbaha';

export const BEAD_SHAPES: BeadShapeSpec[] = [
  {
    id: 'round',
    name: 'كروي كلاسيكي',
    subtitle: 'انسيابية دائرية مصقولة',
    aspectRatio: 1,
  },
  {
    id: 'oval',
    name: 'بيضوي (تمرة)',
    subtitle: 'استطالة مريحة بين الأصابع',
    aspectRatio: 1.32,
  },
  {
    id: 'barrel',
    name: 'أسطواني (برميلي)',
    subtitle: 'حواف مشطوفة بطابع عصري',
    aspectRatio: 1.18,
  },
  {
    id: 'faceted',
    name: 'مُضلّع (ماسي)',
    subtitle: 'أسطح هندسية عاكسة للضوء',
    aspectRatio: 1.08,
  },
  {
    id: 'ribbed',
    name: 'مُحزّز (مشرشر)',
    subtitle: 'أخاديد طولية عثمانية',
    aspectRatio: 1.12,
  },
  {
    id: 'teardrop',
    name: 'كمثري (دمعة)',
    subtitle: 'انحدار رشيق ملكي',
    aspectRatio: 1.28,
  },
];

export const GOLD_FINISHES: GoldFinishSpec[] = [
  {
    id: 'yellow24k',
    name: 'ذهب أصفر عيار ٢٤',
    subtitle: 'لمعان مرآوي نقي',
    karatLabel: '٢٤ قيراط',
    specular: '#FFFBE0',
    highlight: '#F9E47E',
    mid: '#D4A82D',
    deep: '#8F6812',
    shadow: '#3D2A05',
    rim: '#FBE996',
    cord: '#9F7A28',
    cordHighlight: '#E6CA6D',
    swatchGradient: 'linear-gradient(135deg, #FFF7CC 0%, #F2D25B 30%, #C69622 68%, #6D4E0D 100%)',
    soundBaseFreq: 1920,
    soundOvertone: 4180,
    soundDecay: 0.085,
    soundNoiseGain: 0.09,
  },
  {
    id: 'antique',
    name: 'ذهب معتّق (عتيق)',
    subtitle: 'بريق تراثي دافئ',
    karatLabel: 'عتيق ٢١ قيراط',
    specular: '#F3DFAC',
    highlight: '#CFA954',
    mid: '#9B7526',
    deep: '#5C4212',
    shadow: '#271B07',
    rim: '#DFBC68',
    cord: '#6C5121',
    cordHighlight: '#BA9448',
    swatchGradient: 'linear-gradient(135deg, #F0DBA5 0%, #B88E3B 35%, #79581A 70%, #33230A 100%)',
    soundBaseFreq: 1480,
    soundOvertone: 3050,
    soundDecay: 0.075,
    soundNoiseGain: 0.12,
  },
  {
    id: 'matte',
    name: 'ذهب مطفي (ساتان)',
    subtitle: 'ملمس مخملي ناعم',
    karatLabel: '٢٢ قيراط مطفي',
    specular: '#F7EAC0',
    highlight: '#E5CA78',
    mid: '#C4A042',
    deep: '#8E6F24',
    shadow: '#4E3B11',
    rim: '#ECD68C',
    cord: '#8F7334',
    cordHighlight: '#C9AE68',
    swatchGradient: 'linear-gradient(135deg, #F3E4B5 0%, #D4B45E 40%, #AD8934 75%, #6A5218 100%)',
    isMatte: true,
    soundBaseFreq: 1180,
    soundOvertone: 2240,
    soundDecay: 0.055,
    soundNoiseGain: 0.14,
  },
  {
    id: 'rose',
    name: 'ذهب وردي ملكي',
    subtitle: 'مسحة نحاسية دافئة',
    karatLabel: '١٨ قيراط وردي',
    specular: '#FFF0E6',
    highlight: '#F0BFA4',
    mid: '#C98365',
    deep: '#874D36',
    shadow: '#3E1F13',
    rim: '#F6CFB9',
    cord: '#8B5944',
    cordHighlight: '#D9A187',
    swatchGradient: 'linear-gradient(135deg, #FFEAE0 0%, #E7AE92 32%, #B97154 70%, #5F311E 100%)',
    soundBaseFreq: 1760,
    soundOvertone: 3680,
    soundDecay: 0.08,
    soundNoiseGain: 0.085,
  },
  {
    id: 'white',
    name: 'ذهب شامبانيا فاتح',
    subtitle: 'إشراقة عاجية مذهّبة',
    karatLabel: '١٨ قيراط فاتح',
    specular: '#FFFFFF',
    highlight: '#F4EFD8',
    mid: '#CBC09A',
    deep: '#8D815E',
    shadow: '#423B26',
    rim: '#F8F4E2',
    cord: '#8D8368',
    cordHighlight: '#DDD5B9',
    swatchGradient: 'linear-gradient(135deg, #FFFFFF 0%, #ECE4C6 36%, #B4A77E 72%, #595038 100%)',
    soundBaseFreq: 2350,
    soundOvertone: 5050,
    soundDecay: 0.095,
    soundNoiseGain: 0.075,
  },
  {
    id: 'filigree',
    name: 'ذهب مخرّم (فيليغري)',
    subtitle: 'نقش إسلامي هندسي محفور',
    karatLabel: 'صياغة يدوية',
    specular: '#FFF6CE',
    highlight: '#F4DC7A',
    mid: '#CA9B2B',
    deep: '#7E5A0E',
    shadow: '#352404',
    rim: '#FCEBA0',
    cord: '#9A7524',
    cordHighlight: '#E3C361',
    swatchGradient: 'linear-gradient(135deg, #FFF5C9 0%, #E8C550 30%, #9E7316 65%, #4A3306 100%)',
    isFiligree: true,
    soundBaseFreq: 2560,
    soundOvertone: 5400,
    soundDecay: 0.115,
    soundNoiseGain: 0.065,
  },
];

export const BEAD_SIZES: BeadSizeSpec[] = [
  { id: 'small', name: 'صغير', mm: '٨ مم', radiusScale: 0.78, spacingFactor: 0.85 },
  { id: 'medium', name: 'متوسط', mm: '١٠ مم', radiusScale: 1, spacingFactor: 1 },
  { id: 'large', name: 'كبير', mm: '١٢ مم', radiusScale: 1.2, spacingFactor: 1.15 },
  { id: 'royal', name: 'ملكي', mm: '١٤ مم', radiusScale: 1.38, spacingFactor: 1.28 },
];

export const BEAD_COUNT_OPTIONS: { value: BeadCountOption; label: string; note: string }[] = [
  { value: 11, label: '١١', note: 'سبحة جيب سريعة' },
  { value: 33, label: '٣٣', note: 'التسبيح الكلاسيكي' },
  { value: 45, label: '٤٥', note: 'النظام الشامي' },
  { value: 99, label: '٩٩', note: 'المسبحة الكاملة' },
  { value: 100, label: '١٠٠', note: 'ورد المائة' },
];

export const TASSEL_STYLES: TasselStyleSpec[] = [
  { id: 'silk', name: 'شرابة حريرية', subtitle: 'خيوط مذهبة متدلية' },
  { id: 'ottoman', name: 'كركوشة عثمانية', subtitle: 'سلاسل وأجراس دقيقة' },
  { id: 'crescent', name: 'هلال ذهبي', subtitle: 'دلاية هلال ونجمة' },
  { id: 'minimal', name: 'عقدة بسيطة', subtitle: 'ختام ميني أنيق' },
];

export const VELVET_THEMES: VelvetThemeSpec[] = [
  {
    id: 'obsidian',
    name: 'مخملي أسود',
    cssClass: 'velvet-obsidian',
    isLight: false,
    swatch: '#19150E',
    panelBg: 'rgba(20, 17, 12, 0.78)',
    border: 'rgba(212, 175, 55, 0.16)',
    textPrimary: '#F7EFE0',
    textSecondary: '#CFC1A2',
    textMuted: '#998A6C',
    accent: '#E2BD4E',
    accentSoft: 'rgba(212, 175, 55, 0.14)',
    controlBg: 'rgba(255, 248, 224, 0.04)',
    controlActiveBg: 'rgba(212, 175, 55, 0.18)',
  },
  {
    id: 'emerald',
    name: 'زمردي داكن',
    cssClass: 'velvet-emerald',
    isLight: false,
    swatch: '#0E2C20',
    panelBg: 'rgba(9, 28, 20, 0.78)',
    border: 'rgba(212, 175, 55, 0.2)',
    textPrimary: '#F6F1E2',
    textSecondary: '#C8C5AE',
    textMuted: '#8F9B87',
    accent: '#E5C155',
    accentSoft: 'rgba(212, 175, 55, 0.16)',
    controlBg: 'rgba(255, 248, 224, 0.05)',
    controlActiveBg: 'rgba(212, 175, 55, 0.2)',
  },
  {
    id: 'ivory',
    name: 'عاجي ملكي',
    cssClass: 'velvet-ivory',
    isLight: true,
    swatch: '#EFE7D4',
    panelBg: 'rgba(252, 249, 242, 0.85)',
    border: 'rgba(130, 99, 28, 0.2)',
    textPrimary: '#231A0A',
    textSecondary: '#544323',
    textMuted: '#78633A',
    accent: '#9A6F16',
    accentSoft: 'rgba(176, 131, 32, 0.14)',
    controlBg: 'rgba(110, 82, 20, 0.05)',
    controlActiveBg: 'rgba(176, 131, 32, 0.18)',
  },
];

export const DEFAULT_CONFIG: MisbahaConfig = {
  shape: 'round',
  finish: 'yellow24k',
  size: 'medium',
  beadCount: 33,
  tassel: 'ottoman',
  velvet: 'obsidian',
};

export const MISBAHA_PRESETS: MisbahaPreset[] = [
  {
    id: 'sultani-24k',
    name: 'السلطانية ٢٤ قيراط',
    origin: 'صياغة كلاسيكية',
    description: 'خرز كروي نقي من الذهب الأصفر الخالص مع كركوشة عثمانية متعددة السلاسل.',
    config: {
      shape: 'round',
      finish: 'yellow24k',
      size: 'large',
      beadCount: 33,
      tassel: 'ottoman',
      velvet: 'obsidian',
    },
  },
  {
    id: 'tamra-antique',
    name: 'التمرة المعتّقة',
    origin: 'طراز تراثي',
    description: 'حبات بيضوية دافئة بالذهب المعتّق وشرابة حريرية مذهّبة تنساب برقة.',
    config: {
      shape: 'oval',
      finish: 'antique',
      size: 'medium',
      beadCount: 33,
      tassel: 'silk',
      velvet: 'obsidian',
    },
  },
  {
    id: 'filigree-royal',
    name: 'المخرّمة الملكية',
    origin: 'حرفية دمشقية',
    description: '٩٩ حبة ماسية منقوشة بالفيليغري الهندسي يتوّجها هلال ذهبي ناعم.',
    config: {
      shape: 'faceted',
      finish: 'filigree',
      size: 'medium',
      beadCount: 99,
      tassel: 'crescent',
      velvet: 'emerald',
    },
  },
  {
    id: 'rose-teardrop',
    name: 'دمعة الذهب الوردي',
    origin: 'لمسة معاصرة',
    description: 'خرز كمثري رشيق من الذهب الوردي ١٨ قيراط يضيء بهدوء على المخمل الداكن.',
    config: {
      shape: 'teardrop',
      finish: 'rose',
      size: 'medium',
      beadCount: 45,
      tassel: 'silk',
      velvet: 'obsidian',
    },
  },
  {
    id: 'matte-barrel',
    name: 'البرميل المطفي',
    origin: 'أناقة هادئة',
    description: 'تصميم أسطواني مشطوف الحواف بلمسة ساتان مطفية مريحة لليد والأنظار.',
    config: {
      shape: 'barrel',
      finish: 'matte',
      size: 'royal',
      beadCount: 33,
      tassel: 'minimal',
      velvet: 'ivory',
    },
  },
  {
    id: 'pocket-champagne',
    name: 'سبحة الجيب الشامبانيا',
    origin: 'مرافقة يومية',
    description: '١١ خرزة مُحزّزة صغيرة من الذهب الفاتح للاستخدام السريع والسفر.',
    config: {
      shape: 'ribbed',
      finish: 'white',
      size: 'small',
      beadCount: 11,
      tassel: 'crescent',
      velvet: 'emerald',
    },
  },
];

export const DEFAULT_ADHKAR: DhikrItem[] = [
  {
    id: 'subhanallah',
    text: 'سُبْحَانَ اللَّهِ',
    target: 33,
    meaning: 'تنزيه الله تعالى عن كل نقص',
  },
  {
    id: 'alhamdulillah',
    text: 'الْحَمْدُ لِلَّهِ',
    target: 33,
    meaning: 'الشكر والثناء لله على نعمه',
  },
  {
    id: 'allahuakbar',
    text: 'اللَّهُ أَكْبَرُ',
    target: 33,
    meaning: 'تعظيم الله فوق كل شيء',
  },
  {
    id: 'astaghfirullah',
    text: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ',
    target: 100,
    meaning: 'طلب المغفرة والصفح من الله',
  },
  {
    id: 'salawat',
    text: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ',
    target: 100,
    meaning: 'الصلاة والسلام على النبي الكريم',
  },
  {
    id: 'hawqala',
    text: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    target: 33,
    meaning: 'الاستعانة والتوكل الكامل على الله',
  },
];

export function formatArabicNumber(value: number): string {
  return value.toLocaleString('ar-EG');
}

export function getShapeSpec(id: string): BeadShapeSpec {
  return BEAD_SHAPES.find((s) => s.id === id) ?? BEAD_SHAPES[0];
}

export function getFinishSpec(id: string): GoldFinishSpec {
  return GOLD_FINISHES.find((f) => f.id === id) ?? GOLD_FINISHES[0];
}

export function getSizeSpec(id: string): BeadSizeSpec {
  return BEAD_SIZES.find((s) => s.id === id) ?? BEAD_SIZES[1];
}

export function getTasselSpec(id: string): TasselStyleSpec {
  return TASSEL_STYLES.find((t) => t.id === id) ?? TASSEL_STYLES[0];
}

export function getVelvetSpec(id: string): VelvetThemeSpec {
  return VELVET_THEMES.find((v) => v.id === id) ?? VELVET_THEMES[0];
}
