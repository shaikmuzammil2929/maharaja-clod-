import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Users } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useApp } from '../context/AppContext';

export const Footer: React.FC = () => {
  const { cms, services } = useApp();

  return (
    <footer className="relative border-t border-purple-500/30 bg-[#05020a] pt-14 pb-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <BrandLogo size="lg" />
            <p className="text-sm text-gray-300 leading-relaxed">
              A trusted VPS and cloud hosting provider delivering high-performance, secure and affordable hosting solutions globally.
            </p>
            <div className="flex items-center gap-2.5">
              {['FB', 'X', 'IG', 'YT', 'TG'].map((net) => (
                <a
                  key={net}
                  href="#top"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-purple-500/40 bg-purple-950/50 text-xs font-bold text-gray-200 hover:border-amber-400 hover:text-amber-300 transition"
                >
                  {net}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-amber-400">Quick Links</h4>
            <ul className="space-y-2.5 text-sm text-gray-300">
              <li><Link to="/" className="hover:text-amber-300 transition">Home</Link></li>
              <li><Link to="/about" className="hover:text-amber-300 transition">About Us</Link></li>
              <li><Link to="/services" className="hover:text-amber-300 transition">Services</Link></li>
              <li><Link to="/features" className="hover:text-amber-300 transition">Features</Link></li>
              <li><Link to="/contact" className="hover:text-amber-300 transition">Contact</Link></li>
            </ul>
          </div>

          {/* Buy Plan Categories */}
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-amber-400">Buy Plan</h4>
            <ul className="space-y-2.5 text-sm text-gray-300">
              <li><Link to="/services" className="hover:text-amber-300 transition">All Plans</Link></li>
              {services.slice(0, 5).map((srv) => (
                <li key={srv.id}>
                  <Link to={`/services?category=${srv.slug}`} className="hover:text-amber-300 transition">
                    {srv.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Us & WhatsApp Community */}
          <div className="space-y-3">
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-amber-400">Contact &amp; Community</h4>
            <div className="flex items-start gap-2.5 text-sm text-gray-300">
              <MapPin className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{cms.address}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-gray-300">
              <Mail className="h-4 w-4 text-amber-400 shrink-0" />
              <a href={`mailto:${cms.supportEmail}`} className="hover:text-amber-300">{cms.supportEmail}</a>
            </div>
            <div className="flex flex-col gap-2 pt-1">
              {cms.whatsappContactLink?.trim() && (
                <a
                  href={cms.whatsappContactLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Contact
                </a>
              )}
              {cms.whatsappGroupLink?.trim() && (
                <a
                  href={cms.whatsappGroupLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-amber-400/50 bg-purple-950/60 px-4 py-2 text-xs font-semibold text-amber-300 hover:bg-purple-900/60 transition"
                >
                  <Users className="h-4 w-4" />
                  Join WhatsApp Community
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-purple-500/20 pt-6 text-xs text-gray-400 sm:flex-row">
          <p>© 2026 {cms.companyName}. All Rights Reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/legal/privacy" className="hover:text-amber-300">Privacy Policy</Link>
            <span>|</span>
            <Link to="/legal/terms" className="hover:text-amber-300">Terms & Conditions</Link>
            <span>|</span>
            <Link to="/legal/refund" className="hover:text-amber-300">Refund Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
