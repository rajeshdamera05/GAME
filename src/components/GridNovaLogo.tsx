import React from 'react';
import {
  Compass,
  Crown,
  Diamond,
  Grid3X3,
  Orbit,
  Shield,
  Sparkles,
  Zap,
} from 'lucide-react';
import { getAvatarById } from '../engine/progression';

interface GridNovaLogoProps {
  size?: number;
  animated?: boolean;
  className?: string;
}

export const GridNovaLogo: React.FC<GridNovaLogoProps> = ({
  size = 40,
  animated = false,
  className = '',
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="gn-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0E2546" />
          <stop offset="100%" stopColor="#071426" />
        </linearGradient>
        <linearGradient id="gn-blue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#00D9FF" />
          <stop offset="55%" stopColor="#287BFF" />
          <stop offset="100%" stopColor="#8758FF" />
        </linearGradient>
        <linearGradient id="gn-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFE5A0" />
          <stop offset="55%" stopColor="#FFC857" />
          <stop offset="100%" stopColor="#E09412" />
        </linearGradient>
      </defs>

      <rect width="120" height="120" rx="28" fill="url(#gn-bg)" />
      <rect
        x="4"
        y="4"
        width="112"
        height="112"
        rx="24"
        fill="none"
        stroke="url(#gn-blue)"
        strokeOpacity="0.4"
        strokeWidth="2.5"
      />

      {/* Inner 3x3 Sudoku Grid */}
      <g transform="translate(22,22)">
        <rect
          x="0"
          y="0"
          width="76"
          height="76"
          rx="10"
          fill="#0B1E38"
          stroke="url(#gn-blue)"
          strokeOpacity="0.5"
          strokeWidth="2"
        />
        <line x1="25.3" y1="3" x2="25.3" y2="73" stroke="#287BFF" strokeOpacity="0.3" strokeWidth="1.5" />
        <line x1="50.6" y1="3" x2="50.6" y2="73" stroke="#287BFF" strokeOpacity="0.3" strokeWidth="1.5" />
        <line x1="3" y1="25.3" x2="73" y2="25.3" stroke="#287BFF" strokeOpacity="0.3" strokeWidth="1.5" />
        <line x1="3" y1="50.6" x2="73" y2="50.6" stroke="#287BFF" strokeOpacity="0.3" strokeWidth="1.5" />

        <rect x="4" y="4" width="18" height="18" rx="4" fill="#287BFF" fillOpacity="0.24" />
        <rect x="54" y="54" width="18" height="18" rx="4" fill="#00D9FF" fillOpacity="0.18" />

        {/* Stylized G integrated into grid */}
        <path
          d="M 61 20 L 24 20 C 17 20 13 24 13 31 L 13 49 C 13 56 18 61 25 61 L 52 61 C 59 61 63 57 63 50 L 63 40 L 40 40"
          fill="none"
          stroke="url(#gn-blue)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Geometric Gold Nova Star */}
      <g
        transform="translate(86,34)"
        className={animated ? 'animate-nova-pulse' : ''}
        style={{ transformOrigin: '0px 0px' }}
      >
        <path
          d="M 0 -16 L 4 -4 L 16 0 L 4 4 L 0 16 L -4 4 L -16 0 L -4 -4 Z"
          fill="url(#gn-gold)"
        />
        <circle cx="0" cy="0" r="3" fill="#FFF8E1" />
      </g>
    </svg>
  );
};

interface PlayerAvatarProps {
  avatarId: string;
  size?: number;
  className?: string;
}

export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({
  avatarId,
  size = 44,
  className = '',
}) => {
  const avatar = getAvatarById(avatarId);
  const iconSize = Math.round(size * 0.48);

  const Icon = () => {
    switch (avatar.symbol) {
      case 'grid':
        return <Grid3X3 size={iconSize} className="text-white" />;
      case 'crown':
        return <Crown size={iconSize} className="text-white" />;
      case 'prism':
        return <Diamond size={iconSize} className="text-white" />;
      case 'orbit':
        return <Orbit size={iconSize} className="text-white" />;
      case 'compass':
        return <Compass size={iconSize} className="text-white" />;
      case 'bolt':
        return <Zap size={iconSize} className="text-white" />;
      case 'shield':
        return <Shield size={iconSize} className="text-white" />;
      case 'nova':
      default:
        return <Sparkles size={iconSize} className="text-white" />;
    }
  };

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center rounded-2xl shadow-md ring-2 ring-white/15 ${className}`}
      style={{
        width: size,
        height: size,
        backgroundImage: `linear-gradient(135deg, ${avatar.bgFrom}, ${avatar.bgTo})`,
      }}
      aria-label={`${avatar.label} avatar`}
    >
      <Icon />
    </div>
  );
};
