import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  FastForward,
  FolderOpen,
  Home,
  Save,
  Settings,
  ChevronLeft,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import { BACKGROUNDS, BackgroundId } from '../assets/backgrounds';
import {
  ALL_NODES,
  DAY_TITLES,
  NEXT_SEQUENTIAL_MAP,
  NODE_MAP,
  interpolateText,
} from '../data/storyIndex';
import { ENDINGS_META, resolveEnding } from '../data/endings';
import {
  ActiveCharacter,
  ChoiceOption,
  DialogueNode,
  EndingId,
  GameSettings,
  GameState,
} from '../types/game';
import { soundEngine } from '../audio/soundEngine';
import { CharacterSprite } from './CharacterSprite';

interface VisualNovelStageProps {
  gameState: GameState;
  settings: GameSettings;
  seenNodeIds: string[];
  onUpdateState: (updater: (prev: GameState) => GameState) => void;
  onMarkNodeSeen: (nodeId: string) => void;
  onUnlockEnding: (ending: EndingId, incrementReplay?: boolean) => void;
  onRestartLoop: (mode: 'B' | 'D') => void;
  onReturnToMenu: () => void;
  onOpenHistory: () => void;
  onOpenSave: () => void;
  onOpenLoad: () => void;
  onOpenSettings: () => void;
}

const SPEAKER_COLORS: Record<string, string> = {
  bahar: 'text-teal-200 border-teal-400/35 bg-teal-950/70',
  erfan: 'text-amber-200 border-amber-400/35 bg-amber-950/70',
  azimi: 'text-sky-200 border-sky-400/35 bg-sky-950/70',
  andishmand: 'text-emerald-200 border-emerald-400/35 bg-emerald-950/70',
  shoushi: 'text-slate-200 border-slate-400/35 bg-slate-900/80',
  seyed: 'text-orange-200 border-orange-400/35 bg-orange-950/70',
  bahlouli: 'text-stone-200 border-stone-400/35 bg-stone-900/75',
  system: 'text-rose-300 border-rose-500/45 bg-rose-950/80',
  narrator: 'text-white/80 border-white/20 bg-black/70',
};

export const VisualNovelStage: React.FC<VisualNovelStageProps> = ({
  gameState,
  settings,
  seenNodeIds,
  onUpdateState,
  onMarkNodeSeen,
  onUnlockEnding,
  onRestartLoop,
  onReturnToMenu,
  onOpenHistory,
  onOpenSave,
  onOpenLoad,
  onOpenSettings,
}) => {
  const currentNode: DialogueNode =
    NODE_MAP[gameState.currentNodeId] || ALL_NODES[0];

  // Track persistent background & music across nodes that omit them
  const [activeBg, setActiveBg] = useState<BackgroundId>(
    currentNode.background || 'street_day'
  );
  const [activeLocation, setActiveLocation] = useState<string>(
    currentNode.locationLabel || 'دزفول'
  );
  const [bannerTitle, setBannerTitle] = useState<string | null>(
    currentNode.dayTitle || null
  );

  // Spoken Bahar intermediate beat (when player picks Bahar's reply)
  const [spokenBaharBeat, setSpokenBaharBeat] = useState<{
    text: string;
    nextNodeId: string;
    characters: ActiveCharacter[];
  } | null>(null);

  // Typing & Skip states
  const [displayedLen, setDisplayedLen] = useState(0);
  const [isTyping, setIsTyping] = useState(true);
  const [isSkipping, setIsSkipping] = useState(false);

  // Meta-horror transient overlays
  const [blackoutActive, setBlackoutActive] = useState(false);
  const [completedEnding, setCompletedEnding] = useState<EndingId | null>(null);
  const [pendingLoopMode, setPendingLoopMode] = useState<'B' | 'D' | null>(null);

  const typingTimerRef = useRef<number | null>(null);
  const autoTimerRef = useRef<number | null>(null);

  // Resolve active text considering replayCount (Ending D) and endingBActive (Ending B)
  const resolvedRawText = useMemo(() => {
    if (spokenBaharBeat) return spokenBaharBeat.text;
    if (gameState.endingBActive && currentNode.endingBText) {
      return currentNode.endingBText;
    }
    if (gameState.replayCount > 0 && currentNode.replayText) {
      return currentNode.replayText;
    }
    return currentNode.text;
  }, [
    spokenBaharBeat,
    gameState.endingBActive,
    gameState.replayCount,
    currentNode,
  ]);

  const fullText = useMemo(
    () =>
      interpolateText(
        resolvedRawText,
        gameState.playerName,
        gameState.replayCount
      ),
    [resolvedRawText, gameState.playerName, gameState.replayCount]
  );

  // Active characters
  const activeCharacters = useMemo(() => {
    if (spokenBaharBeat) return spokenBaharBeat.characters;
    if (gameState.endingBActive && currentNode.endingBCharacters) {
      return currentNode.endingBCharacters;
    }
    return currentNode.characters || [];
  }, [spokenBaharBeat, gameState.endingBActive, currentNode]);

  // Apply scene background, music, SFX, blackout, banner whenever currentNode changes
  useEffect(() => {
    if (spokenBaharBeat) return;

    if (currentNode.background) setActiveBg(currentNode.background);
    if (currentNode.locationLabel) setActiveLocation(currentNode.locationLabel);

    if (currentNode.music) {
      soundEngine.setMood(currentNode.music);
    }
    if (currentNode.musicDrop) {
      soundEngine.triggerMusicDrop(1650);
    }
    if (currentNode.sfx) {
      soundEngine.playSfx(currentNode.sfx);
    }
    if (currentNode.effect === 'blackout_flash') {
      setBlackoutActive(true);
      const t = window.setTimeout(() => setBlackoutActive(false), 520);
      return () => window.clearTimeout(t);
    }
  }, [currentNode, spokenBaharBeat]);

  // Day banner notification
  useEffect(() => {
    if (!currentNode.dayTitle) return;
    setBannerTitle(currentNode.dayTitle);
    const t = window.setTimeout(() => setBannerTitle(null), 2800);
    return () => window.clearTimeout(t);
  }, [currentNode.id, currentNode.dayTitle]);

  // Mark node seen & record in history once reached
  useEffect(() => {
    if (spokenBaharBeat) return;
    onMarkNodeSeen(currentNode.id);

    onUpdateState((prev) => {
      const alreadyLast =
        prev.history.length > 0 &&
        prev.history[prev.history.length - 1].id === `${currentNode.id}_${prev.visitedNodeIds.length}`;
      if (alreadyLast) return prev;

      const textForHistory = interpolateText(
        gameState.endingBActive && currentNode.endingBText
          ? currentNode.endingBText
          : gameState.replayCount > 0 && currentNode.replayText
          ? currentNode.replayText
          : currentNode.text,
        prev.playerName,
        prev.replayCount
      ).trim();

      if (!textForHistory) return prev;

      const lastEntry = prev.history[prev.history.length - 1];
      if (lastEntry && lastEntry.id.startsWith(`${currentNode.id}__`)) {
        return prev;
      }

      return {
        ...prev,
        history: [
          ...prev.history.slice(-140),
          {
            id: `${currentNode.id}__${Date.now()}`,
            day: currentNode.day,
            speaker: currentNode.blankSpeaker ? '؟' : currentNode.speaker ?? null,
            text: textForHistory,
          },
        ],
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentNode.id, spokenBaharBeat]);

  // Typewriter Effect
  useEffect(() => {
    if (typingTimerRef.current) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }

    if (currentNode.emptyBubble && !spokenBaharBeat) {
      setDisplayedLen(fullText.length);
      setIsTyping(false);
      return;
    }

    if (settings.textSpeed >= 5) {
      setDisplayedLen(fullText.length);
      setIsTyping(false);
      return;
    }

    setDisplayedLen(0);
    setIsTyping(true);

    const baseDelay =
      settings.textSpeed === 1
        ? 46
        : settings.textSpeed === 2
        ? 32
        : settings.textSpeed === 3
        ? 22
        : 12;

    const modeMultiplier =
      currentNode.typingMode === 'slow'
        ? 2.1
        : currentNode.typingMode === 'stutter'
        ? 1.7
        : 1;

    let idx = 0;
    const step = () => {
      idx += 1;
      setDisplayedLen(idx);
      if (idx % 3 === 0) {
        soundEngine.playTypeTick(currentNode.typingMode === 'erratic');
      }
      if (idx >= fullText.length) {
        setIsTyping(false);
        return;
      }
      const jitter =
        currentNode.typingMode === 'erratic'
          ? Math.random() * 58
          : currentNode.typingMode === 'stutter' && idx % 6 === 0
          ? 140
          : 0;
      typingTimerRef.current = window.setTimeout(
        step,
        baseDelay * modeMultiplier + jitter
      );
    };

    const startDelay = currentNode.delayMs || 35;
    typingTimerRef.current = window.setTimeout(step, startDelay);

    return () => {
      if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    };
  }, [
    fullText,
    settings.textSpeed,
    currentNode.id,
    currentNode.typingMode,
    currentNode.delayMs,
    currentNode.emptyBubble,
    spokenBaharBeat,
  ]);

  const hasChoices =
    !spokenBaharBeat &&
    ((currentNode.choices && currentNode.choices.length > 0) ||
      (currentNode.baharReplyChoices &&
        currentNode.baharReplyChoices.length > 0));

  const goToNode = useCallback(
    (targetId: string) => {
      const targetNode = NODE_MAP[targetId];
      if (!targetNode) return;
      onUpdateState((prev) => ({
        ...prev,
        currentNodeId: targetId,
        day: targetNode.day,
        visitedNodeIds: prev.visitedNodeIds.includes(targetId)
          ? prev.visitedNodeIds
          : [...prev.visitedNodeIds, targetId],
      }));
    },
    [onUpdateState]
  );

  const handleAdvance = useCallback(() => {
    soundEngine.unlock();
    if (completedEnding) return;

    // 1. Finish typing first if still typing
    if (isTyping) {
      if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
      setDisplayedLen(fullText.length);
      setIsTyping(false);
      return;
    }

    // 2. If we were showing Bahar's intermediate spoken reply, advance to target node
    if (spokenBaharBeat) {
      const next = spokenBaharBeat.nextNodeId;
      setSpokenBaharBeat(null);
      goToNode(next);
      return;
    }

    // 3. Stop if choices are waiting
    if (hasChoices) {
      setIsSkipping(false);
      return;
    }

    soundEngine.playSfx('click');

    // 4. Ending evaluator node on Day 10
    if (currentNode.evaluateEnding) {
      const resolved = resolveEnding(gameState.acceptance, gameState.attachment);
      goToNode(`end_${resolved}_01`);
      return;
    }

    // 5. Trigger Ending screen or loop
    if (currentNode.triggerEnding) {
      const endId = currentNode.triggerEnding;
      onUnlockEnding(endId, Boolean(currentNode.restartLoop));
      if (currentNode.restartLoop) {
        setPendingLoopMode(currentNode.restartLoop);
      }
      setCompletedEnding(endId);
      setIsSkipping(false);
      return;
    }

    // 6. Standard advance
    const nextId = currentNode.nextId || NEXT_SEQUENTIAL_MAP[currentNode.id];
    if (nextId) {
      goToNode(nextId);
    }
  }, [
    completedEnding,
    isTyping,
    fullText.length,
    spokenBaharBeat,
    hasChoices,
    currentNode,
    gameState.acceptance,
    gameState.attachment,
    goToNode,
    onUnlockEnding,
  ]);

  // Keyboard support (Space / Enter / ArrowLeft in RTL)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowLeft') {
        e.preventDefault();
        handleAdvance();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleAdvance]);

  // Auto-advance & Skip Seen Dialogue handler
  useEffect(() => {
    if (autoTimerRef.current) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }

    if (completedEnding || hasChoices) {
      if (isSkipping && hasChoices) setIsSkipping(false);
      return;
    }

    if (isSkipping) {
      const canSkipCurrent =
        spokenBaharBeat !== null || seenNodeIds.includes(currentNode.id);
      if (!canSkipCurrent) {
        setIsSkipping(false);
        return;
      }
      autoTimerRef.current = window.setTimeout(() => {
        if (isTyping) {
          setDisplayedLen(fullText.length);
          setIsTyping(false);
        } else {
          handleAdvance();
        }
      }, 90);
      return () => {
        if (autoTimerRef.current) window.clearTimeout(autoTimerRef.current);
      };
    }

    if (settings.autoAdvance && !isTyping) {
      autoTimerRef.current = window.setTimeout(() => {
        handleAdvance();
      }, 1700);
      return () => {
        if (autoTimerRef.current) window.clearTimeout(autoTimerRef.current);
      };
    }
  }, [
    isSkipping,
    settings.autoAdvance,
    isTyping,
    hasChoices,
    completedEnding,
    currentNode.id,
    seenNodeIds,
    spokenBaharBeat,
    fullText.length,
    handleAdvance,
  ]);

  const handleSelectChoice = (choice: ChoiceOption, isBaharReply: boolean) => {
    soundEngine.unlock();
    soundEngine.playSfx(isBaharReply ? 'chime' : 'choice');
    setIsSkipping(false);

    const interpolatedChoiceText = interpolateText(
      choice.baharSpokenText || choice.text,
      gameState.playerName,
      gameState.replayCount
    );

    onUpdateState((prev) => {
      const nextAcceptance = Math.max(
        0,
        Math.min(100, prev.acceptance + (choice.acceptanceDelta || 0))
      );
      const nextAttachment = Math.max(
        0,
        Math.min(100, prev.attachment + (choice.attachmentDelta || 0))
      );
      const nextFlags = choice.setFlag
        ? { ...prev.flags, [choice.setFlag]: true }
        : prev.flags;

      return {
        ...prev,
        acceptance: nextAcceptance,
        attachment: nextAttachment,
        flags: nextFlags,
        baharChosenReplies: isBaharReply
          ? [...prev.baharChosenReplies, interpolatedChoiceText]
          : prev.baharChosenReplies,
        history: [
          ...prev.history.slice(-140),
          {
            id: `choice_${choice.id}_${Date.now()}`,
            day: currentNode.day,
            speaker: isBaharReply ? 'بهار' : 'عرفان',
            text: interpolatedChoiceText,
            isChoice: !isBaharReply,
            isBaharReply,
          },
        ],
      };
    });

    const targetId =
      choice.nextNodeId ||
      currentNode.nextId ||
      NEXT_SEQUENTIAL_MAP[currentNode.id];

    if (!targetId) return;

    // For Bahar replies, if the next node isn't already Bahar speaking it (like d1_18),
    // display Bahar speaking her selected reply for one clear emotional beat!
    const targetNode = NODE_MAP[targetId];
    if (
      isBaharReply &&
      choice.baharSpokenText &&
      targetNode?.speaker !== 'بهار'
    ) {
      setSpokenBaharBeat({
        text: choice.baharSpokenText,
        nextNodeId: targetId,
        characters: [
          {
            id: 'bahar',
            expression: choice.baharExpression || 'happy',
            position: 'center',
            opacity: currentNode.day >= 9 ? 0.55 : 1,
            glitch: currentNode.day >= 9,
          },
        ],
      });
      return;
    }

    goToNode(targetId);
  };

  const bgMeta = BACKGROUNDS[activeBg] || BACKGROUNDS.street_day;
  const visibleText = fullText.slice(0, displayedLen);

  const activeSpeaker = spokenBaharBeat
    ? 'بهار'
    : currentNode.blankSpeaker
    ? ''
    : currentNode.speaker;

  const activeSpeakerKey = spokenBaharBeat
    ? 'bahar'
    : currentNode.speakerId || 'narrator';

  const isHandwritten = currentNode.fontMode === 'handwritten' && !spokenBaharBeat;

  const stageTransformClass =
    currentNode.effect === 'ui_shake'
      ? 'animate-ui-shake'
      : currentNode.effect === 'tilt_left'
      ? '-rotate-[1.35deg] scale-[1.02]'
      : currentNode.effect === 'tilt_right'
      ? 'rotate-[1.35deg] scale-[1.02]'
      : '';

  return (
    <div
      className={`relative w-full h-[100dvh] overflow-hidden bg-black transition-transform duration-500 ${stageTransformClass}`}
    >
      {/* Background Image */}
      <img
        src={bgMeta.src}
        alt={bgMeta.label}
        className="absolute inset-0 w-full h-full object-cover transition-all duration-700 animate-slow-pan"
        style={{
          filter:
            currentNode.effect === 'color_shift'
              ? 'saturate(0.38) contrast(1.18) brightness(0.75)'
              : bgMeta.filter,
        }}
      />

      {/* Mood Overlay & Vignette */}
      {bgMeta.overlayClass && (
        <div className={`absolute inset-0 pointer-events-none ${bgMeta.overlayClass}`} />
      )}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at center, transparent 42%, rgba(0,0,0,${
            bgMeta.vignetteOpacity ?? 0.35
          }) 100%)`,
        }}
      />

      {/* Mirror Crack SVG Overlay (Day 10) */}
      {(currentNode.effect === 'mirror_cracks' ||
        currentNode.effect === 'player_silhouette') && (
        <svg
          viewBox="0 0 1000 600"
          className="pointer-events-none absolute inset-0 w-full h-full z-20 opacity-75"
          preserveAspectRatio="none"
        >
          <g stroke="rgba(226,232,240,0.65)" strokeWidth="1.4" fill="none">
            <path d="M 520 260 L 410 110 L 340 20" />
            <path d="M 520 260 L 660 150 L 790 60" />
            <path d="M 520 260 L 720 340 L 910 420" />
            <path d="M 520 260 L 450 430 L 370 570" />
            <path d="M 520 260 L 290 290 L 110 340" />
            <path d="M 410 110 L 480 65" />
            <path d="M 660 150 L 635 230" />
          </g>
        </svg>
      )}

      {/* Character Sprites Layer */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        {activeCharacters.map((char, idx) => (
          <CharacterSprite
            key={`${char.id}-${char.position}-${idx}`}
            character={char}
            isSpeaking={
              !activeSpeaker ||
              char.id === activeSpeakerKey ||
              char.id === 'player_silhouette'
            }
            dimInactive={activeCharacters.length > 1}
          />
        ))}
      </div>

      {/* Top HUD Bar */}
      <header className="relative z-30 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-6 pt-3 sm:pt-4">
        {/* Location & Day Pill */}
        <div className="flex items-center gap-2 rounded-full bg-black/55 backdrop-blur-md border border-white/15 px-3.5 py-1.5 text-xs">
          <span className="font-bold text-amber-300">
            {DAY_TITLES[currentNode.day] || `روز ${currentNode.day}`}
          </span>
          <span className="text-white/30">•</span>
          <span className="text-white/80 truncate max-w-[160px] sm:max-w-xs">
            {activeLocation}
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 bg-black/55 backdrop-blur-md border border-white/15 rounded-full px-2 py-1">
          <button
            onClick={onOpenHistory}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs text-white/80 hover:text-white hover:bg-white/10 transition cursor-pointer"
            title="تاریخچه دیالوگ‌ها"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden md:inline">تاریخچه</span>
          </button>

          <button
            onClick={() => setIsSkipping((s) => !s)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs transition cursor-pointer ${
              isSkipping
                ? 'bg-amber-500 text-black font-bold'
                : 'text-white/80 hover:text-white hover:bg-white/10'
            }`}
            title="رد کردن دیالوگ‌های قبلاً دیده‌شده"
          >
            <FastForward className="w-3.5 h-3.5" />
            <span className="hidden md:inline">رد کردن</span>
          </button>

          <button
            onClick={onOpenSave}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs text-white/80 hover:text-white hover:bg-white/10 transition cursor-pointer"
            title="ذخیره"
          >
            <Save className="w-3.5 h-3.5" />
            <span className="hidden md:inline">ذخیره</span>
          </button>

          <button
            onClick={onOpenLoad}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs text-white/80 hover:text-white hover:bg-white/10 transition cursor-pointer"
            title="بارگذاری"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span className="hidden md:inline">بارگذاری</span>
          </button>

          <button
            onClick={onOpenSettings}
            className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition cursor-pointer"
            title="تنظیمات"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onReturnToMenu}
            className="p-1.5 rounded-full text-rose-200/80 hover:text-rose-100 hover:bg-rose-500/20 transition cursor-pointer"
            title="منوی اصلی"
          >
            <Home className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Day Chapter Floating Banner */}
      {bannerTitle && (
        <div className="pointer-events-none absolute top-16 sm:top-20 left-1/2 -translate-x-1/2 z-30 animate-sprite-enter">
          <div className="px-6 py-2 rounded-full bg-black/70 backdrop-blur-md border border-amber-300/30 text-amber-200 font-bold text-sm sm:text-base shadow-xl">
            {bannerTitle}
          </div>
        </div>
      )}

      {/* Fake Memory Error Banner (Day 9) */}
      {currentNode.effect === 'fake_error' && currentNode.fakeErrorText && (
        <div className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 z-40 w-[90%] max-w-md">
          <div className="rounded-xl border border-rose-500/60 bg-[#1a090d]/95 px-5 py-4 shadow-[0_0_40px_rgba(225,29,72,0.45)] flex items-center gap-3 animate-glitch-skew">
            <AlertTriangle className="w-6 h-6 text-rose-400 shrink-0" />
            <div className="flex flex-col">
              <span className="text-[10px] text-rose-300/80 uppercase tracking-widest font-mono-code">
                Runtime Memory Exception
              </span>
              <span className="font-mono-code text-xs sm:text-sm text-rose-200 font-semibold mt-0.5">
                {currentNode.fakeErrorText}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Choice Stack Overlay */}
      {hasChoices && !isTyping && (
        <div className="absolute inset-x-0 bottom-[210px] sm:bottom-[230px] z-30 flex flex-col items-center px-4">
          <div className="w-full max-w-2xl flex flex-col gap-2">
            {currentNode.choicePrompt && (
              <div className="self-center px-4 py-1 rounded-full bg-black/75 border border-white/15 text-xs font-bold text-amber-200 mb-1 shadow">
                {currentNode.choicePrompt}
              </div>
            )}

            {currentNode.baharReplyChoices?.map((choice) => (
              <button
                key={choice.id}
                onClick={() => handleSelectChoice(choice, true)}
                className="w-full text-right px-4 sm:px-5 py-3 rounded-xl bg-[#0d1f23]/90 hover:bg-[#133036] border border-teal-400/35 hover:border-teal-300 text-teal-50 text-xs sm:text-sm leading-relaxed shadow-lg backdrop-blur-md transition transform hover:-translate-y-0.5 cursor-pointer"
              >
                {interpolateText(
                  choice.text,
                  gameState.playerName,
                  gameState.replayCount
                )}
              </button>
            ))}

            {currentNode.choices?.map((choice) => (
              <button
                key={choice.id}
                onClick={() => handleSelectChoice(choice, false)}
                className="w-full text-right px-4 sm:px-5 py-3 rounded-xl bg-[#18141f]/90 hover:bg-[#261f32] border border-amber-300/35 hover:border-amber-200 text-amber-50 text-xs sm:text-sm leading-relaxed shadow-lg backdrop-blur-md transition transform hover:-translate-y-0.5 cursor-pointer"
              >
                {interpolateText(
                  choice.text,
                  gameState.playerName,
                  gameState.replayCount
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Clickable Stage Surface to Advance */}
      {!hasChoices && !completedEnding && (
        <div
          onClick={handleAdvance}
          className="absolute inset-0 z-20 cursor-pointer"
          aria-label="ادامه دیالوگ"
        />
      )}

      {/* Minimalist Translucent Dialogue Box */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 p-3 sm:p-6 flex justify-center">
        <div
          onClick={!hasChoices && !completedEnding ? handleAdvance : undefined}
          className={`pointer-events-auto relative w-full max-w-4xl rounded-2xl border backdrop-blur-xl px-5 sm:px-7 py-4 sm:py-5 shadow-[0_12px_45px_rgba(0,0,0,0.65)] transition-all ${
            currentNode.effect === 'glitch_box'
              ? 'border-rose-400/40 bg-[#140c14]/90 animate-glitch-skew'
              : currentNode.day >= 9
              ? 'border-slate-400/25 bg-[#0c0d12]/88'
              : 'border-amber-200/20 bg-[#110f16]/82'
          } ${!hasChoices ? 'cursor-pointer' : ''}`}
        >
          {/* Speaker Nameplate */}
          {(activeSpeaker || currentNode.blankSpeaker) && (
            <div
              className={`absolute -top-4 right-5 px-4 py-1 rounded-xl border text-xs sm:text-sm font-bold shadow-md ${
                SPEAKER_COLORS[activeSpeakerKey] || SPEAKER_COLORS.narrator
              }`}
            >
              {currentNode.blankSpeaker ? '\u00A0\u00A0\u00A0\u00A0\u00A0' : activeSpeaker}
            </div>
          )}

          {/* Dialogue Text */}
          <div
            className={`min-h-[76px] sm:min-h-[88px] text-sm sm:text-base md:text-[17px] leading-[1.9] text-[#f5efe6] ${
              isHandwritten ? 'font-handwritten text-amber-100/95' : ''
            } ${!activeSpeaker && !currentNode.blankSpeaker ? 'text-white/90' : ''}`}
          >
            {currentNode.emptyBubble && !spokenBaharBeat ? (
              <span className="text-white/20 text-xs">...</span>
            ) : (
              visibleText
            )}
          </div>

          {/* Bottom Advance Indicator */}
          <div className="flex items-center justify-between mt-2 text-[11px] text-white/40">
            <span>
              {hasChoices
                ? 'یکی از گزینه‌ها را انتخاب کنید'
                : isTyping
                ? 'برای نمایش کامل متن کلیک کنید'
                : 'برای ادامه کلیک کنید'}
            </span>
            {!hasChoices && !isTyping && (
              <span className="inline-flex items-center gap-1 text-amber-300/80 animate-pulse">
                <span>ادامه</span>
                <ChevronLeft className="w-3.5 h-3.5" />
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Brief Blackout Flash */}
      {blackoutActive && (
        <div className="fixed inset-0 z-50 bg-black pointer-events-none" />
      )}

      {/* Ending Completion Overlay */}
      {completedEnding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
          <div className="w-full max-w-md rounded-2xl border border-amber-300/25 bg-[#121118] p-6 sm:p-7 text-center shadow-2xl flex flex-col items-center gap-4">
            <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-300/30 text-amber-200 text-xs font-bold">
              {pendingLoopMode ? 'تغییر چرخه' : 'پایان داستان'}
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              {ENDINGS_META[completedEnding].title}
            </h2>
            <p className="text-sm text-white/75 leading-relaxed">
              {ENDINGS_META[completedEnding].description}
            </p>

            <div className="w-full rounded-xl bg-white/[0.04] border border-white/10 p-3 text-xs text-white/60 flex justify-around">
              <span>پذیرش حقیقت: {gameState.acceptance}٪</span>
              <span>وابستگی: {gameState.attachment}٪</span>
            </div>

            <div className="w-full flex flex-col gap-2.5 mt-2">
              {pendingLoopMode && (
                <button
                  onClick={() => {
                    const mode = pendingLoopMode;
                    setCompletedEnding(null);
                    setPendingLoopMode(null);
                    onRestartLoop(mode);
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>
                    {pendingLoopMode === 'B'
                      ? 'ورود به روز اول (بهار کنارته)'
                      : 'ورود به چرخه جدید'}
                  </span>
                </button>
              )}

              <button
                onClick={onReturnToMenu}
                className="w-full py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>بازگشت به منوی اصلی</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
