import React, { useEffect, useState } from 'react';
import { ActiveCharacter, CharacterId, Expression } from '../types/game';

interface Palette {
  skin: string;
  skinShadow: string;
  hair: string;
  hairHighlight: string;
  eye: string;
  outfitMain: string;
  outfitAccent: string;
  shirt: string;
  scarf?: string;
  scarfShadow?: string;
}

const PALETTES: Record<CharacterId, Palette> = {
  bahar: {
    skin: '#fde3d2',
    skinShadow: '#ebc1ab',
    hair: '#3a2219',
    hairHighlight: '#6b4436',
    eye: '#9c5a2d',
    outfitMain: '#d9c4b0',
    outfitAccent: '#b08f75',
    shirt: '#f8f2ec',
    scarf: '#215a63',
    scarfShadow: '#163f46',
  },
  real_girl: {
    skin: '#fde3d2',
    skinShadow: '#ebc1ab',
    hair: '#351f17',
    hairHighlight: '#5e3c2f',
    eye: '#7c4825',
    outfitMain: '#d6c1ae',
    outfitAccent: '#9e826b',
    shirt: '#f4eee8',
    scarf: '#1c4f57',
    scarfShadow: '#12363c',
  },
  azimi: {
    skin: '#f4cfb7',
    skinShadow: '#d9aa8e',
    hair: '#241b17',
    hairHighlight: '#4a3830',
    eye: '#4b3326',
    outfitMain: '#283655',
    outfitAccent: '#4d648d',
    shirt: '#e8ecf2',
  },
  andishmand: {
    skin: '#f6d6c1',
    skinShadow: '#dbb298',
    hair: '#1e1c21',
    hairHighlight: '#3f3b47',
    eye: '#33313b',
    outfitMain: '#3b4a3f',
    outfitAccent: '#2b362e',
    shirt: '#f2f4f0',
  },
  shoushi: {
    skin: '#eed1be',
    skinShadow: '#d1ac94',
    hair: '#151519',
    hairHighlight: '#2d2d36',
    eye: '#26262e',
    outfitMain: '#202229',
    outfitAccent: '#363945',
    shirt: '#697080',
  },
  seyed: {
    skin: '#eec8ae',
    skinShadow: '#cf9f80',
    hair: '#221c18',
    hairHighlight: '#473c35',
    eye: '#422c20',
    outfitMain: '#382a2e',
    outfitAccent: '#6b363e',
    shirt: '#b88b7d',
  },
  bahlouli: {
    skin: '#ecc5ab',
    skinShadow: '#cc9d7e',
    hair: '#5c5a5e',
    hairHighlight: '#8f8d94',
    eye: '#3b332d',
    outfitMain: '#5e4c3e',
    outfitAccent: '#42352b',
    shirt: '#e6dfd5',
  },
  erfan: {
    skin: '#f5d2bc',
    skinShadow: '#d7ad94',
    hair: '#241d1b',
    hairHighlight: '#4a3d39',
    eye: '#4d3627',
    outfitMain: '#2c303a',
    outfitAccent: '#4a5060',
    shirt: '#d6dce5',
  },
  player_silhouette: {
    skin: '#101218',
    skinShadow: '#08090c',
    hair: '#0b0c10',
    hairHighlight: '#1c1f29',
    eye: '#94a3b8',
    outfitMain: '#0c0d12',
    outfitAccent: '#1f2330',
    shirt: '#141720',
  },
};

function renderEyes(
  id: CharacterId,
  exp: Expression,
  pal: Palette,
  isBlinking: boolean
) {
  if (id === 'player_silhouette') {
    return (
      <g opacity="0.6">
        <ellipse cx="132" cy="144" rx="7" ry="4" fill="#cbd5e1" opacity="0.35" />
        <ellipse cx="168" cy="144" rx="7" ry="4" fill="#cbd5e1" opacity="0.35" />
      </g>
    );
  }

  const isFemale = id === 'bahar' || id === 'real_girl';
  const eyeY = 145;
  const leftX = 131;
  const rightX = 169;

  if (isBlinking && exp !== 'surprised' && exp !== 'hollow') {
    return (
      <g stroke="#241612" strokeWidth="2.6" strokeLinecap="round" fill="none">
        <path d={`M ${leftX - 10} ${eyeY + 1} Q ${leftX} ${eyeY + 4} ${leftX + 10} ${eyeY + 1}`} />
        <path d={`M ${rightX - 10} ${eyeY + 1} Q ${rightX} ${eyeY + 4} ${rightX + 10} ${eyeY + 1}`} />
      </g>
    );
  }

  if (exp === 'happy') {
    return (
      <g>
        <path
          d={`M ${leftX - 11} ${eyeY + 2} Q ${leftX} ${eyeY - 8} ${leftX + 11} ${eyeY + 2}`}
          stroke="#241612"
          strokeWidth={isFemale ? 3 : 2.6}
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={`M ${rightX - 11} ${eyeY + 2} Q ${rightX} ${eyeY - 8} ${rightX + 11} ${eyeY + 2}`}
          stroke="#241612"
          strokeWidth={isFemale ? 3 : 2.6}
          strokeLinecap="round"
          fill="none"
        />
      </g>
    );
  }

  const eyeHeight =
    exp === 'surprised'
      ? isFemale
        ? 11
        : 9.5
      : exp === 'melancholy'
      ? isFemale
        ? 7.5
        : 6.5
      : isFemale
      ? 9.5
      : 7.5;

  const irisRadius = exp === 'surprised' ? 5.2 : isFemale ? 6.8 : 5.6;
  const pupilRadius = exp === 'surprised' ? 2.4 : exp === 'hollow' ? 3.5 : 3.1;

  return (
    <g>
      {[leftX, rightX].map((cx, idx) => (
        <g key={idx}>
          {/* Sclera */}
          <ellipse
            cx={cx}
            cy={eyeY}
            rx={isFemale ? 11 : 10}
            ry={eyeHeight}
            fill={exp === 'hollow' ? '#c8ccd4' : '#ffffff'}
          />
          {/* Iris */}
          <circle
            cx={exp === 'shy' ? cx + 1.5 : cx}
            cy={eyeY + (exp === 'sad' ? 1 : 0)}
            r={irisRadius}
            fill={exp === 'hollow' ? '#1c1d24' : pal.eye}
          />
          {/* Pupil */}
          <circle
            cx={exp === 'shy' ? cx + 1.5 : cx}
            cy={eyeY + (exp === 'sad' ? 1 : 0)}
            r={pupilRadius}
            fill="#140d0a"
          />
          {/* Specular highlights (removed when hollow!) */}
          {exp !== 'hollow' && (
            <>
              <circle
                cx={cx - 2.4}
                cy={eyeY - 2.6}
                r={isFemale ? 2.4 : 1.9}
                fill="#ffffff"
                opacity="0.95"
              />
              <circle
                cx={cx + 2.5}
                cy={eyeY + 2.3}
                r={1.1}
                fill="#ffffff"
                opacity="0.75"
              />
            </>
          )}
          {/* Upper lash line */}
          <path
            d={`M ${cx - 12} ${eyeY - (exp === 'melancholy' ? 3 : 4)} Q ${cx} ${
              eyeY - eyeHeight - (isFemale ? 4 : 2)
            } ${cx + 12} ${eyeY - (exp === 'melancholy' ? 3 : 4)}`}
            stroke="#1e1310"
            strokeWidth={isFemale ? 3.2 : 2.5}
            strokeLinecap="round"
            fill="none"
          />
          {isFemale && (
            <path
              d={`M ${idx === 0 ? cx - 11 : cx + 11} ${eyeY - 4} l ${idx === 0 ? -3 : 3} -2.5`}
              stroke="#1e1310"
              strokeWidth="2"
              strokeLinecap="round"
            />
          )}
        </g>
      ))}
      {/* Glasses for Andishmand */}
      {id === 'andishmand' && (
        <g stroke="#1f2937" strokeWidth="2" fill="rgba(255,255,255,0.08)">
          <rect x={leftX - 15} y={eyeY - 10} width="30" height="19" rx="4" />
          <rect x={rightX - 15} y={eyeY - 10} width="30" height="19" rx="4" />
          <line x1={leftX + 15} y1={eyeY - 2} x2={rightX - 15} y2={eyeY - 2} />
          <line x1={leftX - 15} y1={eyeY - 2} x2={leftX - 24} y2={eyeY - 4} />
          <line x1={rightX + 15} y1={eyeY - 2} x2={rightX + 24} y2={eyeY - 4} />
        </g>
      )}
    </g>
  );
}

function renderBrows(id: CharacterId, exp: Expression, pal: Palette) {
  if (id === 'player_silhouette') return null;
  const y = 128;
  const color = pal.hair;
  const w = id === 'bahar' || id === 'real_girl' ? 2.1 : 2.8;

  if (exp === 'sad' || exp === 'shy') {
    return (
      <g stroke={color} strokeWidth={w} strokeLinecap="round" fill="none">
        <path d={`M 120 ${y + 3} Q 130 ${y + 1} 140 ${y - 3}`} />
        <path d={`M 160 ${y - 3} Q 170 ${y + 1} 180 ${y + 3}`} />
      </g>
    );
  }
  if (exp === 'angry') {
    return (
      <g stroke={color} strokeWidth={w + 0.4} strokeLinecap="round" fill="none">
        <path d={`M 119 ${y - 3} L 141 ${y + 4}`} />
        <path d={`M 181 ${y - 3} L 159 ${y + 4}`} />
      </g>
    );
  }
  if (exp === 'surprised') {
    return (
      <g stroke={color} strokeWidth={w} strokeLinecap="round" fill="none">
        <path d={`M 120 ${y - 4} Q 131 ${y - 9} 141 ${y - 4}`} />
        <path d={`M 159 ${y - 4} Q 169 ${y - 9} 180 ${y - 4}`} />
      </g>
    );
  }
  return (
    <g stroke={color} strokeWidth={w} strokeLinecap="round" fill="none">
      <path d={`M 120 ${y} Q 131 ${y - 3} 141 ${y}`} />
      <path d={`M 159 ${y} Q 169 ${y - 3} 180 ${y}`} />
    </g>
  );
}

function renderMouth(id: CharacterId, exp: Expression) {
  if (id === 'player_silhouette') return null;
  const y = 175;
  const isFemale = id === 'bahar' || id === 'real_girl';

  if (exp === 'happy') {
    return (
      <g>
        <path
          d={`M 140 ${y - 1} Q 150 ${y + 10} 160 ${y - 1}`}
          fill={isFemale ? '#d97777' : '#a85a52'}
          stroke="#4f2922"
          strokeWidth="1.6"
        />
      </g>
    );
  }
  if (exp === 'shy') {
    return (
      <path
        d={`M 143 ${y} Q 150 ${y + 5} 157 ${y - 1}`}
        stroke="#66342c"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    );
  }
  if (exp === 'sad' || exp === 'melancholy') {
    return (
      <path
        d={`M 143 ${y + 3} Q 150 ${y - 2} 157 ${y + 3}`}
        stroke="#5c3029"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    );
  }
  if (exp === 'surprised') {
    return (
      <ellipse
        cx="150"
        cy={y + 2}
        rx="4.2"
        ry="5.2"
        fill="#a85656"
        stroke="#4a2521"
        strokeWidth="1.6"
      />
    );
  }
  if (exp === 'angry') {
    return (
      <path
        d={`M 142 ${y + 2} Q 150 ${y - 3} 158 ${y + 2}`}
        stroke="#4f2722"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
    );
  }
  if (exp === 'hollow') {
    return (
      <line
        x1="143"
        y1={y + 1}
        x2="157"
        y2={y + 1}
        stroke="#362828"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    );
  }
  // neutral
  return (
    <path
      d={`M 143 ${y} Q 150 ${y + 3.5} 157 ${y}`}
      stroke="#5e322a"
      strokeWidth="1.9"
      strokeLinecap="round"
      fill="none"
    />
  );
}

export const CharacterSprite: React.FC<{
  character: ActiveCharacter;
  isSpeaking?: boolean;
  dimInactive?: boolean;
}> = ({ character, isSpeaking = true, dimInactive = false }) => {
  const { id, expression, position, opacity = 1, glitch = false, scale = 1 } = character;
  const pal = PALETTES[id];
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    let timeoutId: number;
    const interval = window.setInterval(() => {
      setIsBlinking(true);
      timeoutId = window.setTimeout(() => setIsBlinking(false), 140);
    }, 3400 + Math.random() * 2400);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeoutId);
    };
  }, []);

  const posClasses =
    position === 'left'
      ? 'left-[4%] md:left-[10%]'
      : position === 'right'
      ? 'right-[4%] md:right-[10%]'
      : 'left-1/2 -translate-x-1/2';

  const isFemale = id === 'bahar' || id === 'real_girl';

  return (
    <div
      className={`pointer-events-none absolute bottom-0 ${posClasses} z-10 flex items-end justify-center transition-all duration-500 animate-sprite-enter ${
        glitch ? 'animate-glitch-skew' : ''
      }`}
      style={{
        opacity: dimInactive && !isSpeaking ? opacity * 0.72 : opacity,
        transform:
          position === 'center'
            ? `translateX(-50%) scale(${isSpeaking ? scale : scale * 0.96})`
            : `scale(${isSpeaking ? scale : scale * 0.96})`,
        filter:
          id === 'player_silhouette'
            ? 'drop-shadow(0 0 28px rgba(148,163,184,0.28))'
            : glitch
            ? 'drop-shadow(-3px 0 0 rgba(255,40,80,0.6)) drop-shadow(3px 0 0 rgba(40,220,255,0.6))'
            : 'drop-shadow(0 12px 24px rgba(0,0,0,0.45))',
      }}
    >
      <svg
        viewBox="0 0 300 420"
        className="h-[52vh] sm:h-[62vh] md:h-[70vh] w-auto animate-breathe overflow-visible"
        aria-label={id}
      >
        <defs>
          <linearGradient id={`outfit-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={pal.outfitMain} />
            <stop offset="100%" stopColor={pal.outfitAccent} />
          </linearGradient>
          <linearGradient id={`skin-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={pal.skin} />
            <stop offset="100%" stopColor={pal.skinShadow} />
          </linearGradient>
          <linearGradient id={`hair-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={pal.hairHighlight} />
            <stop offset="60%" stopColor={pal.hair} />
            <stop offset="100%" stopColor={pal.hair} />
          </linearGradient>
        </defs>

        {/* Back hair / Scarf back layer for Bahar & Real Girl */}
        {isFemale && (
          <g>
            {/* Wavy hair back */}
            <path
              d="M 92 120 Q 75 190 88 265 L 212 265 Q 225 190 208 120 Z"
              fill={pal.hair}
            />
            {/* Headscarf back drape */}
            <path
              d="M 88 100 Q 65 180 76 285 Q 150 305 224 285 Q 235 180 212 100 Q 150 62 88 100 Z"
              fill={pal.scarfShadow}
            />
          </g>
        )}

        {/* Shoulders & Torso */}
        <g>
          {isFemale ? (
            <>
              {/* Manto / Trench Coat */}
              <path
                d="M 65 420 L 76 258 Q 84 226 125 216 L 175 216 Q 216 226 224 258 L 235 420 Z"
                fill={`url(#outfit-${id})`}
              />
              {/* Inner blouse V */}
              <path d="M 127 216 L 150 288 L 173 216 Z" fill={pal.shirt} />
              {/* Coat Lapels */}
              <path d="M 122 218 L 146 292 L 116 270 Z" fill={pal.outfitAccent} opacity="0.55" />
              <path d="M 178 218 L 154 292 L 184 270 Z" fill={pal.outfitAccent} opacity="0.55" />
              {/* Buttons */}
              <circle cx="150" cy="316" r="3.5" fill={pal.outfitAccent} />
              <circle cx="150" cy="348" r="3.5" fill={pal.outfitAccent} />
            </>
          ) : (
            <>
              {/* Male Jacket / Shirt */}
              <path
                d="M 48 420 L 62 252 Q 74 220 124 212 L 176 212 Q 226 220 238 252 L 252 420 Z"
                fill={`url(#outfit-${id})`}
              />
              {/* Inner shirt */}
              <path d="M 124 214 L 150 284 L 176 214 Z" fill={pal.shirt} />
              {/* Collar */}
              <path d="M 120 212 L 138 242 L 150 226 L 162 242 L 180 212 Z" fill={pal.outfitAccent} />
              {/* Azimi sporty zipper / Seyed vest detail */}
              {id === 'azimi' && (
                <line x1="150" y1="265" x2="150" y2="420" stroke="#93c5fd" strokeWidth="2.5" opacity="0.6" />
              )}
              {id === 'shoushi' && (
                <path d="M 118 212 Q 150 236 182 212 L 186 244 Q 150 258 114 244 Z" fill="#181a21" />
              )}
            </>
          )}
        </g>

        {/* Neck & Chin Shadow */}
        <path d="M 134 185 L 134 224 Q 150 234 166 224 L 166 185 Z" fill={`url(#skin-${id})`} />
        <path d="M 134 190 Q 150 206 166 190 L 166 202 Q 150 214 134 202 Z" fill={pal.skinShadow} opacity="0.65" />

        {/* Ears */}
        {!isFemale && (
          <g fill={pal.skinShadow}>
            <ellipse cx="101" cy="149" rx="6" ry="12" />
            <ellipse cx="199" cy="149" rx="6" ry="12" />
          </g>
        )}

        {/* Face Base */}
        <path
          d={
            isFemale
              ? 'M 105 118 Q 104 166 124 188 Q 140 202 150 203 Q 160 202 176 188 Q 196 166 195 118 Q 192 84 150 84 Q 108 84 105 118 Z'
              : 'M 103 116 Q 102 165 123 189 Q 140 204 150 205 Q 160 204 177 189 Q 198 165 197 116 Q 194 80 150 80 Q 106 80 103 116 Z'
          }
          fill={`url(#skin-${id})`}
        />

        {/* Shy / Warm Blush */}
        {(expression === 'shy' || (isFemale && expression === 'happy')) && (
          <g opacity={expression === 'shy' ? 0.65 : 0.32}>
            <ellipse cx="122" cy="160" rx="11" ry="5.5" fill="#f47272" />
            <ellipse cx="178" cy="160" rx="11" ry="5.5" fill="#f47272" />
            {expression === 'shy' && (
              <g stroke="#e11d48" strokeWidth="1.2" opacity="0.55">
                <line x1="118" y1="158" x2="115" y2="162" />
                <line x1="123" y1="158" x2="120" y2="162" />
                <line x1="177" y1="158" x2="174" y2="162" />
                <line x1="182" y1="158" x2="179" y2="162" />
              </g>
            )}
          </g>
        )}

        {/* Subtle Nose */}
        {id !== 'player_silhouette' && (
          <path
            d="M 149 152 Q 147 160 151 162"
            stroke={pal.skinShadow}
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        )}

        {/* Facial Hair for Seyed & Mr. Bahlouli */}
        {id === 'seyed' && (
          <path
            d="M 110 162 Q 114 196 150 205 Q 186 196 190 162 Q 180 185 150 189 Q 120 185 110 162 Z"
            fill="#2b211c"
            opacity="0.45"
          />
        )}
        {id === 'bahlouli' && (
          <path
            d="M 134 168 Q 150 164 166 168 Q 163 174 150 172 Q 137 174 134 168 Z"
            fill={pal.hair}
          />
        )}

        {/* Eyes, Brows, Mouth */}
        {renderEyes(id, expression, pal, isBlinking)}
        {renderBrows(id, expression, pal)}
        {renderMouth(id, expression)}

        {/* Front Hair & Headscarf Frame */}
        {isFemale ? (
          <g>
            {/* Soft chestnut bangs framing forehead & cheeks */}
            <path
              d="M 103 116 Q 116 92 150 92 Q 184 92 197 116 Q 186 106 168 112 Q 156 116 150 105 Q 142 117 128 112 Q 114 106 103 116 Z"
              fill={`url(#hair-${id})`}
            />
            <path
              d="M 102 115 Q 98 150 107 184 Q 114 162 113 130 Z"
              fill={pal.hair}
            />
            <path
              d="M 198 115 Q 202 150 193 184 Q 186 162 187 130 Z"
              fill={pal.hair}
            />
            {/* Tasteful Teal Headscarf framing face and draping gracefully */}
            <path
              d="M 88 110 Q 94 68 150 66 Q 206 68 212 110 Q 216 170 202 222 Q 182 252 150 262 Q 118 252 98 222 Q 84 170 88 110 Z M 102 120 Q 100 178 124 202 Q 150 218 176 202 Q 200 178 198 120 Q 190 88 150 88 Q 110 88 102 120 Z"
              fill={pal.scarf}
              fillRule="evenodd"
            />
            {/* Scarf drape fold across shoulder */}
            <path
              d="M 96 206 Q 134 242 198 228 Q 178 265 112 254 Z"
              fill={pal.scarf}
            />
            <path
              d="M 105 215 Q 142 238 186 226"
              stroke={pal.scarfShadow}
              strokeWidth="2.5"
              fill="none"
            />
          </g>
        ) : id === 'azimi' ? (
          /* Spiky energetic hair */
          <path
            d="M 98 126 Q 92 78 122 65 Q 136 52 156 64 Q 184 54 198 82 Q 210 104 200 128 Q 190 104 176 114 Q 162 96 146 116 Q 130 98 116 116 Q 106 105 98 126 Z"
            fill={`url(#hair-${id})`}
          />
        ) : id === 'andishmand' ? (
          /* Neat parted analytical hair */
          <path
            d="M 100 124 Q 98 76 148 70 Q 198 72 200 124 Q 188 100 162 104 Q 146 92 132 106 Q 112 102 100 124 Z"
            fill={`url(#hair-${id})`}
          />
        ) : id === 'shoushi' ? (
          /* Longer tousled quiet bangs over brow */
          <path
            d="M 96 134 Q 95 74 150 68 Q 205 74 204 134 Q 192 114 180 128 Q 166 110 152 132 Q 138 112 124 130 Q 110 112 96 134 Z"
            fill={`url(#hair-${id})`}
          />
        ) : id === 'bahlouli' ? (
          /* Neat combed middle-aged hair */
          <path
            d="M 102 120 Q 102 74 150 72 Q 198 74 198 120 Q 184 94 150 96 Q 116 94 102 120 Z"
            fill={`url(#hair-${id})`}
          />
        ) : (
          /* Seyed / Default / Silhouette hair */
          <path
            d="M 100 124 Q 100 72 150 70 Q 200 72 200 124 Q 186 98 150 100 Q 114 98 100 124 Z"
            fill={`url(#hair-${id})`}
          />
        )}

        {/* Sad tear glimmer */}
        {expression === 'sad' && id !== 'player_silhouette' && (
          <g fill="#bae6fd" opacity="0.8">
            <circle cx="126" cy="153" r="2.2" />
            <circle cx="174" cy="153" r="2.2" />
          </g>
        )}
      </svg>
    </div>
  );
};
