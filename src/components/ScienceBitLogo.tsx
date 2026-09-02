import React from 'react';

interface ScienceBitLogoProps {
  theme?: 'dark' | 'light' | 'original'; // 'dark' = white text on dark bg, 'light' = black text on light bg, 'original' = black text
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showComputer?: boolean;
  className?: string;
}

export const ScienceBitLogo: React.FC<ScienceBitLogoProps> = ({
  theme = 'dark',
  size = 'md',
  showComputer = true,
  className = '',
}) => {
  const sizeMap = {
    sm: { height: 24, fontSize: 16, subSize: 6, lineWidth: 18 },
    md: { height: 32, fontSize: 22, subSize: 7.5, lineWidth: 24 },
    lg: { height: 42, fontSize: 30, subSize: 9.5, lineWidth: 32 },
    xl: { height: 56, fontSize: 40, subSize: 12, lineWidth: 44 },
  };

  const currentSize = sizeMap[size];
  const scienceColor = theme === 'dark' ? 'text-white' : 'text-slate-900';
  const subtextColor = theme === 'dark' ? 'text-slate-300' : 'text-slate-800';

  return (
    <div
      className={`inline-flex flex-col items-center justify-center select-none font-sans ${className}`}
      style={{ lineHeight: 1 }}
    >
      {/* Main Brand Title: ScienceBit */}
      <div
        className="font-black tracking-tight flex items-baseline"
        style={{ fontSize: `${currentSize.fontSize}px`, letterSpacing: '-0.03em' }}
      >
        <span className={`${scienceColor} transition-colors font-extrabold`}>
          Science
        </span>
        <span className="text-[#0062FF] font-extrabold ml-[0.5px]">
          Bit
        </span>
      </div>

      {/* Subtitle: — COMPUTER — */}
      {showComputer && (
        <div className="flex items-center gap-1.5 mt-0.5 w-full justify-center">
          <span
            className="h-[2px] rounded-full bg-[#0062FF]"
            style={{ width: `${currentSize.lineWidth}px` }}
          />
          <span
            className={`font-black uppercase tracking-[0.28em] ${subtextColor}`}
            style={{ fontSize: `${currentSize.subSize}px` }}
          >
            COMPUTER
          </span>
          <span
            className="h-[2px] rounded-full bg-[#0062FF]"
            style={{ width: `${currentSize.lineWidth}px` }}
          />
        </div>
      )}
    </div>
  );
};
