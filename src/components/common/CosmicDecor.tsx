import React from 'react';

/**
 * CosmicDecor — lớp trang trí theme vũ trụ cho các màn hero (màn khóa,
 * trang chủ): hành tinh có vành vẽ bằng SVG (gradient tím → cyan, vành
 * nghiêng), vài đốm sao nhấp nháy lệch pha và một vệt sao băng chạy theo
 * chu kỳ. Thuần trang trí: absolute, pointer-events-none, aria-hidden —
 * KHÔNG đè lên vùng thao tác hay vùng xem ảnh kết quả.
 */
interface CosmicDecorProps {
  /** Hiện hành tinh có vành ở góc trên-phải. */
  planet?: boolean;
  /** Hiện vệt sao băng. */
  meteor?: boolean;
  className?: string;
}

const STARS: Array<{ top: string; left: string; size: number; delay: string }> = [
  { top: '8%', left: '12%', size: 3, delay: '0s' },
  { top: '14%', left: '78%', size: 2, delay: '0.7s' },
  { top: '26%', left: '88%', size: 3, delay: '1.3s' },
  { top: '38%', left: '6%', size: 2, delay: '1.9s' },
  { top: '58%', left: '92%', size: 2, delay: '0.4s' },
  { top: '70%', left: '10%', size: 3, delay: '2.2s' },
  { top: '84%', left: '82%', size: 2, delay: '1.1s' },
  { top: '18%', left: '38%', size: 2, delay: '2.6s' },
];

export const CosmicDecor: React.FC<CosmicDecorProps> = ({
  planet = true,
  meteor = true,
  className = '',
}) => (
  <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
    {STARS.map((s, i) => (
      <span
        key={i}
        className="absolute rounded-full bg-white animate-twinkle"
        style={{
          top: s.top,
          left: s.left,
          width: s.size,
          height: s.size,
          animationDelay: s.delay,
          boxShadow: '0 0 6px 1px rgba(190, 205, 255, 0.8)',
        }}
      />
    ))}

    {meteor && (
      <span
        className="absolute top-[10%] right-[6%] h-px w-28 animate-meteor bg-gradient-to-l from-white via-white/70 to-transparent"
        style={{ transform: 'rotate(24deg)', transformOrigin: 'right center' }}
      />
    )}

    {planet && (
      <svg
        className="absolute -top-6 right-[4%] w-24 h-24 sm:w-32 sm:h-32 opacity-90 animate-float"
        viewBox="0 0 120 120"
        fill="none"
      >
        <defs>
          <radialGradient id="cosmic-planet-body" cx="35%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#B7A6FF" />
            <stop offset="45%" stopColor="#7C5CFF" />
            <stop offset="100%" stopColor="#2B1A6E" />
          </radialGradient>
          <linearGradient id="cosmic-planet-ring" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38E1FF" stopOpacity="0.15" />
            <stop offset="50%" stopColor="#9D8CFF" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#38E1FF" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        {/* Vành sau */}
        <ellipse cx="60" cy="62" rx="52" ry="14" stroke="url(#cosmic-planet-ring)" strokeWidth="3" transform="rotate(-14 60 62)" opacity="0.55" />
        {/* Thân hành tinh */}
        <circle cx="60" cy="58" r="30" fill="url(#cosmic-planet-body)" />
        <ellipse cx="49" cy="47" rx="12" ry="7" fill="#FFFFFF" opacity="0.22" transform="rotate(-24 49 47)" />
        {/* Vành trước (đè lên nửa dưới thân) */}
        <path d="M 9.5 69.5 A 52 14 -14 0 0 110.5 54.5" stroke="url(#cosmic-planet-ring)" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      </svg>
    )}
  </div>
);
