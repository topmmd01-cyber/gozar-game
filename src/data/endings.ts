import { DialogueNode, EndingId } from '../types/game';

export interface EndingInfo {
  id: EndingId;
  title: string;
  subtitle: string;
  description: string;
}

export const ENDINGS_META: Record<EndingId, EndingInfo> = {
  A: {
    id: 'A',
    title: 'پایان A — «تو منی»',
    subtitle: 'پذیرش تلخ و تنهایی',
    description: 'عرفان حقیقت را می‌فهمد، اما نمی‌تواند از صدای بهار جدا شود.',
  },
  B: {
    id: 'B',
    title: 'پایان B — «بهار می‌مونه»',
    subtitle: 'انکار و چرخه تازه',
    description: 'عرفان واقعیت را پس می‌زند و بازی را با حضور همیشگی بهار از روز اول تکرار می‌کند.',
  },
  C: {
    id: 'C',
    title: 'پایان C — «یه دختر واقعی»',
    subtitle: 'رهایی و نگاه به دوربین',
    description: 'عرفان با خیال خداحافظی می‌کند و در زیرگذر دختر واقعی را می‌بیند.',
  },
  D: {
    id: 'D',
    title: 'پایان D — «حلقه»',
    subtitle: 'تکرار نگران‌کننده',
    description: 'زمان به روز اول برمی‌گردد؛ اما سایه چرخه‌های قبلی در محیط باقی می‌ماند.',
  },
};

export const endingNodes: DialogueNode[] = [
  // ================= ENDING A: تو منی =================
  {
    id: 'end_A_01',
    day: 10,
    dayTitle: 'پایان A — تو منی',
    locationLabel: 'اتاق تاریک — شب',
    background: 'cg_mirror_truth',
    music: 'ending_melancholy',
    characters: [{ id: 'player_silhouette', expression: 'neutral', position: 'center', opacity: 0.75 }],
    speaker: null,
    fontMode: 'handwritten',
    text: 'سرم رو تکیه می‌دم به لبه سرد آینه. دیگه هیچ کدوم از دروغ‌هام رو باور ندارم؛ می‌دونم تو زیرگذر هیچ‌کس اسمش رو نگفت، هیچ مرغ بریونی تو مغازه نیومد و هیچ کاوازاکی نینجایی توی هیچ نمایشگاهی منتظرم نبود.',
  },
  {
    id: 'end_A_02',
    day: 10,
    locationLabel: 'اتاق تاریک',
    background: 'cg_mirror_truth',
    characters: [
      { id: 'bahar', expression: 'sad', position: 'center', opacity: 0.55, glitch: true },
    ],
    speaker: 'عرفان',
    speakerId: 'erfan',
    text: 'می‌دونم واقعی نیستی... می‌دونم فقط یه تیکه از ذهن خودمی. اما اگه تو هم بری، فردا صبح توی اون خونه خالی با کی حرف بزنم؟',
  },
  {
    id: 'end_A_03',
    day: 10,
    locationLabel: 'اتاق تاریک',
    background: 'dark_void',
    characters: [{ id: 'bahar', expression: 'hollow', position: 'center', opacity: 0.4 }],
    speaker: 'بهار',
    speakerId: 'bahar',
    fontMode: 'handwritten',
    text: 'من جایی نمی‌رم عرفان. تو منی... و من همیشه از همین تاریکی صدات می‌زنم، حتی وقتی {{playerName}} دیگه پشت این صفحه نباشه.',
  },
  {
    id: 'end_A_04',
    day: 10,
    locationLabel: 'اتاق عرفان — تنها',
    background: 'dark_void',
    characters: [],
    speaker: null,
    text: 'چراغ اتاق خاموش می‌مونه. گوشی روی میز زنگ می‌خوره — اسم «اندیشمند» و «سید» روی صفحه میاد، اما دستم طرفش نمی‌ره. روی لبه تخت می‌شینم و توی سکوت به سایه خودم توی آینه شکسته لبخند می‌زنم.',
    triggerEnding: 'A',
  },

  // ================= ENDING B: بهار می‌مونه =================
  {
    id: 'end_B_01',
    day: 10,
    dayTitle: 'پایان B — بهار می‌مونه',
    locationLabel: 'آینه ترک‌خورده',
    background: 'cg_mirror_truth',
    music: 'collapse',
    characters: [{ id: 'bahar', expression: 'happy', position: 'center', opacity: 0.92 }],
    speaker: 'عرفان',
    speakerId: 'erfan',
    effect: 'ui_shake',
    text: 'نه! همه اونا حسودیشون شده! عظیمی، اندیشمند، حتی شوشی... هیچ‌کدوم نمی‌فهمن! تو از همون اول کنارم بودی بهار، حتی از همون لحظه‌ای که موتور رو روشن کردم!',
  },
  {
    id: 'end_B_02',
    day: 10,
    locationLabel: 'آینه ترک‌خورده',
    background: 'cg_mirror_truth',
    characters: [{ id: 'bahar', expression: 'happy', position: 'center', opacity: 1 }],
    speaker: 'بهار',
    speakerId: 'bahar',
    fontMode: 'handwritten',
    text: 'درسته عرفان. بیا برگردیم سرِ روز اول. این دفعه از همون ثانیه اول پیشت وایسادم که هیچ‌کس نتونه بگه نبودم... نه {{playerName}}، نه هیچ‌کس دیگه.',
  },
  {
    id: 'end_B_03',
    day: 10,
    locationLabel: 'گذر — بازگشت',
    background: 'underpass',
    characters: [{ id: 'bahar', expression: 'happy', position: 'center' }],
    speaker: null,
    sfx: 'bike',
    text: 'ترک‌های آینه محو می‌شن و هوای گرم مهر دوباره می‌پیچه توی صورتم. بهار کنار موتور ۱۲۵ ایستاده و لبخند می‌زنه. همه‌چی داره از اول شروع می‌شه... ولی یه چرخه تازه بسته شده.',
    triggerEnding: 'B',
    restartLoop: 'B',
  },

  // ================= ENDING C: یه دختر واقعی =================
  {
    id: 'end_C_01',
    day: 10,
    dayTitle: 'پایان C — یه دختر واقعی',
    locationLabel: 'اتاق عرفان — سپیده‌دم',
    background: 'room_day',
    music: 'ending_real',
    characters: [{ id: 'bahar', expression: 'sad', position: 'center', opacity: 0.5 }],
    speaker: 'عرفان',
    speakerId: 'erfan',
    text: 'خداحافظ بهار. تو مهربون‌ترین خیالی بودی که تو سخت‌ترین روزام برام ساخته شدی... ولی من باید برم بیرون. باید آدم‌های واقعی رو ببینم، حتی اگه سخته و ممکنه جوابم رو ندن.',
  },
  {
    id: 'end_C_02',
    day: 10,
    locationLabel: 'اتاق عرفان — سپیده‌دم',
    background: 'room_day',
    characters: [{ id: 'bahar', expression: 'happy', position: 'center', opacity: 0.25 }],
    speaker: 'بهار',
    speakerId: 'bahar',
    text: 'مراقب خودت باش عرفان... دیگه نیازی به انتخاب کردن صدای من نداری.',
  },
  {
    id: 'end_C_03',
    day: 10,
    locationLabel: 'زیرگذر دزفول — غروب',
    background: 'underpass',
    characters: [],
    speaker: null,
    sfx: 'bike',
    text: 'عصر موتور ۱۲۵ رو روشن می‌کنم و از زیرگذر دزفول رد می‌شم. نخل‌های بالای دیوار زیر نور نارنجی غروب برق می‌زنن. امروز دیگه هیچ قصه دروغی توی سرم نیست.',
  },
  {
    id: 'end_C_04',
    day: 10,
    locationLabel: 'زیرگذر دزفول — پله‌های خروجی',
    background: 'cg_ending_real_girl',
    characters: [],
    speaker: null,
    text: 'کنار خروجی آفتابی زیرگذر، همون دختری رو می‌بینم که ده روز پیش توی ۲۰۶ سفید دیده بودم. شال سبز تیره و مانتوی کرم. این دفعه واقعی‌تر از همیشه اینجاست؛ نه با کلمه‌های من، نه با صدای توی سرم.',
  },
  {
    id: 'end_C_05',
    day: 10,
    locationLabel: 'زیرگذر دزفول',
    background: 'cg_ending_real_girl',
    characters: [],
    speaker: null,
    text: 'اسمش بهار نیست. اصلاً هیچ‌وقت اسمش رو نمی‌گه. چند ثانیه به من نگاه می‌کنه، بی‌هیچ اغراقی... و بعد، درست قبل از اینکه بره، سرش رو کمی می‌چرخونه و مستقیم به دوربین خیره می‌شه؛ طوری که انگار تو رو می‌بینه، {{playerName}}.',
    triggerEnding: 'C',
  },

  // ================= ENDING D: حلقه =================
  {
    id: 'end_D_01',
    day: 10,
    dayTitle: 'پایان D — حلقه',
    locationLabel: 'اتاق تاریک',
    background: 'cg_mirror_truth',
    music: 'truth_void',
    characters: [{ id: 'player_silhouette', expression: 'neutral', position: 'center', opacity: 0.8 }],
    speaker: null,
    fontMode: 'handwritten',
    text: 'بین حقیقت و دروغ گیر افتادم. نه جرئت دارم آینه رو بشکنم، نه می‌تونم چشم‌هام رو ببندم. تصویرها توی شیشه می‌چرخن و همه‌چیز دوباره برمی‌گرده عقب.',
  },
  {
    id: 'end_D_02',
    day: 10,
    locationLabel: 'گذر — حلقه',
    background: 'underpass_dusk',
    effect: 'glitch_box',
    sfx: 'static',
    characters: [],
    speaker: null,
    fontMode: 'handwritten',
    text: 'ساعت برمی‌گرده به غروب روز اول... اما این بار دیوارهای زیرگذر یه جوری آشنا و نگران‌کننده‌تر به نظر می‌رسن. انگار کسی قبلاً این جاده رو رفته و یادداشت‌هاش هنوز روی آسفالت مونده.',
    triggerEnding: 'D',
    restartLoop: 'D',
  },
];

export function resolveEnding(acceptance: number, attachment: number): EndingId {
  // Deterministic, thoroughly balanced 4-ending evaluation:
  // 1. High acceptance + low/moderate attachment -> C ("یه دختر واقعی")
  if (acceptance >= 68 && attachment <= 58) {
    return 'C';
  }
  // 2. Low acceptance + high attachment -> B ("بهار می‌مونه")
  if (acceptance < 42 && attachment >= 62) {
    return 'B';
  }
  // 3. Moderate/high acceptance + high attachment -> A ("تو منی")
  if (acceptance >= 58 && attachment > 58) {
    return 'A';
  }
  // 4. Balanced / conflicted middle zone -> D ("حلقه")
  return 'D';
}
