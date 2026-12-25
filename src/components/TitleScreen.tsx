import React, { useState } from 'react';
import {
  Play,
  RotateCcw,
  FolderOpen,
  Settings,
  Award,
  Info,
  ArrowLeft,
} from 'lucide-react';
import { BACKGROUNDS } from '../assets/backgrounds';
import { EndingId, GameState } from '../types/game';
import { LogoGozar } from './LogoGozar';

interface TitleScreenProps {
  autoSave: GameState | null;
  unlockedEndings: EndingId[];
  replayCount: number;
  lastPlayerName: string;
  onStartNewGame: (playerName: string) => void;
  onContinueGame: () => void;
  onOpenLoad: () => void;
  onOpenSettings: () => void;
  onOpenEndings: () => void;
  onOpenCredits: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  autoSave,
  unlockedEndings,
  replayCount,
  lastPlayerName,
  onStartNewGame,
  onContinueGame,
  onOpenLoad,
  onOpenSettings,
  onOpenEndings,
  onOpenCredits,
}) => {
  const [askName, setAskName] = useState(false);
  const [nameInput, setNameInput] = useState(lastPlayerName || '');

  const isReplayed = replayCount > 0 || unlockedEndings.length > 0;
  const bg = isReplayed ? BACKGROUNDS.underpass_dusk : BACKGROUNDS.underpass;

  const handleConfirmStart = (e: React.FormEvent) => {
    e.preventDefault();
    onStartNewGame(nameInput.trim() || 'بازیکن');
  };

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden flex items-center justify-center bg-[#0b0a0e]">
      {/* Animated Cinematic Background */}
      <img
        src={bg.src}
        alt="زیرگذر دزفول"
        className="absolute inset-0 w-full h-full object-cover animate-slow-pan"
        style={{ filter: bg.filter }}
      />
      <div
        className={`absolute inset-0 ${
          isReplayed
            ? 'bg-gradient-to-t from-[#09080f] via-[#09080f]/60 to-[#09080f]/45'
            : 'bg-gradient-to-t from-[#120d0a] via-[#120d0a]/45 to-[#120d0a]/30'
        }`}
      />

      {/* Ambient Floating Dust Motes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {[12, 26, 44, 63, 78, 90].map((left, idx) => (
          <span
            key={idx}
            className="absolute w-1.5 h-1.5 rounded-full bg-amber-200/40 blur-[1px]"
            style={{
              left: `${left}%`,
              bottom: `${10 + idx * 11}%`,
              animation: `float-dust ${5 + idx * 0.9}s ease-in-out infinite`,
              animationDelay: `${idx * 0.8}s`,
            }}
          />
        ))}
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 w-full max-w-md px-5 py-8 flex flex-col items-center">
        <LogoGozar eerie={replayCount > 1} />

        {replayCount > 0 && (
          <div className="mt-3 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-slate-300/75">
            چرخه شماره {replayCount + 1}
          </div>
        )}

        {/* Menu Buttons */}
        <div className="w-full mt-8 flex flex-col gap-2.5">
          <button
            onClick={() => setAskName(true)}
            className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-[#1a1008] font-bold text-sm sm:text-base shadow-lg shadow-amber-950/40 flex items-center justify-center gap-2.5 transition transform hover:-translate-y-0.5 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>شروع بازی</span>
          </button>

          <button
            onClick={onContinueGame}
            disabled={!autoSave}
            className={`w-full py-3 px-5 rounded-xl border font-semibold text-sm flex items-center justify-between transition ${
              autoSave
                ? 'bg-black/55 hover:bg-black/70 border-amber-200/25 text-amber-50 backdrop-blur-md cursor-pointer'
                : 'bg-black/30 border-white/5 text-white/30 cursor-not-allowed'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <RotateCcw className="w-4 h-4 text-amber-300" />
              <span>ادامه بازی</span>
            </span>
            {autoSave && (
              <span className="text-[11px] text-amber-200/70">
                روز {autoSave.day}
              </span>
            )}
          </button>

          <button
            onClick={onOpenLoad}
            className="w-full py-3 px-5 rounded-xl bg-black/55 hover:bg-black/70 border border-white/15 text-white/90 font-semibold text-sm flex items-center justify-center gap-2.5 backdrop-blur-md transition cursor-pointer"
          >
            <FolderOpen className="w-4 h-4 text-amber-200/80" />
            <span>بارگذاری ذخیره</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={onOpenSettings}
              className="py-2.5 px-4 rounded-xl bg-black/50 hover:bg-black/65 border border-white/10 text-white/85 text-xs sm:text-sm font-medium flex items-center justify-center gap-2 backdrop-blur-md transition cursor-pointer"
            >
              <Settings className="w-4 h-4 text-amber-200/75" />
              <span>تنظیمات</span>
            </button>

            <button
              onClick={onOpenEndings}
              className="py-2.5 px-4 rounded-xl bg-black/50 hover:bg-black/65 border border-white/10 text-white/85 text-xs sm:text-sm font-medium flex items-center justify-center gap-2 backdrop-blur-md transition cursor-pointer"
            >
              <Award className="w-4 h-4 text-amber-200/75" />
              <span>پایان‌ها ({unlockedEndings.length}/۴)</span>
            </button>
          </div>

          <button
            onClick={onOpenCredits}
            className="w-full py-2.5 px-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-white/65 hover:text-white/90 text-xs font-medium flex items-center justify-center gap-2 backdrop-blur-md transition cursor-pointer"
          >
            <Info className="w-3.5 h-3.5" />
            <span>راهنما و منابع</span>
          </button>
        </div>

        <p className="mt-6 text-[11px] text-white/45 text-center">
          دزفول — ۱۰ روز، انتخاب‌های معنادار و ۴ پایان متفاوت
        </p>
      </div>

      {/* Player Name Setup Overlay */}
      {askName && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
          onClick={() => setAskName(false)}
        >
          <form
            onSubmit={handleConfirmStart}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-amber-200/20 bg-[#15131b] p-6 shadow-2xl flex flex-col gap-4"
          >
            <div>
              <h2 className="text-lg font-bold text-amber-200 mb-1">
                دفترچه داستان
              </h2>
              <p className="text-xs text-white/65 leading-relaxed">
                اسم خودت رو بنویس تا روی پرونده ذخیره و تجربه داستانت ثبت بشه.
              </p>
            </div>

            <input
              type="text"
              autoFocus
              maxLength={24}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="مثلاً: علی، سارا، مریم..."
              className="w-full rounded-xl bg-black/40 border border-white/15 focus:border-amber-400 outline-none px-4 py-3 text-sm text-white placeholder:text-white/30"
            />

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="submit"
                className="flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#1a1008] font-bold text-sm flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <span>ورود به روز اول</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setAskName(false)}
                className="py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 text-sm transition cursor-pointer"
              >
                لغو
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
