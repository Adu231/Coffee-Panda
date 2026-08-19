import React from 'react';

interface CoffeePandaLogoProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  showText?: boolean;
  monochrome?: boolean;
}

export const CoffeePandaLogo: React.FC<CoffeePandaLogoProps> = ({
  className = '',
  size = 'md',
  showText = false,
  monochrome = false,
}) => {
  const sizeClasses = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24',
    '2xl': 'w-32 h-32',
  };

  const primaryColor = monochrome ? 'currentColor' : '#1A1816';
  const accentColor = monochrome ? 'currentColor' : '#D97706';

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        viewBox="0 0 240 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${sizeClasses[size]} flex-shrink-0 drop-shadow-xs`}
        aria-label="The Coffee Panda Logo"
      >
        {/* Outer Arch Shape */}
        <path
          d="M20 120 C20 50 65 20 120 20 C175 20 220 50 220 120 L220 190 C220 225 185 245 120 245 C55 245 20 225 20 190 Z"
          fill={primaryColor}
        />

        {/* Inner Arch Cutout / Background */}
        <path
          d="M32 120 C32 60 72 34 120 34 C168 34 208 60 208 120 L208 185 C208 212 178 232 120 232 C62 232 32 212 32 185 Z"
          fill="#FFFFFF"
        />

        {/* Circular text path for "THE COFFEE PANDA" */}
        <defs>
          <path
            id="textArchPath"
            d="M44 110 C50 60 80 44 120 44 C160 44 190 60 196 110"
            fill="none"
          />
        </defs>

        {/* Upper Header Arch Banner Text */}
        <path
          d="M30 115 C30 55 70 32 120 32 C170 32 210 55 210 115 L210 85 C210 40 170 20 120 20 C70 20 30 40 30 85 Z"
          fill={primaryColor}
        />
        
        <text
          fill="#FFFFFF"
          fontSize="15"
          fontWeight="900"
          letterSpacing="4"
          fontFamily="system-ui, -apple-system, sans-serif"
        >
          <textPath
            href="#textArchPath"
            startOffset="50%"
            textAnchor="middle"
          >
            THE COFFEE PANDA
          </textPath>
        </text>

        {/* Steam waves rising from cup */}
        <path
          d="M106 78 Q111 68 106 58 Q101 48 106 38"
          stroke={primaryColor}
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M120 74 Q125 64 120 54 Q115 44 120 34"
          stroke={accentColor}
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M134 78 Q139 68 134 58 Q129 48 134 38"
          stroke={primaryColor}
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Coffee Cup in center */}
        <path
          d="M90 92 L150 92 C150 122 138 134 120 134 C102 134 90 122 90 92 Z"
          fill="#FFFFFF"
          stroke={primaryColor}
          strokeWidth="6"
          strokeLinejoin="round"
        />
        {/* Coffee Cup Handle */}
        <path
          d="M150 98 C165 98 165 120 148 122"
          fill="none"
          stroke={primaryColor}
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Cute Relaxing Panda lying on back */}
        <g id="panda-body">
          {/* Panda Body / Back */}
          <path
            d="M48 190 C45 155 75 140 105 145 C135 150 155 170 190 160 C198 168 202 182 195 198 C185 220 140 235 95 228 C65 222 50 208 48 190 Z"
            fill={primaryColor}
          />
          {/* White Belly */}
          <ellipse
            cx="105"
            cy="188"
            rx="42"
            ry="30"
            fill="#FFFFFF"
            transform="rotate(-10 105 188)"
          />

          {/* Panda Left Ear */}
          <circle cx="188" cy="148" r="10" fill={primaryColor} />
          {/* Panda Right Ear */}
          <circle cx="152" cy="138" r="9" fill={primaryColor} />

          {/* Panda Head */}
          <ellipse
            cx="172"
            cy="162"
            rx="28"
            ry="24"
            fill="#FFFFFF"
            stroke={primaryColor}
            strokeWidth="4"
          />

          {/* Panda Eye Patches */}
          <ellipse
            cx="165"
            cy="158"
            rx="7"
            ry="9"
            fill={primaryColor}
            transform="rotate(20 165 158)"
          />
          <circle cx="164" cy="156" r="2.5" fill="#FFFFFF" />

          {/* Panda Nose & Smile */}
          <ellipse cx="180" cy="164" rx="4" ry="3" fill={primaryColor} />
          <path
            d="M178 168 Q182 172 186 169"
            stroke={primaryColor}
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />

          {/* Left Arm / Paw resting */}
          <ellipse
            cx="72"
            cy="172"
            rx="16"
            ry="11"
            fill={primaryColor}
            transform="rotate(40 72 172)"
          />
          {/* Right Arm / Paw */}
          <ellipse
            cx="140"
            cy="185"
            rx="15"
            ry="11"
            fill={primaryColor}
            transform="rotate(-20 140 185)"
          />

          {/* Cute Bottom Paw / Feet sticking up */}
          <circle cx="48" cy="162" r="12" fill={primaryColor} />
          <circle cx="46" cy="158" r="4" fill="#FFFFFF" opacity="0.8" />
          <circle cx="43" cy="165" r="2" fill="#FFFFFF" opacity="0.8" />
          <circle cx="49" cy="167" r="2" fill="#FFFFFF" opacity="0.8" />
          <circle cx="53" cy="162" r="2" fill="#FFFFFF" opacity="0.8" />
        </g>
      </svg>

      {showText && (
        <div className="flex flex-col leading-tight">
          <span className="font-extrabold text-lg tracking-tight text-neutral-900 flex items-center gap-1">
            Coffee Panda
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-600"></span>
          </span>
          <span className="text-[11px] font-medium text-neutral-500 tracking-wider uppercase">
            Artisanal Cafe
          </span>
        </div>
      )}
    </div>
  );
};
