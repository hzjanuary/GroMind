// src/components/GroceryArtwork.jsx
import React, { useState } from 'react';
import {
  Apple,
  Beef,
  Milk,
  Package,
  Sprout,
  Wheat,
} from 'lucide-react';
import { getTrustedImageUrl, getVisualMotif } from '../lib/catalog.js';
import { getDemoProductPhoto } from '../lib/demoProductPhotos.js';

/**
 * Brand emblem SVG for GroMind (forest leaf + harvest dot).
 */
export function GroMindLogoMark({ className = 'h-8 w-8' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="12" fill="currentColor" className="text-primary" />
      <path
        d="M12 25.5C12 17.5 18.5 11.5 28 11.5C28 21 22 27.5 14 27.5C13.2 27.5 12.5 27.4 12 27.2"
        stroke="#FAF6EE"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 26.5C16.5 22.8 20.5 19.2 25.2 15.8"
        stroke="#FAF6EE"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="27.5" cy="26.5" r="3.5" fill="#E36E31" />
    </svg>
  );
}

/**
 * Editorial SVG illustration for the GroMind hero — fresh Vietnamese produce basket,
 * leafy greens, tomatoes, citrus, rice stalks, and warm harvest accents.
 * Local SVG/CSS only — zero external image requests.
 */
export function EditorialHeroArtwork({ className = '' }) {
  return (
    <div
      className={`relative rounded-3xl overflow-hidden border border-border/80 bg-gradient-to-br from-[#F6EFE2] via-[#FAF6EE] to-[#E9F1E8] dark:from-[#16261D] dark:via-[#14221A] dark:to-[#1C2D22] p-5 sm:p-7 shadow-lg ${className}`}
      aria-hidden="true"
    >
      {/* Decorative soft circles */}
      <div className="pointer-events-none absolute -top-12 -right-10 h-44 w-44 rounded-full bg-[#D95D22]/12 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-12 -left-10 h-48 w-48 rounded-full bg-[#1F5137]/15 blur-2xl" />

      <svg
        viewBox="0 0 460 360"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto relative z-10"
      >
        {/* Warm arch backdrop */}
        <path
          d="M52 310V152C52 76.89 112.89 16 188 16H272C347.11 16 408 76.89 408 152V310H52Z"
          fill="#EFE6D5"
          className="dark:fill-[#1D3126]"
        />
        {/* Subtle sun halo */}
        <circle cx="332" cy="86" r="34" fill="#F2B37E" fillOpacity="0.45" />
        <circle cx="332" cy="86" r="20" fill="#D95D22" fillOpacity="0.85" />

        {/* Rice / wheat botanical stems on left */}
        <path
          d="M95 245C88 190 98 135 126 92"
          stroke="#2F6A49"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <ellipse cx="105" cy="148" rx="9" ry="4.5" transform="rotate(-35 105 148)" fill="#4D8E66" />
        <ellipse cx="115" cy="126" rx="9" ry="4.5" transform="rotate(-35 115 126)" fill="#4D8E66" />
        <ellipse cx="126" cy="104" rx="8" ry="4" transform="rotate(-35 126 104)" fill="#62A37A" />
        <ellipse cx="89" cy="164" rx="9" ry="4.5" transform="rotate(28 89 164)" fill="#2F6A49" />
        <ellipse cx="97" cy="140" rx="8" ry="4" transform="rotate(28 97 140)" fill="#2F6A49" />

        {/* Large leafy greens rising from basket */}
        <path
          d="M170 218C145 170 156 102 204 78C226 116 226 172 198 218H170Z"
          fill="#1F5137"
        />
        <path
          d="M188 212C184 166 190 124 203 88"
          stroke="#A8D1B5"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M214 218C204 162 232 96 286 84C294 134 274 184 242 218H214Z"
          fill="#2F724E"
        />
        <path
          d="M234 212C242 166 258 124 281 94"
          stroke="#C2E0CB"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M262 218C268 168 308 122 356 124C352 168 326 202 292 218H262Z"
          fill="#4A8F67"
        />

        {/* Fresh produce peeking out: citrus, tomato, pear, herb */}
        <circle cx="152" cy="196" r="28" fill="#E36E31" />
        <circle cx="144" cy="186" r="7" fill="#F7B385" fillOpacity="0.6" />
        <path d="M152 168C154 160 162 156 168 158" stroke="#1F5137" strokeWidth="3" strokeLinecap="round" />

        <circle cx="222" cy="194" r="30" fill="#C9412A" />
        <path
          d="M214 165L222 172L230 165M222 161V172"
          stroke="#1F5137"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="212" cy="186" r="6" fill="#F29B8A" fillOpacity="0.55" />

        <ellipse cx="294" cy="194" rx="28" ry="26" fill="#EBB44A" />
        <circle cx="286" cy="186" r="6" fill="#FCE1A6" fillOpacity="0.7" />
        <path d="M294 168C296 159 303 154 310 156" stroke="#1F5137" strokeWidth="3" strokeLinecap="round" />

        {/* Woven Market Basket */}
        <path
          d="M96 208H364L340 302C336.5 315.5 324.4 325 310.5 325H149.5C135.6 325 123.5 315.5 120 302L96 208Z"
          fill="#C88B4B"
        />
        {/* Basket rim */}
        <rect x="86" y="196" width="288" height="22" rx="11" fill="#A66B31" />
        <rect x="92" y="200" width="276" height="6" rx="3" fill="#DCA265" fillOpacity="0.55" />

        {/* Basket weave texture lines */}
        <path d="M108 242H352" stroke="#9B612A" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M116 272H344" stroke="#9B612A" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M126 300H334" stroke="#9B612A" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M152 218L162 323" stroke="#9B612A" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M204 218L208 325" stroke="#9B612A" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M256 218L252 325" stroke="#9B612A" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M308 218L298 323" stroke="#9B612A" strokeWidth="2.2" strokeLinecap="round" />

        {/* Ground shadow */}
        <ellipse cx="230" cy="336" rx="134" ry="10" fill="#17271E" fillOpacity="0.12" />

        {/* Floating editorial tag pill inside artwork */}
        <g transform="translate(268, 250)">
          <rect
            width="138"
            height="48"
            rx="14"
            fill="#FFFDF8"
            stroke="#E3DBC8"
            strokeWidth="1.5"
          />
          <circle cx="22" cy="24" r="9" fill="#E6F0E9" />
          <circle cx="22" cy="24" r="4" fill="#1F5137" />
          <text
            x="38"
            y="21"
            fill="#17271E"
            fontSize="11"
            fontWeight="700"
            fontFamily="system-ui, sans-serif"
          >
            Giỏ đồ đi chợ
          </text>
          <text
            x="38"
            y="36"
            fill="#5A695E"
            fontSize="10"
            fontFamily="system-ui, sans-serif"
          >
            Minh họa GroMind
          </text>
        </g>
      </svg>
    </div>
  );
}

/**
 * Category icon badge using Lucide icons mapped by Vietnamese category meaning.
 */
export function CategoryIcon({ name = '', className = 'h-5 w-5' }) {
  const motif = getVisualMotif(name);
  switch (motif.key) {
    case 'greens':
      return <Sprout className={className} aria-hidden="true" />;
    case 'fruit':
      return <Apple className={className} aria-hidden="true" />;
    case 'protein':
      return <Beef className={className} aria-hidden="true" />;
    case 'dairy':
      return <Milk className={className} aria-hidden="true" />;
    case 'pantry':
      return <Wheat className={className} aria-hidden="true" />;
    default:
      return <Package className={className} aria-hidden="true" />;
  }
}

/**
 * Local botanical SVG motif rendered inside product cards when no trustworthy photo exists.
 */
function MotifIllustration({ motifKey, stroke, fill, highlight }) {
  switch (motifKey) {
    case 'greens':
      return (
        <svg viewBox="0 0 120 120" className="w-20 h-20" fill="none" aria-hidden="true">
          <path
            d="M36 86C34 52 54 28 88 26C86 60 66 84 36 86Z"
            fill={fill}
            fillOpacity="0.28"
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M36 86C52 68 68 50 84 32" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M52 68H68M62 56V42" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <circle cx="88" cy="82" r="8" fill={highlight} fillOpacity="0.85" />
        </svg>
      );
    case 'fruit':
      return (
        <svg viewBox="0 0 120 120" className="w-20 h-20" fill="none" aria-hidden="true">
          <circle cx="58" cy="66" r="28" fill={fill} fillOpacity="0.28" stroke={stroke} strokeWidth="2.5" />
          <path d="M58 38C58 28 65 22 73 22" stroke={highlight} strokeWidth="2.5" strokeLinecap="round" />
          <path
            d="M58 36C48 26 36 28 34 38C44 40 52 40 58 36Z"
            fill={highlight}
            fillOpacity="0.8"
          />
          <circle cx="48" cy="58" r="5" fill="#FFFDF8" fillOpacity="0.65" />
        </svg>
      );
    case 'protein':
      return (
        <svg viewBox="0 0 120 120" className="w-20 h-20" fill="none" aria-hidden="true">
          <rect
            x="24"
            y="42"
            width="72"
            height="42"
            rx="21"
            fill={fill}
            fillOpacity="0.26"
            stroke={stroke}
            strokeWidth="2.5"
          />
          <circle cx="46" cy="63" r="10" fill="#FFFDF8" stroke={stroke} strokeWidth="2" />
          <path d="M68 53C74 58 74 68 68 73" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="86" cy="36" r="7" fill={highlight} fillOpacity="0.85" />
        </svg>
      );
    case 'dairy':
      return (
        <svg viewBox="0 0 120 120" className="w-20 h-20" fill="none" aria-hidden="true">
          <path
            d="M46 26H74L78 44V90C78 93.3 75.3 96 72 96H48C44.7 96 42 93.3 42 90V44L46 26Z"
            fill={fill}
            fillOpacity="0.25"
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M42 54H78" stroke={stroke} strokeWidth="2" />
          <circle cx="60" cy="74" r="8" fill={highlight} fillOpacity="0.8" />
        </svg>
      );
    case 'pantry':
      return (
        <svg viewBox="0 0 120 120" className="w-20 h-20" fill="none" aria-hidden="true">
          <path
            d="M34 42H86L82 90C81.6 93.4 78.7 96 75.2 96H44.8C41.3 96 38.4 93.4 38 90L34 42Z"
            fill={fill}
            fillOpacity="0.26"
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M42 42C44 30 51 24 60 24C69 24 76 30 78 42" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M48 68H72" stroke={highlight} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 120 120" className="w-20 h-20" fill="none" aria-hidden="true">
          <path
            d="M26 52H94L86 88C84.8 92.8 80.5 96 75.6 96H44.4C39.5 96 35.2 92.8 34 88L26 52Z"
            fill={fill}
            fillOpacity="0.26"
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M40 52L50 30M80 52L70 30" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="60" cy="72" r="8" fill={highlight} fillOpacity="0.85" />
        </svg>
      );
  }
}

/**
 * ProductVisual renders a trustworthy product image if provided, or falls back
 * gracefully to a cohesive local SVG grocery card illustration (no random remote photos).
 */
export function ProductVisual({
  product,
  categoryName = '',
  className = '',
  compact = false,
  priority = false,
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const trustedSrc = getTrustedImageUrl(product?.image);
  const demoPhoto = getDemoProductPhoto(product);
  const imageSrc = trustedSrc || demoPhoto?.src;
  const loading = priority ? 'eager' : 'lazy';
  const motif = getVisualMotif(
    `${categoryName || product?.categoryName || ''} ${product?.name || ''}`,
  );

  if (demoPhoto && !trustedSrc && failedSrc !== imageSrc) {
    return (
      <div className={`demo-catalog-photo ${className}`}>
        <div className="demo-catalog-photo__frame">
          <img
            src={imageSrc}
            alt={demoPhoto.alt}
            loading={loading}
            decoding="async"
            fetchPriority={priority ? 'high' : 'auto'}
            style={{ left: `${-100 * demoPhoto.column}%`, top: `${-100 * demoPhoto.row}%` }}
            onError={() => setFailedSrc(imageSrc)}
          />
        </div>
      </div>
    );
  }

  if (trustedSrc && failedSrc !== imageSrc) {
    return (
      <img
        src={trustedSrc}
        alt={product?.name || 'Sản phẩm GroMind'}
        loading={loading}
        decoding="async"
        onError={() => setFailedSrc(imageSrc)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`w-full h-full bg-gradient-to-br ${motif.accentBg} flex flex-col items-center justify-center relative overflow-hidden select-none ${
        compact ? 'p-1.5' : 'p-5'
      } ${className}`}
    >
      <div className="pointer-events-none absolute -top-8 -right-8 w-24 h-24 rounded-full bg-white/35 dark:bg-white/5" />
      <div className="pointer-events-none absolute -bottom-8 -left-8 w-24 h-24 rounded-full bg-primary/10" />

      <div className={compact ? 'scale-50' : 'scale-100 transition-transform duration-300 group-hover:scale-105'}>
        <MotifIllustration
          motifKey={motif.key}
          stroke={motif.stroke}
          fill={motif.fill}
          highlight={motif.highlight}
        />
      </div>

      {!compact && (
        <span className="mt-2 inline-flex items-center rounded-full bg-card/85 dark:bg-card/80 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground border border-border/70">
          {categoryName || product?.categoryName || motif.badgeText}
        </span>
      )}
    </div>
  );
}
