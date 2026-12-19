import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  to?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', showText = true, to = '/' }) => {
  const { cms } = useApp();
  const imgSize =
    size === 'sm' ? 'h-10 w-10' : size === 'lg' ? 'h-16 w-16 sm:h-20 sm:w-20' : 'h-12 w-12';

  const content = (
    <div className="inline-flex items-center gap-3 group">
      <div className="relative shrink-0">
        <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-amber-500/40 via-purple-500/40 to-amber-300/40 blur-md opacity-75 group-hover:opacity-100 transition" />
        <img
          src={cms.logoUrl || '/images/logo.png'}
          alt="MAHARAJA Cloud Logo"
          className={`${imgSize} relative rounded-full object-cover border border-amber-400/60 shadow-lg shadow-purple-900/50`}
        />
      </div>
      {showText && (
        <div className="leading-tight">
          <div className="font-royal text-base sm:text-lg font-extrabold tracking-wider text-royal-gold">
            MAHARAJA
          </div>
          <div className="text-[10px] sm:text-xs font-semibold tracking-[0.26em] text-purple-200/90 uppercase">
            CLOUD
          </div>
        </div>
      )}
    </div>
  );

  return to ? <Link to={to}>{content}</Link> : content;
};
