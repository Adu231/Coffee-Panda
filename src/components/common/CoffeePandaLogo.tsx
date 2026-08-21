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
    md: 'w-10 h-10',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24',
    '2xl': 'w-32 h-32',
  };

  const primaryColor = monochrome ? 'currentColor' : '#2D2424';
  const accentColor = monochrome ? 'currentColor' : '#D2B48C';

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        viewBox="0 0 240 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${sizeClasses[size]} flex-shrink-0 drop-shadow-xs`}
        aria-label="Coffee Panda Logo"
      >
        {/* Outer Arch Shape */}
        <path
          d="M 20 120 C 20 40 65 15 120 15 C 175 15 220 40 220 120 L 220 180 C 220 225 175 245 120 245 C 65 245 20 225 20 180 Z"
          fill={primaryColor}
        />

        {/* Inner White Cutout Background */}
        <path
          d="M 34 118 C 34 52 72 32 120 32 C 168 32 206 52 206 118 L 206 178 C 206 215 168 232 120 232 C 72 232 34 215 34 178 Z"
          fill="#FFFFFF"
        />

        {/* Arch Header Fill for Banner Text */}
        <path
          d="M 20 120 C 20 40 65 15 120 15 C 175 15 220 40 220 120 L 220 95 C 220 48 175 30 120 30 C 65 30 20 48 20 95 Z"
          fill={primaryColor}
        />

        {/* Text Arch Path */}
        <defs>
          <path
            id="coffeePandaArchText"
            d="M 38 100 C 44 48 76 34 120 34 C 164 34 196 48 202 100"
            fill="none"
          />
        </defs>

        {/* Arch Banner Text */}
        <text
          fill="#FFFFFF"
          fontSize="16"
          fontWeight="900"
          letterSpacing="3"
          fontFamily="system-ui, -apple-system, sans-serif"
        >
          <textPath
            href="#coffeePandaArchText"
            startOffset="50%"
            textAnchor="middle"
          >
            THE COFFEE PANDA
          </textPath>
        </text>

        {/* Steaming Coffee Cup in Center */}
        <path
          d="M104 78 Q109 68 104 58 Q99 48 104 38"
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
          d="M136 78 Q141 68 136 58 Q131 48 136 38"
          stroke={primaryColor}
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Cup Body */}
        <path
          d="M86 92 L154 92 C154 124 140 136 120 136 C100 136 86 124 86 92 Z"
          fill="#FFFFFF"
          stroke={primaryColor}
          strokeWidth="6"
          strokeLinejoin="round"
        />

        {/* Cup Handle */}
        <path
          d="M154 98 C170 98 170 122 152 124"
          fill="none"
          stroke={primaryColor}
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Cute Lying Panda at Bottom */}
        <g id="lying-panda">
          <path
            d="M44 185 C42 150 72 136 102 142 C132 148 152 168 188 158 C196 166 200 180 193 196 C183 218 138 232 93 225 C63 219 46 204 44 185 Z"
            fill={primaryColor}
          />
          <ellipse
            cx="102"
            cy="185"
            rx="42"
            ry="28"
            fill="#FFFFFF"
            transform="rotate(-10 102 185)"
          />
          <circle cx="186" cy="146" r="10" fill={primaryColor} />
          <circle cx="150" cy="136" r="9" fill={primaryColor} />
          <ellipse
            cx="170"
            cy="160"
            rx="27"
            ry="23"
            fill="#FFFFFF"
            stroke={primaryColor}
            strokeWidth="4"
          />
          <ellipse
            cx="163"
            cy="156"
            rx="7"
            ry="9"
            fill={primaryColor}
            transform="rotate(20 163 156)"
          />
          <circle cx="162" cy="154" r="2.5" fill="#FFFFFF" />
          <ellipse cx="178" cy="162" rx="4" ry="3" fill={primaryColor} />
          <path
            d="M176 166 Q180 170 184 167"
            stroke={primaryColor}
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse
            cx="68"
            cy="170"
            rx="16"
            ry="11"
            fill={primaryColor}
            transform="rotate(40 68 170)"
          />
          <ellipse
            cx="138"
            cy="182"
            rx="15"
            ry="11"
            fill={primaryColor}
            transform="rotate(-20 138 182)"
          />
          <circle cx="45" cy="160" r="11" fill={primaryColor} />
          <circle cx="43" cy="156" r="3.5" fill="#FFFFFF" opacity="0.9" />
        </g>
      </svg>

      {showText && (
        <div className="flex flex-col leading-tight">
          <span className="font-extrabold text-lg tracking-tight text-[#2D2424] flex items-center gap-1">
            Coffee Panda
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#D2B48C]"></span>
          </span>
          <span className="text-[11px] font-medium text-gray-500 tracking-wider uppercase">
            Artisanal Cafe
          </span>
        </div>
      )}
    </div>
  );
};
