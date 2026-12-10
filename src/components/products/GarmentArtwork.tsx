import React from 'react';
import type { GarmentSilhouette } from '../../types/product';

interface GarmentArtworkProps {
  silhouette: GarmentSilhouette;
  colorHex?: string;
  className?: string;
  showShadow?: boolean;
}

function isLightColor(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return true;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.55;
}

export const GarmentArtwork: React.FC<GarmentArtworkProps> = ({
  silhouette,
  colorHex = '#F5F1EA',
  className = 'w-full h-full',
  showShadow = true,
}) => {
  const light = isLightColor(colorHex);
  const strokeColor = light ? 'rgba(33,27,24,0.22)' : 'rgba(250,249,246,0.22)';
  const seamColor = light ? 'rgba(33,27,24,0.12)' : 'rgba(250,249,246,0.14)';
  const shadeFill = light ? 'rgba(33,27,24,0.08)' : 'rgba(0,0,0,0.28)';
  const highlightFill = light ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.10)';
  const accentDetail = light ? '#211B18' : '#C5A77D';
  const uid = React.useId().replace(/:/g, '');

  return (
    <svg
      viewBox="0 0 240 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`fabric-${uid}`} x1="40" y1="20" x2="200" y2="260" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={colorHex} />
          <stop offset="100%" stopColor={colorHex} stopOpacity="0.92" />
        </linearGradient>
        <filter id={`drop-${uid}`} x="-15%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="0" dy="14" stdDeviation="10" floodColor="#171310" floodOpacity="0.28" />
        </filter>
      </defs>

      <g filter={showShadow ? `url(#drop-${uid})` : undefined}>
        {(silhouette === 'crew-tee' || silhouette === 'ringer-tee') && (
          <g>
            {/* Main body + short sleeves */}
            <path
              d="M84 44 C98 55 142 55 156 44 L188 58 L216 106 L186 122 L174 100 L174 236 C174 240 170 242 166 242 L74 242 C70 242 66 240 66 236 L66 100 L54 122 L24 106 L52 58 L84 44 Z"
              fill={`url(#fabric-${uid})`}
              stroke={strokeColor}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            {/* Soft studio fold shading */}
            <path
              d="M72 104 L68 238 L94 238 L86 120 Z"
              fill={shadeFill}
            />
            <path
              d="M150 64 L168 96 L158 238 L142 238 Z"
              fill={highlightFill}
              opacity="0.5"
            />
            {/* Ribbed collar */}
            <path
              d="M84 44 C98 62 142 62 156 44 C146 38 134 36 120 36 C106 36 94 38 84 44 Z"
              fill={silhouette === 'ringer-tee' ? '#211B18' : shadeFill}
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            <path
              d="M89 44 C101 57 139 57 151 44 C140 40 130 39 120 39 C110 39 100 40 89 44 Z"
              fill={shadeFill}
              opacity="0.7"
            />
            {/* Ringer sleeve bindings */}
            {silhouette === 'ringer-tee' && (
              <>
                <path d="M26 101 L52 117 L56 122 L24 106 Z" fill="#211B18" />
                <path d="M214 101 L188 117 L184 122 L216 106 Z" fill="#211B18" />
              </>
            )}
            {/* Shoulder & hem stitching */}
            <path d="M54 60 L84 47 M186 60 L156 47 M68 234 L172 234" stroke={seamColor} strokeWidth="1" strokeDasharray="3 2" />
          </g>
        )}

        {silhouette === 'sweatshirt' && (
          <g>
            {/* Body and long sleeves */}
            <path
              d="M84 42 C98 54 142 54 156 42 L188 54 L214 186 L186 194 L174 114 L174 232 L66 232 L66 114 L54 194 L26 186 L52 54 L84 42 Z"
              fill={`url(#fabric-${uid})`}
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Ribbed collar + V-insert */}
            <path
              d="M84 42 C98 62 142 62 156 42 C145 36 132 34 120 34 C108 34 95 36 84 42 Z"
              fill={shadeFill}
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            <path d="M111 56 L120 71 L129 56 Z" fill={shadeFill} stroke={seamColor} strokeWidth="1" />
            {/* Ribbed cuffs & hem */}
            <rect x="66" y="220" width="108" height="16" rx="2" fill={shadeFill} stroke={strokeColor} strokeWidth="1.1" />
            <path d="M26 184 L54 192 L52 204 L25 196 Z" fill={shadeFill} stroke={strokeColor} strokeWidth="1.1" />
            <path d="M214 184 L186 192 L188 204 L215 196 Z" fill={shadeFill} stroke={strokeColor} strokeWidth="1.1" />
            {/* Soft fabric drape */}
            <path d="M84 95 C80 140 82 185 88 220" stroke={seamColor} strokeWidth="1.2" />
            <path d="M156 95 C160 140 158 185 152 220" stroke={seamColor} strokeWidth="1.2" />
          </g>
        )}

        {silhouette === 'linen-shirt' && (
          <g>
            {/* Shirt silhouette */}
            <path
              d="M90 36 L120 46 L150 36 L188 52 L214 190 L187 198 L173 108 L173 238 C156 244 84 244 67 238 L67 108 L53 198 L26 190 L52 52 L90 36 Z"
              fill={`url(#fabric-${uid})`}
              stroke={strokeColor}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            {/* Spread collar */}
            <path
              d="M90 36 L120 58 L84 68 L77 44 Z"
              fill={highlightFill}
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            <path
              d="M150 36 L120 58 L156 68 L163 44 Z"
              fill={highlightFill}
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            {/* Placket & mother-of-pearl buttons */}
            <line x1="120" y1="58" x2="120" y2="241" stroke={seamColor} strokeWidth="1.2" />
            {[74, 102, 130, 158, 186, 214].map((y) => (
              <circle
                key={y}
                cx="120"
                cy={y}
                r="2.4"
                fill={accentDetail}
                fillOpacity="0.6"
              />
            ))}
            {/* Cuffs */}
            <path d="M27 184 L53 192 L51 204 L25 196 Z" fill={shadeFill} stroke={strokeColor} strokeWidth="1.1" />
            <path d="M213 184 L187 192 L189 204 L215 196 Z" fill={shadeFill} stroke={strokeColor} strokeWidth="1.1" />
          </g>
        )}

        {silhouette === 'hoodie' && (
          <g>
            {/* Body & sleeves */}
            <path
              d="M84 48 L156 48 L190 60 L216 192 L187 199 L174 116 L174 236 L66 236 L66 116 L53 199 L24 192 L50 60 L84 48 Z"
              fill={`url(#fabric-${uid})`}
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Structured double-layer hood */}
            <path
              d="M82 50 C74 30 92 16 120 16 C148 16 166 30 158 50 C145 64 95 64 82 50 Z"
              fill={`url(#fabric-${uid})`}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
            <path
              d="M95 48 C92 34 104 26 120 26 C136 26 148 34 145 48 C134 56 106 56 95 48 Z"
              fill={shadeFill}
              stroke={seamColor}
              strokeWidth="1"
            />
            {/* Kangaroo pocket & rib hem */}
            <path
              d="M86 168 L154 168 L162 216 L78 216 Z"
              fill={shadeFill}
              stroke={seamColor}
              strokeWidth="1.1"
            />
            <rect x="66" y="222" width="108" height="15" rx="2" fill={shadeFill} stroke={strokeColor} strokeWidth="1.1" />
          </g>
        )}

        {(silhouette === 'tailored-jacket' || silhouette === 'blazer') && (
          <g>
            {/* Jacket body & sleeves */}
            <path
              d="M88 38 L120 50 L152 38 L190 52 L214 194 L186 200 L174 114 L174 242 L66 242 L66 114 L54 200 L26 194 L50 52 L88 38 Z"
              fill={`url(#fabric-${uid})`}
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Collar & lapels */}
            <path
              d="M88 38 L120 105 L100 102 L77 52 Z"
              fill={highlightFill}
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            <path
              d="M152 38 L120 105 L140 102 L163 52 Z"
              fill={highlightFill}
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            {/* Chest pockets */}
            {silhouette === 'tailored-jacket' ? (
              <>
                <rect x="78" y="96" width="28" height="32" rx="2" fill={shadeFill} stroke={seamColor} strokeWidth="1.1" />
                <rect x="134" y="96" width="28" height="32" rx="2" fill={shadeFill} stroke={seamColor} strokeWidth="1.1" />
              </>
            ) : (
              <>
                <line x1="82" y1="104" x2="105" y2="100" stroke={seamColor} strokeWidth="1.5" />
                <path d="M78 175 L104 175 M136 175 L162 175" stroke={seamColor} strokeWidth="1.5" />
              </>
            )}
            {/* Center closure & horn buttons */}
            <line x1="120" y1="104" x2="120" y2="242" stroke={seamColor} strokeWidth="1.2" />
            {[118, 152, 186].map((y) => (
              <circle key={y} cx={silhouette === 'blazer' ? 112 : 120} cy={y} r="3" fill="#C5A77D" fillOpacity="0.8" />
            ))}
            {silhouette === 'blazer' &&
              [118, 152, 186].map((y) => (
                <circle key={`db-${y}`} cx={128} cy={y} r="3" fill="#C5A77D" fillOpacity="0.8" />
              ))}
          </g>
        )}

        {silhouette === 'overcoat' && (
          <g>
            {/* Long architectural overcoat */}
            <path
              d="M88 28 L120 42 L152 28 L192 44 L214 198 L187 204 L175 110 L178 262 L62 262 L65 110 L53 204 L26 198 L48 44 L88 28 Z"
              fill={`url(#fabric-${uid})`}
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d="M88 28 L120 98 L98 96 L75 44 Z" fill={highlightFill} stroke={strokeColor} strokeWidth="1.2" />
            <path d="M152 28 L120 98 L142 96 L165 44 Z" fill={highlightFill} stroke={strokeColor} strokeWidth="1.2" />
            <line x1="120" y1="98" x2="120" y2="262" stroke={seamColor} strokeWidth="1.2" />
            {[116, 154, 192].map((y) => (
              <circle key={y} cx="120" cy={y} r="3" fill="#C5A77D" fillOpacity="0.8" />
            ))}
            <path d="M74 176 L98 182 M166 176 L142 182" stroke={seamColor} strokeWidth="1.4" />
          </g>
        )}

        {silhouette === 'trousers' && (
          <g>
            <path
              d="M74 34 L166 34 L172 135 L164 252 L130 252 L120 120 L110 252 L76 252 L68 135 L74 34 Z"
              fill={`url(#fabric-${uid})`}
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Waistband & pleats */}
            <rect x="74" y="34" width="92" height="14" fill={shadeFill} stroke={strokeColor} strokeWidth="1.1" />
            <line x1="94" y1="48" x2="90" y2="248" stroke={seamColor} strokeWidth="1.2" />
            <line x1="146" y1="48" x2="150" y2="248" stroke={seamColor} strokeWidth="1.2" />
            <line x1="120" y1="48" x2="120" y2="112" stroke={seamColor} strokeWidth="1.2" />
            <circle cx="128" cy="41" r="2.2" fill="#C5A77D" />
          </g>
        )}

        {(silhouette === 'sneakers' ||
          silhouette === 'loafers' ||
          silhouette === 'leather-shoes') && (
          <g>
            {/* Left / foreground luxury shoe profile */}
            <path
              d="M36 164 C44 128 68 112 96 112 C116 112 132 134 156 146 C182 158 206 162 208 178 C210 190 198 196 178 196 L48 196 C36 196 32 184 36 164 Z"
              fill={`url(#fabric-${uid})`}
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Sole */}
            <path
              d={
                silhouette === 'sneakers'
                  ? 'M35 186 L207 186 C209 194 202 202 184 202 L48 202 C36 202 33 194 35 186 Z'
                  : 'M36 190 L205 190 L204 198 L165 198 L158 194 L72 194 L68 202 L40 202 Z'
              }
              fill={silhouette === 'sneakers' ? '#FAF9F6' : shadeFill}
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            {/* Laces / Penny strap detail */}
            {silhouette === 'loafers' ? (
              <path
                d="M112 132 L144 144 L136 154 L104 142 Z"
                fill={shadeFill}
                stroke={seamColor}
                strokeWidth="1.2"
              />
            ) : (
              <path
                d="M114 120 L132 128 M124 128 L142 136 M134 136 L152 144"
                stroke={seamColor}
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            )}
          </g>
        )}

        {silhouette === 'belt' && (
          <g>
            {/* Coiled luxury leather belt */}
            <ellipse
              cx="124"
              cy="142"
              rx="66"
              ry="46"
              stroke={colorHex}
              strokeWidth="18"
              fill="none"
            />
            <ellipse
              cx="124"
              cy="142"
              rx="66"
              ry="46"
              stroke={strokeColor}
              strokeWidth="1.4"
              fill="none"
            />
            {/* Brushed brass buckle */}
            <rect
              x="50"
              y="128"
              width="28"
              height="28"
              rx="5"
              fill="none"
              stroke="#C5A77D"
              strokeWidth="4.5"
            />
            <line x1="50" y1="142" x2="68" y2="142" stroke="#C5A77D" strokeWidth="3" />
          </g>
        )}

        {silhouette === 'watch' && (
          <g>
            {/* Upper & lower alligator calfskin straps */}
            <path
              d="M96 28 C96 24 144 24 144 28 L142 96 L98 96 Z"
              fill={`url(#fabric-${uid})`}
              stroke={strokeColor}
              strokeWidth="1.4"
            />
            <path
              d="M98 184 L142 184 L144 248 C144 252 132 258 120 258 C108 258 96 252 96 248 Z"
              fill={`url(#fabric-${uid})`}
              stroke={strokeColor}
              strokeWidth="1.4"
            />
            {/* Strap stitch lines & keeper */}
            <line x1="103" y1="34" x2="103" y2="90" stroke={seamColor} strokeWidth="1" strokeDasharray="3 2" />
            <line x1="137" y1="34" x2="137" y2="90" stroke={seamColor} strokeWidth="1" strokeDasharray="3 2" />
            <line x1="103" y1="190" x2="103" y2="244" stroke={seamColor} strokeWidth="1" strokeDasharray="3 2" />
            <line x1="137" y1="190" x2="137" y2="244" stroke={seamColor} strokeWidth="1" strokeDasharray="3 2" />
            <rect x="93" y="206" width="54" height="10" rx="3" fill={shadeFill} stroke={strokeColor} strokeWidth="1.1" />
            {/* Brushed champagne gold/steel case & crown */}
            <rect x="169" y="132" width="10" height="16" rx="3" fill="#C5A77D" stroke="#765D4B" strokeWidth="1" />
            <circle cx="120" cy="140" r="52" fill="#D8CEBE" stroke="#8C7355" strokeWidth="2.5" />
            <circle cx="120" cy="140" r="45" fill="#FAF9F6" stroke="#211B18" strokeOpacity="0.18" strokeWidth="1.2" />
            {/* Baton indices */}
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <line
                key={deg}
                x1="120"
                y1="99"
                x2="120"
                y2={deg % 90 === 0 ? '107' : '103'}
                stroke="#211B18"
                strokeWidth={deg % 90 === 0 ? '2' : '1'}
                transform={`rotate(${deg} 120 140)`}
              />
            ))}
            {/* Dress hands & sub-seconds */}
            <line x1="120" y1="140" x2="120" y2="110" stroke="#171310" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="120" y1="140" x2="144" y2="128" stroke="#171310" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="120" cy="140" r="3" fill="#C5A77D" />
          </g>
        )}

        {silhouette === 'sunglasses' && (
          <g>
            {/* Left and right architectural acetate temples */}
            <path d="M26 116 L54 106 L58 118 L32 126 Z" fill={`url(#fabric-${uid})`} stroke={strokeColor} strokeWidth="1.3" />
            <path d="M214 116 L186 106 L182 118 L208 126 Z" fill={`url(#fabric-${uid})`} stroke={strokeColor} strokeWidth="1.3" />
            {/* Left lens frame */}
            <path
              d="M36 114 C36 102 48 98 76 98 C100 98 109 106 109 124 C109 148 97 166 72 166 C48 166 36 148 36 114 Z"
              fill={`url(#fabric-${uid})`}
              stroke={strokeColor}
              strokeWidth="1.8"
            />
            {/* Right lens frame */}
            <path
              d="M204 114 C204 102 192 98 164 98 C140 98 131 106 131 124 C131 148 143 166 168 166 C192 166 204 148 204 114 Z"
              fill={`url(#fabric-${uid})`}
              stroke={strokeColor}
              strokeWidth="1.8"
            />
            {/* Keyhole sculpted nose bridge */}
            <path
              d="M104 108 C112 104 128 104 136 108 L133 122 C126 117 114 117 107 122 Z"
              fill={`url(#fabric-${uid})`}
              stroke={strokeColor}
              strokeWidth="1.3"
            />
            {/* Tinted mineral glass lenses + diagonal reflection */}
            <path
              d="M44 116 C44 108 54 105 75 105 C94 105 102 112 102 125 C102 144 91 158 72 158 C53 158 44 144 44 116 Z"
              fill="#2B231E"
              fillOpacity="0.86"
            />
            <path
              d="M196 116 C196 108 186 105 165 105 C146 105 138 112 138 125 C138 144 149 158 168 158 C187 158 196 144 196 116 Z"
              fill="#2B231E"
              fillOpacity="0.86"
            />
            <path d="M54 112 L74 152 M152 112 L172 152" stroke="#FAF9F6" strokeOpacity="0.28" strokeWidth="4" strokeLinecap="round" />
            {/* Gold temple rivets */}
            <circle cx="44" cy="112" r="2" fill="#C5A77D" />
            <circle cx="196" cy="112" r="2" fill="#C5A77D" />
          </g>
        )}

        {silhouette === 'bag' && (
          <g>
            {/* Rolled calfskin handles */}
            <path
              d="M84 106 C84 56 156 56 156 106"
              stroke={colorHex}
              strokeWidth="10"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M84 106 C84 56 156 56 156 106"
              stroke={strokeColor}
              strokeWidth="1.3"
              strokeLinecap="round"
              fill="none"
            />
            {/* Structured architectural weekender body */}
            <path
              d="M46 112 C46 104 54 98 66 98 L174 98 C186 98 194 104 194 112 L202 222 C202 232 194 238 182 238 L58 238 C46 238 38 232 38 222 Z"
              fill={`url(#fabric-${uid})`}
              stroke={strokeColor}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Center bridle tab & gusset panels */}
            <path d="M74 100 L68 236 M166 100 L172 236" stroke={seamColor} strokeWidth="1.2" />
            <rect x="108" y="96" width="24" height="36" rx="4" fill={shadeFill} stroke={strokeColor} strokeWidth="1.1" />
            <circle cx="120" cy="122" r="3" fill="#C5A77D" />
            {/* Side brass D-rings */}
            <circle cx="45" cy="122" r="4" fill="none" stroke="#C5A77D" strokeWidth="2.5" />
            <circle cx="195" cy="122" r="4" fill="none" stroke="#C5A77D" strokeWidth="2.5" />
          </g>
        )}

        {silhouette === 'cap' && (
          <g>
            {/* Six-panel structured cashmere crown */}
            <path
              d="M42 152 C42 96 76 66 120 66 C164 66 198 96 198 152 Z"
              fill={`url(#fabric-${uid})`}
              stroke={strokeColor}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Panel seams & top button */}
            <path d="M120 66 C108 94 102 122 100 152" stroke={seamColor} strokeWidth="1.2" />
            <path d="M120 66 C132 94 138 122 140 152" stroke={seamColor} strokeWidth="1.2" />
            <ellipse cx="120" cy="65" rx="6" ry="3" fill={`url(#fabric-${uid})`} stroke={strokeColor} strokeWidth="1.2" />
            {/* Curved visor / peak */}
            <path
              d="M42 152 C74 140 166 140 198 152 C206 164 202 184 180 186 C148 178 92 178 60 186 C38 184 34 164 42 152 Z"
              fill={`url(#fabric-${uid})`}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
            <path
              d="M52 166 C94 156 146 156 188 166"
              stroke={seamColor}
              strokeWidth="1.1"
              strokeDasharray="3 2"
            />
            {/* Subtle embroidered atelier mark */}
            <line x1="110" y1="118" x2="130" y2="118" stroke="#C5A77D" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}
      </g>
    </svg>
  );
};
