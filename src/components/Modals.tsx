import React from 'react';
import {
  X,
  Save,
  FolderOpen,
  Trash2,
  Volume2,
  VolumeX,
  BookOpen,
  Sparkles,
  Award,
  Lock,
} from 'lucide-react';
import { EndingId, GameSettings, HistoryEntry, SaveSlot } from '../types/game';
import { ENDINGS_META } from '../data/endings';
import { formatPersianDateTime } from '../utils/storage';

const ModalShell: React.FC<{
  title: string;
  icon?: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}> = ({ title, icon, onClose, children, maxWidth = 'max-w-2xl' }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-6"
    onClick={onClose}
  >
    <div
      className={`w-full ${maxWidth} max-h-[88dvh] flex flex-col rounded-2xl border border-amber-200/15 bg-[#121118]/95 text-[#f5efe6] shadow-2xl overflow-hidden`}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-white/[0.02]">
        <div className="flex items-center gap-2.5 text-amber-200 font-bold text-base sm:text-lg">
          {icon}
          <h2>{title}</h2>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition cursor-pointer"
          aria-label="بستن"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="p-4 sm:p-6 overflow-y-auto vn-scroll flex-1">{children}</div>
    </div>
  </div>
);

export const HistoryModal: React.FC<{
  history: HistoryEntry[];
  onClose: () => void;
}> = ({ history, onClose }) => (
  <ModalShell
    title="تاریخچه دیالوگ‌ها"
    icon={<BookOpen className="w-5 h-5" />}
    onClose={onClose}
  >
    {history.length === 0 ? (
      <p className="text-center text-white/50 py-10 text-sm">
        هنوز دیالوگی ثبت نشده است.
      </p>
    ) : (
      <div className="flex flex-col gap-3">
        {[...history].reverse().map((entry) => (
          <div
            key={entry.id}
            className={`rounded-xl px-4 py-3 border text-sm leading-relaxed ${
              entry.isBaharReply
                ? 'bg-teal-950/35 border-teal-400/25'
                : entry.isChoice
                ? 'bg-amber-950/30 border-amber-400/25'
                : 'bg-white/[0.03] border-white/10'
            }`}
          >
            <div className="flex items-center justify-between mb-1 text-xs">
              <span
                className={`font-bold ${
                  entry.isBaharReply
                    ? 'text-teal-300'
                    : entry.speaker
                    ? 'text-amber-300'
                    : 'text-white/50'
                }`}
              >
                {entry.isBaharReply
                  ? 'انتخاب صدای بهار'
                  : entry.isChoice
                  ? 'انتخاب شما'
                  : entry.speaker || 'روایت عرفان'}
              </span>
              <span className="text-white/40">روز {entry.day}</span>
            </div>
            <p className="text-white/90">{entry.text}</p>
          </div>
        ))}
      </div>
    )}
  </ModalShell>
);

export const SaveLoadModal: React.FC<{
  mode: 'save' | 'load';
  slots: SaveSlot[];
  onSave?: (slotId: string) => void;
  onLoad: (slot: SaveSlot) => void;
  onDelete: (slotId: string) => void;
  onClose: () => void;
}> = ({ mode, slots, onSave, onLoad, onDelete, onClose }) => {
  const slotIds = ['slot_1', 'slot_2', 'slot_3', 'slot_4', 'slot_5', 'slot_6'];

  return (
    <ModalShell
      title={mode === 'save' ? 'ذخیره بازی' : 'بارگذاری ذخیره'}
      icon={
        mode === 'save' ? (
          <Save className="w-5 h-5" />
        ) : (
          <FolderOpen className="w-5 h-5" />
        )
      }
      onClose={onClose}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {slotIds.map((slotId, index) => {
          const existing = slots.find((s) => s.slotId === slotId);
          return (
            <div
              key={slotId}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.03] p-4 hover:border-amber-300/35 transition"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-amber-300">
                    اسلات {index + 1}
                  </span>
                  {existing && (
                    <span className="text-[11px] text-white/45">
                      {formatPersianDateTime(existing.savedAt)}
                    </span>
                  )}
                </div>
                {existing ? (
                  <>
                    <div className="text-sm font-bold text-white mb-1">
                      {existing.dayTitle}
                    </div>
                    <div className="text-xs text-amber-100/65 mb-2">
                      {existing.locationLabel}
                    </div>
                    <p className="text-xs text-white/60 line-clamp-2 leading-relaxed">
                      {existing.previewText}
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-white/35 py-5 text-center">
                    اسلات خالی
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 mt-4 pt-3 border-t border-white/10">
                {mode === 'save' && onSave && (
                  <button
                    onClick={() => onSave(slotId)}
                    className="flex-1 py-1.5 px-3 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 text-amber-200 text-xs font-semibold transition cursor-pointer"
                  >
                    {existing ? 'ذخیره مجدد' : 'ذخیره اینجا'}
                  </button>
                )}
                {mode === 'load' && existing && (
                  <button
                    onClick={() => onLoad(existing)}
                    className="flex-1 py-1.5 px-3 rounded-lg bg-teal-500/20 hover:bg-teal-500/30 border border-teal-400/30 text-teal-200 text-xs font-semibold transition cursor-pointer"
                  >
                    بارگذاری
                  </button>
                )}
                {existing && (
                  <button
                    onClick={() => onDelete(slotId)}
                    className="p-1.5 rounded-lg text-rose-300/70 hover:text-rose-200 hover:bg-rose-500/15 transition cursor-pointer"
                    title="حذف ذخیره"
                    aria-label="حذف ذخیره"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
};

export const SettingsModal: React.FC<{
  settings: GameSettings;
  onChange: (next: GameSettings) => void;
  onClose: () => void;
}> = ({ settings, onChange, onClose }) => {
  const speedLabels: Record<number, string> = {
    1: 'خیلی آرام',
    2: 'آرام',
    3: 'معمولی',
    4: 'سریع',
    5: 'آنی',
  };

  return (
    <ModalShell
      title="تنظیمات بازی و صدا"
      icon={<Volume2 className="w-5 h-5" />}
      onClose={onClose}
      maxWidth="max-w-lg"
    >
      <div className="flex flex-col gap-5">
        {/* Mute Toggle */}
        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
          <div className="flex items-center gap-2.5">
            {settings.muted ? (
              <VolumeX className="w-5 h-5 text-rose-300" />
            ) : (
              <Volume2 className="w-5 h-5 text-amber-300" />
            )}
            <span className="text-sm font-semibold">وضعیت صدا</span>
          </div>
          <button
            onClick={() => onChange({ ...settings, muted: !settings.muted })}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              settings.muted
                ? 'bg-rose-500/20 text-rose-200 border border-rose-400/30'
                : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30'
            }`}
          >
            {settings.muted ? 'بی‌صدا (قطع)' : 'روشن'}
          </button>
        </div>

        {/* Sliders */}
        <div className="flex flex-col gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4">
          <label className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-white/80">صدای کل</span>
              <span className="text-amber-300">
                {Math.round(settings.masterVolume * 100)}٪
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.masterVolume}
              onChange={(e) =>
                onChange({ ...settings, masterVolume: parseFloat(e.target.value) })
              }
              className="accent-amber-400 cursor-pointer"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-white/80">موسیقی متن</span>
              <span className="text-amber-300">
                {Math.round(settings.musicVolume * 100)}٪
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.musicVolume}
              onChange={(e) =>
                onChange({ ...settings, musicVolume: parseFloat(e.target.value) })
              }
              className="accent-amber-400 cursor-pointer"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-white/80">افکت‌های صوتی</span>
              <span className="text-amber-300">
                {Math.round(settings.sfxVolume * 100)}٪
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.sfxVolume}
              onChange={(e) =>
                onChange({ ...settings, sfxVolume: parseFloat(e.target.value) })
              }
              className="accent-amber-400 cursor-pointer"
            />
          </label>
        </div>

        {/* Text Speed */}
        <div className="flex flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex justify-between text-xs">
            <span className="text-white/80">سرعت نمایش متن</span>
            <span className="text-amber-300 font-bold">
              {speedLabels[settings.textSpeed]}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            step={1}
            value={settings.textSpeed}
            onChange={(e) =>
              onChange({ ...settings, textSpeed: parseInt(e.target.value, 10) })
            }
            className="accent-amber-400 cursor-pointer"
          />
        </div>

        {/* Auto Advance */}
        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
          <div>
            <div className="text-sm font-semibold">پیشروی خودکار دیالوگ‌ها</div>
            <div className="text-xs text-white/50">
              پس از اتمام تایپ، با مکث کوتاه به خط بعدی برود
            </div>
          </div>
          <button
            onClick={() =>
              onChange({ ...settings, autoAdvance: !settings.autoAdvance })
            }
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              settings.autoAdvance
                ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                : 'bg-white/10 text-white/60 border border-white/10'
            }`}
          >
            {settings.autoAdvance ? 'فعال' : 'غیرفعال'}
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

export const EndingsGalleryModal: React.FC<{
  unlockedEndings: EndingId[];
  replayCount: number;
  onClose: () => void;
}> = ({ unlockedEndings, replayCount, onClose }) => {
  const ids: EndingId[] = ['A', 'B', 'C', 'D'];
  return (
    <ModalShell
      title="وضعیت پایان‌ها و چرخه‌ها"
      icon={<Award className="w-5 h-5" />}
      onClose={onClose}
    >
      <div className="mb-4 flex items-center justify-between rounded-xl bg-amber-500/10 border border-amber-300/20 px-4 py-3 text-xs sm:text-sm">
        <span>پایان‌های کشف‌شده: {unlockedEndings.length} از ۴</span>
        <span className="text-amber-300">تعداد تکرار چرخه (Replay): {replayCount}</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {ids.map((id) => {
          const unlocked = unlockedEndings.includes(id);
          const meta = ENDINGS_META[id];
          return (
            <div
              key={id}
              className={`rounded-xl border p-4 ${
                unlocked
                  ? 'border-amber-300/35 bg-amber-950/20'
                  : 'border-white/10 bg-white/[0.02] opacity-65'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-sm text-amber-200">
                  {unlocked ? meta.title : `پایان ${id} — قفل`}
                </span>
                {!unlocked && <Lock className="w-4 h-4 text-white/40" />}
              </div>
              <div className="text-xs text-white/55 mb-1">
                {unlocked ? meta.subtitle : 'برای کشف این پایان، مسیرهای متفاوتی را انتخاب کنید.'}
              </div>
              {unlocked && (
                <p className="text-xs text-white/80 leading-relaxed mt-2">
                  {meta.description}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
};

export const CreditsModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <ModalShell
    title="راهنما و منابع (Credits)"
    icon={<Sparkles className="w-5 h-5" />}
    onClose={onClose}
  >
    <div className="flex flex-col gap-4 text-sm leading-relaxed text-white/85">
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
        <h3 className="font-bold text-amber-200 mb-2">راهنمای تجربه «گذر»</h3>
        <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-white/75">
          <li>با کلیک/لمس صفحه یا کلیدهای Space و Enter دیالوگ‌ها را پیش ببرید.</li>
          <li>بازی دارای ذخیره خودکار، ۶ اسلات ذخیره دستی و تاریخچه کامل دیالوگ‌هاست.</li>
          <li>گزینه «رد کردن دیالوگ‌های دیده‌شده» فقط خطوطی را رد می‌کند که قبلاً خوانده‌اید.</li>
          <li>این نسخه کاملاً آفلاین است و بدون نیاز به اینترنت اجرا می‌شود.</li>
        </ul>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
        <h3 className="font-bold text-amber-200 mb-2">دارایی‌ها و مجوزها</h3>
        <ul className="space-y-2 text-xs sm:text-sm text-white/75">
          <li>
            <strong>فونت اصلی:</strong> Vazirmatn Variable — مجوز آزاد SIL Open Font License 1.1 (محلی از طریق @fontsource-variable/vazirmatn).
          </li>
          <li>
            <strong>فونت دست‌نویس متا:</strong> Playpen Sans Arabic — مجوز آزاد SIL Open Font License 1.1 (محلی از طریق @fontsource/playpen-sans-arabic).
          </li>
          <li>
            <strong>طراحی شخصیت‌ها:</strong> مجموعه اختصاصی اسپرایت‌های SVG چندحالته با پس‌زمینه شفاف و ثبات کامل طراحی.
          </li>
          <li>
            <strong>پس‌زمینه‌ها و صحنه‌های ویژه:</strong> تصویرسازی‌های اختصاصی متناسب با بافت دزفول (زیرگذر، دبیرستان شریعتی، پوشاک هدیه، پارک ساحلی، نمایشگاه و آینه).
          </li>
          <li>
            <strong>موسیقی و افکت‌های صوتی:</strong> موتور سنتز بلادرنگ Web Audio API (کاملاً اختصاصی و بدون وابستگی خارجی).
          </li>
          <li>
            <strong>آیکون‌های رابط کاربری:</strong> Lucide React (مجوز ISC).
          </li>
        </ul>
      </div>
    </div>
  </ModalShell>
);
