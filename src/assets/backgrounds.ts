import bgUnderpass from './images/bg-underpass.jpg';
import bgSchool from './images/bg-school.jpg';
import bgHallway from './images/bg-hallway.jpg';
import bgStore from './images/bg-store.jpg';
import bgRoom from './images/bg-room.jpg';
import bgPark from './images/bg-park.jpg';
import bgBaharHouse from './images/bg-bahar-house.jpg';
import bgShowroom from './images/bg-showroom.jpg';
import cgMirrorTruth from './images/cg-mirror-truth.jpg';
import cgEndingRealGirl from './images/cg-ending-real-girl.jpg';

export type BackgroundId =
  | 'underpass'
  | 'underpass_dusk'
  | 'underpass_night'
  | 'street_day'
  | 'school_yard'
  | 'school_hallway'
  | 'store_day'
  | 'store_evening'
  | 'room_night'
  | 'room_day'
  | 'park_sunset'
  | 'park_dusk'
  | 'bahar_house'
  | 'bahar_house_empty'
  | 'bahar_house_ruined'
  | 'showroom'
  | 'dark_void'
  | 'cg_mirror_truth'
  | 'cg_ending_real_girl';

export interface BackgroundMeta {
  src: string;
  label: string;
  filter?: string;
  overlayClass?: string;
  vignetteOpacity?: number;
}

export const BACKGROUNDS: Record<BackgroundId, BackgroundMeta> = {
  underpass: {
    src: bgUnderpass,
    label: 'زیرگذر دزفول',
    filter: 'brightness(1.0) saturate(1.05)',
    overlayClass: 'bg-amber-900/5',
    vignetteOpacity: 0.25,
  },
  underpass_dusk: {
    src: bgUnderpass,
    label: 'زیرگذر دزفول — غروب',
    filter: 'brightness(0.88) saturate(1.15) contrast(1.04)',
    overlayClass: 'bg-orange-950/20',
    vignetteOpacity: 0.35,
  },
  underpass_night: {
    src: bgUnderpass,
    label: 'زیرگذر دزفول — شب',
    filter: 'brightness(0.45) saturate(0.65) hue-rotate(190deg) contrast(1.1)',
    overlayClass: 'bg-slate-950/55',
    vignetteOpacity: 0.65,
  },
  street_day: {
    src: bgBaharHouse,
    label: 'خیابان‌های دزفول',
    filter: 'brightness(1.03) saturate(1.06)',
    overlayClass: 'bg-amber-500/5',
    vignetteOpacity: 0.2,
  },
  school_yard: {
    src: bgSchool,
    label: 'حیاط دبیرستان شریعتی',
    filter: 'brightness(1.02) saturate(1.05)',
    overlayClass: 'bg-sky-900/5',
    vignetteOpacity: 0.2,
  },
  school_hallway: {
    src: bgHallway,
    label: 'راهروی دبیرستان شریعتی',
    filter: 'brightness(0.98) saturate(1.02)',
    overlayClass: 'bg-amber-950/10',
    vignetteOpacity: 0.28,
  },
  store_day: {
    src: bgStore,
    label: 'فروشگاه پوشاک هدیه',
    filter: 'brightness(1.02) saturate(1.04)',
    overlayClass: 'bg-amber-900/5',
    vignetteOpacity: 0.22,
  },
  store_evening: {
    src: bgStore,
    label: 'پوشاک هدیه — شب',
    filter: 'brightness(0.82) saturate(0.95) contrast(1.06)',
    overlayClass: 'bg-stone-950/35',
    vignetteOpacity: 0.4,
  },
  room_night: {
    src: bgRoom,
    label: 'اتاق عرفان — شب',
    filter: 'brightness(0.95) saturate(1.0)',
    overlayClass: 'bg-slate-950/15',
    vignetteOpacity: 0.35,
  },
  room_day: {
    src: bgRoom,
    label: 'اتاق عرفان',
    filter: 'brightness(1.18) saturate(0.92) contrast(0.95)',
    overlayClass: 'bg-amber-100/10',
    vignetteOpacity: 0.2,
  },
  park_sunset: {
    src: bgPark,
    label: 'پارک ساحلی دزفول — غروب',
    filter: 'brightness(1.0) saturate(1.1)',
    overlayClass: 'bg-rose-900/10',
    vignetteOpacity: 0.25,
  },
  park_dusk: {
    src: bgPark,
    label: 'پارک ساحلی دزفول — گرگ‌ومیش',
    filter: 'brightness(0.7) saturate(0.8) contrast(1.08)',
    overlayClass: 'bg-indigo-950/40',
    vignetteOpacity: 0.5,
  },
  bahar_house: {
    src: bgBaharHouse,
    label: 'کوچه خانه بهار',
    filter: 'brightness(0.98) saturate(1.02)',
    overlayClass: 'bg-amber-900/10',
    vignetteOpacity: 0.28,
  },
  bahar_house_empty: {
    src: bgBaharHouse,
    label: 'کوچه خالی',
    filter: 'brightness(0.75) saturate(0.5) contrast(1.1)',
    overlayClass: 'bg-slate-950/40',
    vignetteOpacity: 0.55,
  },
  bahar_house_ruined: {
    src: bgBaharHouse,
    label: 'خانه متروکه',
    filter: 'brightness(0.42) saturate(0.22) contrast(1.35) sepia(0.25)',
    overlayClass: 'bg-black/55',
    vignetteOpacity: 0.8,
  },
  showroom: {
    src: bgShowroom,
    label: 'نمایشگاه خودرو و موتور',
    filter: 'brightness(0.98) saturate(1.08)',
    overlayClass: 'bg-emerald-950/15',
    vignetteOpacity: 0.3,
  },
  dark_void: {
    src: cgMirrorTruth,
    label: 'اتاق تاریک',
    filter: 'brightness(0.22) saturate(0.2) contrast(1.3)',
    overlayClass: 'bg-black/80',
    vignetteOpacity: 0.9,
  },
  cg_mirror_truth: {
    src: cgMirrorTruth,
    label: 'آینه ترک‌خورده',
    filter: 'brightness(0.95) saturate(0.85) contrast(1.08)',
    overlayClass: 'bg-slate-950/20',
    vignetteOpacity: 0.55,
  },
  cg_ending_real_girl: {
    src: cgEndingRealGirl,
    label: 'زیرگذر — حقیقت',
    filter: 'brightness(1.02) saturate(1.06)',
    overlayClass: 'bg-amber-900/5',
    vignetteOpacity: 0.25,
  },
};
