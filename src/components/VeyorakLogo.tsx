import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export const VeyorakLogo: React.FC<LogoProps> = ({ size = 'md', showText = true }) => {
  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
  };

  return (
    <div className="flex items-center gap-2.5 select-none">
      <img
        src="/images/veyorak-logo.svg"
        alt="VEYORAK AI Logo"
        className={`${iconSizes[size]} rounded-xl shadow-sm shrink-0`}
      />
      {showText && (
        <div className="leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="font-extrabold tracking-tight text-lg text-[var(--text-primary)]">
              VEYORAK
            </span>
            <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-md aurora-gradient-bg text-white shadow-xs">
              AI
            </span>
          </div>
          <p className="text-[10px] font-medium tracking-wide text-[var(--text-muted)] hidden sm:block">
            One Ecosystem. Every Business.
          </p>
        </div>
      )}
    </div>
  );
};
