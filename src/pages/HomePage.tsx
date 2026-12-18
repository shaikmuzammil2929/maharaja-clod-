import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Crown,
  Headphones,
  Server,
  ShieldCheck,
  Users,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ServiceIcon } from '../components/ServiceIcon';
import { Reveal, RoyalPromoPopup } from '../components/ScrollReveal';

export const HomePage: React.FC = () => {
  const { cms, services } = useApp();

  return (
    <div id="top" className="min-h-screen">
      <RoyalPromoPopup />
      {/* HERO SECTION: Desktop uses hero-desktop.png (image copy 10.png), Mobile uses hero-mobile.png (image copy 12.png) */}
      <section className="relative overflow-hidden border-b border-purple-500/30">
        {/* Desktop Hero BG */}
        <div
          className="hidden md:block absolute inset-0 bg-cover bg-right bg-no-repeat"
          style={{ backgroundImage: "url('/images/hero-desktop.png')" }}
        />
        <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#06030b]/95 via-[#06030b]/70 to-transparent" />

        {/* Mobile Hero BG */}
        <div
          className="md:hidden absolute inset-0 bg-cover bg-bottom bg-no-repeat"
          style={{ backgroundImage: "url('/images/hero-mobile.png')" }}
        />
        <div className="md:hidden absolute inset-0 bg-gradient-to-b from-[#06030b]/92 via-[#06030b]/60 to-[#06030b]/35" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 pt-10 pb-64 sm:px-6 md:py-24 lg:py-28">
          <div className="max-w-xl lg:max-w-2xl space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/50 bg-purple-950/60 px-4 py-1.5 text-xs sm:text-sm font-medium text-amber-200 backdrop-blur-md">
              <Crown className="h-4 w-4 text-amber-400" />
              {cms.heroBadge}
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.12] text-white">
              Powerful VPS &amp; Cloud Hosting with{' '}
              <span className="text-royal-gold">Royal Performance</span>
            </h1>

            <p className="text-sm sm:text-lg text-gray-200/90 leading-relaxed max-w-xl">
              {cms.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/services"
                className="btn-gold inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm sm:text-base"
              >
                Get Started <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center gap-2 rounded-xl border border-amber-400/50 bg-[#0d0718]/80 px-6 py-3.5 text-sm sm:text-base font-semibold text-white hover:border-amber-300 hover:bg-purple-900/50 transition backdrop-blur-md"
              >
                View Plans
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2 text-xs sm:text-sm text-gray-200">
              <span className="inline-flex items-center gap-2">
                <Zap className="h-4 w-4 text-amber-400" /> Instant Setup
              </span>
              <span className="inline-flex items-center gap-2">
                <Headphones className="h-4 w-4 text-amber-400" /> 24/7 Support
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-amber-400" /> DDoS Protected
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* STATS STRIP */}
      <section className="border-b border-purple-500/25 bg-[#0c0618]/95">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {[
              { icon: Users, title: '10,000+', sub: 'Happy Customers' },
              { icon: Server, title: '99.99%', sub: 'Uptime Guarantee' },
              { icon: Zap, title: 'Instant', sub: 'Provisioning' },
              { icon: ShieldCheck, title: 'Secure &', sub: 'Reliable' },
              { icon: Headphones, title: '24/7', sub: 'Expert Support' },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 rounded-xl border border-purple-500/20 bg-purple-950/25 px-3.5 py-3"
              >
                <item.icon className="h-7 w-7 text-amber-400 shrink-0" />
                <div className="leading-tight">
                  <div className="text-sm sm:text-base font-bold text-white">{item.title}</div>
                  <div className="text-xs text-gray-300">{item.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OUR HOSTING SERVICES (Animated Nebula Background from image copy 11.png) */}
      <section className="animated-section-bg py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <div className="text-center max-w-2xl mx-auto mb-12">
              <div className="inline-flex items-center justify-center gap-2 text-amber-400 mb-2">
                <span className="h-px w-8 bg-amber-400/60" />
                <Crown className="h-5 w-5 animate-float" />
                <span className="h-px w-8 bg-amber-400/60" />
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
                Our Hosting <span className="text-royal-gold">Services</span>
              </h2>
              <p className="mt-3 text-sm sm:text-base text-gray-300">
                Choose from our powerful range of hosting solutions, built for performance, security and growth.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services
              .filter((s) => s.active && s.published)
              .sort((a, b) => a.displayOrder - b.displayOrder)
              .map((srv, idx) => (
                <Reveal key={srv.id} delayMs={idx * 80}>
                  <div className="card-royal rounded-2xl p-6 flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-center gap-3.5 mb-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-amber-400/40 bg-purple-950/70 shadow-inner">
                        <ServiceIcon name={srv.iconName} />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white">{srv.name}</h3>
                        <p className="text-xs font-semibold text-amber-400">
                          Starting at ₹{srv.startingPrice}/mo
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-300 leading-relaxed mb-5">{srv.shortDesc}</p>
                    <ul className="space-y-1.5 mb-6">
                      {srv.features.slice(0, 3).map((feat) => (
                        <li key={feat} className="flex items-center gap-2 text-xs text-gray-200">
                          <CheckCircle2 className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                          {feat}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    to={`/services?category=${srv.slug}`}
                    className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm"
                  >
                    View Plans <ArrowRight className="h-4 w-4" />
                  </Link>
                  </div>
                </Reveal>
              ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE & CTA SECTION (Animated Nebula Background) */}
      <section className="animated-section-bg border-t border-purple-500/25 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-12">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { icon: Zap, label: 'High Performance' },
              { icon: ShieldCheck, label: 'Advanced Security' },
              { icon: Server, label: 'Multiple Providers' },
              { icon: Award, label: 'API Automation' },
              { icon: Users, label: 'Reseller Friendly' },
              { icon: Headphones, label: '24/7 Support' },
            ].map((item) => (
              <div
                key={item.label}
                className="card-royal rounded-2xl p-4 text-center flex flex-col items-center justify-center gap-2.5"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-900/50 border border-amber-400/30">
                  <item.icon className="h-5 w-5 text-amber-400" />
                </div>
                <span className="text-xs sm:text-sm font-semibold text-gray-100">{item.label}</span>
              </div>
            ))}
          </div>

          <Reveal>
            <div className="neon-frame card-royal-static rounded-3xl p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                Start Your Hosting Journey <span className="text-royal-gold">Today!</span>
              </h3>
              <p className="text-sm sm:text-base text-gray-300">
                Get powerful, secure and scalable VPS &amp; Cloud solutions with MAHARAJA Cloud.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link to="/register" className="btn-gold rounded-xl px-6 py-3 text-sm sm:text-base inline-flex items-center gap-2">
                Create Account <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="rounded-xl border border-purple-400/50 bg-purple-950/60 px-5 py-3 text-sm font-semibold text-white hover:border-amber-400 transition"
              >
                Talk to Sales
              </Link>
            </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};
