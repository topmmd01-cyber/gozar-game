import { BackgroundId } from '../assets/backgrounds';

export type CharacterId =
  | 'bahar'
  | 'azimi'
  | 'andishmand'
  | 'shoushi'
  | 'seyed'
  | 'bahlouli'
  | 'erfan'
  | 'player_silhouette'
  | 'real_girl';

export type Expression =
  | 'neutral'
  | 'happy'
  | 'shy'
  | 'sad'
  | 'surprised'
  | 'angry'
  | 'melancholy'
  | 'hollow';

export type SpritePosition = 'center' | 'left' | 'right';

export interface ActiveCharacter {
  id: CharacterId;
  expression: Expression;
  position: SpritePosition;
  opacity?: number;
  glitch?: boolean;
  scale?: number;
}

export type MusicMood =
  | 'warm_days'
  | 'school_breeze'
  | 'store_cozy'
  | 'romantic_evening'
  | 'subtle_drift'
  | 'tension'
  | 'collapse'
  | 'truth_void'
  | 'ending_melancholy'
  | 'ending_real'
  | 'silence';

export type SfxType =
  | 'bike'
  | 'chime'
  | 'static'
  | 'crack'
  | 'heartbeat'
  | 'error'
  | 'door'
  | 'drop';

export type MetaEffectType =
  | 'none'
  | 'blackout_flash'
  | 'ui_shake'
  | 'tilt_left'
  | 'tilt_right'
  | 'color_shift'
  | 'fake_error'
  | 'bahar_fade'
  | 'bahar_multi'
  | 'mirror_cracks'
  | 'player_silhouette'
  | 'glitch_box';

export type EndingId = 'A' | 'B' | 'C' | 'D';

export interface ChoiceOption {
  id: string;
  text: string;
  nextNodeId?: string;
  acceptanceDelta?: number;
  attachmentDelta?: number;
  setFlag?: string;
  /** For Bahar reply choices: optional echo text inserted into history/spoken by Bahar */
  baharSpokenText?: string;
  /** Optional expression Bahar takes after speaking this reply */
  baharExpression?: Expression;
}

export interface DialogueNode {
  id: string;
  day: number;
  dayTitle?: string;
  locationLabel?: string;
  background?: BackgroundId;
  characters?: ActiveCharacter[];
  /** Speaker display name. Use null or omit for narration (Erfan's POV). */
  speaker?: string | null;
  /** Optional speaker color key */
  speakerId?: CharacterId | 'narrator' | 'system';
  /** Main text. Supports {{playerName}} and {{replayCount}} */
  text: string;
  /** Optional alternative text when replayCount > 0 (Ending D loop changes) */
  replayText?: string;
  /** Optional alternative text when Ending B ("Bahar stays") mode is active */
  endingBText?: string;
  /** Optional characters override when Ending B mode is active */
  endingBCharacters?: ActiveCharacter[];
  /** Next node id. If omitted, advances sequentially to next node in array */
  nextId?: string;
  /** Standard player choice (Erfan's decision) */
  choices?: ChoiceOption[];
  /** Core mechanic: player chooses what Bahar replies to Erfan */
  baharReplyChoices?: ChoiceOption[];
  /** Prompt header for choice box */
  choicePrompt?: string;
  /** Music mood switch */
  music?: MusicMood;
  /** Sudden brief music cut */
  musicDrop?: boolean;
  /** One-shot SFX */
  sfx?: SfxType;
  /** Typing style */
  typingMode?: 'normal' | 'erratic' | 'slow' | 'stutter';
  /** Font style */
  fontMode?: 'normal' | 'handwritten';
  /** Blank speaker nameplate glitch */
  blankSpeaker?: boolean;
  /** Empty dialogue bubble glitch */
  emptyBubble?: boolean;
  /** Delay before text starts typing (ms) */
  delayMs?: number;
  /** Visual/meta horror effect */
  effect?: MetaEffectType;
  /** Fake error banner text */
  fakeErrorText?: string;
  /** Optional Ending trigger or dynamic ending evaluator */
  evaluateEnding?: boolean;
  triggerEnding?: EndingId;
  /** Optional jump back to Day 1 loop (for Ending B or D) */
  restartLoop?: 'B' | 'D';
}

export interface HistoryEntry {
  id: string;
  day: number;
  speaker: string | null;
  text: string;
  isChoice?: boolean;
  isBaharReply?: boolean;
}

export interface GameState {
  currentNodeId: string;
  day: number;
  playerName: string;
  acceptance: number; // starts at 50
  attachment: number; // starts at 50
  flags: Record<string, boolean>;
  visitedNodeIds: string[];
  history: HistoryEntry[];
  baharChosenReplies: string[];
  replayCount: number;
  endingBActive: boolean; // true after Ending B loops back to Day 1
  unlockedEndings: EndingId[];
  playTimeSeconds: number;
}

export interface SaveSlot {
  slotId: string;
  label: string;
  savedAt: string;
  day: number;
  dayTitle: string;
  locationLabel: string;
  previewText: string;
  state: GameState;
}

export interface GameSettings {
  textSpeed: number; // 1 (slow) to 5 (instant-ish)
  masterVolume: number; // 0..1
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  muted: boolean;
  autoAdvance: boolean;
}
