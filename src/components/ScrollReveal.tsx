import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Crown, Sparkles, X } from 'lucide-react';

export const Reveal: React.FC<{
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}> = ({ children, delayMs = 0, className = '' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`reveal-base ${visible ? 'reveal-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
};

export const RoyalPromoPopup: React.FC = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const shown = sessionStorage.getItem('mhrj_promo_shown');
    if (!shown) {
      const t = setTimeout(() => {
        setOpen(true);
        sessionStorage.setItem('mhrj_promo_shown', '1');
      }, 1800);
      return () => clearTimeout(t);
    }
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="animate-pop-in neon-frame card-royal-static relative w-full max-w-md rounded-3xl p-6 sm:p-7 text-center space-y-4">
        <button
          onClick={() => setOpen(false)}
          aria-label="Close Offer Popup"
          className="absolute right-4 top-4 rounded-full border border-purple-500/40 p-1.5 text-gray-300 hover:bg-purple-900/50 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-purple-600 shadow-lg animate-float">
          <Crown className="h-7 w-7 text-white" />
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300">
          <Sparkles className="h-3.5 w-3.5" /> Royal Launch Offer
        </div>

        <h3 className="text-2xl font-extrabold text-white">
          Get <span className="text-royal-gold">20% OFF</span> Your First VPS!
        </h3>
        <p className="text-xs sm:text-sm text-gray-300">
          Deploy blazing-fast Linux VPS, Windows VPS, or RDP Servers with instant provisioning and 24/7 support.
        </p>

        <div className="rounded-xl border border-dashed border-amber-400/60 bg-purple-950/60 py-2.5 px-4 text-sm font-extrabold tracking-widest text-amber-300">
          CODE: ROYAL20
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <Link
            to="/services"
            onClick={() => setOpen(false)}
            className="btn-gold flex-1 rounded-xl py-2.5 text-sm text-center"
          >
            Claim Offer Now →
          </Link>
          <button
            onClick={() => setOpen(false)}
            className="rounded-xl border border-purple-500/40 px-4 py-2.5 text-xs text-gray-300 hover:text-white"
          >
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  );
};
