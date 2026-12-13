import type { GadgetIconId } from '../data/cosmosData';

interface GadgetIconProps {
  iconId: GadgetIconId;
  size?: number;
}

export function GadgetIcon({ iconId, size = 28 }: GadgetIconProps) {
  switch (iconId) {
    case 'door':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="7" y="4" width="18" height="24" rx="2.5" stroke="#ff7aa8" strokeWidth="2" fill="rgba(255,102,156,0.16)" />
          <rect x="10.5" y="7.5" width="11" height="7" rx="1" stroke="#ffb3cd" strokeWidth="1.4" />
          <rect x="10.5" y="17.5" width="11" height="7" rx="1" stroke="#ffb3cd" strokeWidth="1.4" />
          <circle cx="20.5" cy="16" r="1.6" fill="#ffd166" />
        </svg>
      );
    case 'copter':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <ellipse cx="16" cy="9" rx="11" ry="2.2" fill="#facc15" fillOpacity="0.35" stroke="#facc15" strokeWidth="1.7" />
          <line x1="16" y1="9" x2="16" y2="20" stroke="#facc15" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M10.5 24C10.5 21.2 12.9 19.5 16 19.5C19.1 19.5 21.5 21.2 21.5 24H10.5Z" fill="#fde047" fillOpacity="0.3" stroke="#facc15" strokeWidth="1.8" />
        </svg>
      );
    case 'timemachine':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="10.5" stroke="#38bdf8" strokeWidth="1.8" strokeDasharray="3 2.5" />
          <circle cx="16" cy="16" r="6.5" stroke="#ffd166" strokeWidth="1.8" fill="rgba(56,189,248,0.12)" />
          <path d="M16 12.5V16L18.8 17.6" stroke="#f8fafc" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'smalllight':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M5 12L14 14.5V17.5L5 20V12Z" fill="rgba(56,189,248,0.28)" stroke="#7dd3fc" strokeWidth="1.6" />
          <rect x="14" y="12.5" width="11" height="7" rx="2" fill="rgba(250,204,21,0.2)" stroke="#facc15" strokeWidth="1.8" />
          <circle cx="19" cy="16" r="1.3" fill="#ff7aa8" />
        </svg>
      );
    case 'memorybread':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M7 11.5C7 8.5 9.5 6.5 16 6.5C22.5 6.5 25 8.5 25 11.5C25 13 24 14 23.5 14.5V23.5C23.5 24.6 22.6 25.5 21.5 25.5H10.5C9.4 25.5 8.5 24.6 8.5 23.5V14.5C8 14 7 13 7 11.5Z" fill="rgba(251,191,36,0.18)" stroke="#fbbf24" strokeWidth="1.8" />
          <path d="M12 13.5H20M12 17.5H20M12 21.5H17" stroke="#bae6fd" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'compass':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="17" r="10" stroke="#fbbf24" strokeWidth="1.8" fill="rgba(251,191,36,0.12)" />
          <circle cx="16" cy="5.5" r="1.8" stroke="#fbbf24" strokeWidth="1.5" />
          <polygon points="16,10.5 19,17 16,23.5 13,17" fill="#38bdf8" fillOpacity="0.35" stroke="#bae6fd" strokeWidth="1.4" />
          <circle cx="16" cy="17" r="1.5" fill="#ffd166" />
        </svg>
      );
    case 'hoop':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <ellipse cx="16" cy="16" rx="7" ry="10.5" stroke="#ff7aa8" strokeWidth="2.1" fill="rgba(255,102,156,0.12)" />
          <ellipse cx="16" cy="16" rx="3.5" ry="6.5" stroke="#7dd3fc" strokeWidth="1.4" strokeDasharray="2.5 2" />
        </svg>
      );
    case 'phonebooth':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="8" y="4.5" width="16" height="23" rx="2" fill="rgba(56,189,248,0.14)" stroke="#7dd3fc" strokeWidth="1.8" />
          <rect x="11" y="9" width="10" height="10" rx="1" stroke="#bae6fd" strokeWidth="1.4" />
          <path d="M13 23.5C13 22 14.5 21 16 21C17.5 21 19 22 19 23.5" stroke="#ffd166" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
  }
}
